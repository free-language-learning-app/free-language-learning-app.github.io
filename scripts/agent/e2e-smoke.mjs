#!/usr/bin/env node
// e2e-smoke – the CI smoke run (ROADMAP Phase 2): walks the main screens of the built app in headless
// Chrome (start on an empty device, pick a course and level, a flash-card session to its end, multiple-choice and cloze rounds, typed
// test, practice, progress, more, settings, packs, about, privacy) and runs axe-core on each of them,
// in light and dark mode. A screen fails if it doesn't render, the console shows an error or warning,
// or axe finds a violation of impact "serious" or "critical" (WCAG 2.x A/AA rules); lesser findings are
// printed as notes. Runs with the real CSP and Trusted Types: axe is evaluated via CDP, not as a script.
//
// Every screen is also checked for horizontal overflow (content wider than the viewport).
//
// Usage:   npm run build && node scripts/agent/e2e-smoke.mjs [--port 8774] [--root _site] [--all] [--rtl]
//          --all also fails on "moderate" and "minor" axe findings.
//          --rtl runs the same walk with dir="rtl" forced on <html> (no RTL UI pack exists yet) and also
//          checks that the tab bar is mirrored.
// Env:     CHROME=/path/to/browser if none is found automatically.
// Used by: CI job e2e (.github/workflows/ci.yml), skills frontend, review, release
import { parseArgs } from "node:util";
import { ALL_IMPACTS, axeScan, BLOCKING } from "../lib/axe.mjs";
import { findBrowser } from "../lib/browser.mjs";
import { cdp, jsLiteral, launchChrome, sleep, startDevServer, until } from "../lib/cdp.mjs";
import { fail, helpFrom } from "../lib/cli.mjs";

helpFrom(import.meta.url);
const { values } = parseArgs({
  options: {
    port: { type: "string", default: "8774" },
    root: { type: "string", default: "_site" },
    all: { type: "boolean", default: false },
    rtl: { type: "boolean", default: false },
  },
});
const browser = findBrowser();
if (!browser) fail("no Chrome/Chromium/Edge found – set CHROME=/path/to/browser");
const blocking = values.all ? ALL_IMPACTS : BLOCKING;

const port = Number(values.port);
const origin = `http://127.0.0.1:${port}`;
const debugPort = port + 100;
// CI runners have no user namespaces for the Chrome sandbox; the pages here are our own
const args = process.env.CI ? ["--no-sandbox"] : [];
const chrome = launchChrome(browser, { debugPort, args });
let server;
const failures = [];
const check = (ok, label) => {
  console.log(`${ok ? "✓" : "✗"} ${label}`);
  if (!ok) failures.push(label);
};
try {
  server = await startDevServer(values.root, port);
  const page = await cdp(debugPort);
  const { send, evaluate } = page;
  await send("Page.addScriptToEvaluateOnNewDocument", {
    source: `Object.defineProperty(navigator, "languages", { get: () => ["en"] });`,
  });
  // The app sets <html dir> from the UI pack on every render; force "rtl" through the setter instead,
  // so it holds across re-renders, as a right-to-left UI language would.
  if (values.rtl)
    await send("Page.addScriptToEvaluateOnNewDocument", {
      source: `(() => { const d = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "dir");
        Object.defineProperty(HTMLElement.prototype, "dir", { ...d,
          set(v) { d.set.call(this, this === document.documentElement ? "rtl" : v); } }); })();`,
    });
  const settle = () =>
    until(() =>
      evaluate(
        `!!document.querySelector("main h1, main h2") && !document.querySelector("[aria-busy='true']")`,
      ),
    );
  const click = async (selector) => {
    const found = await until(() =>
      evaluate(`(() => { const n = document.querySelector(${jsLiteral(selector)});
        if (!n || n.hidden) return false; n.click(); return true; })()`),
    );
    if (!found) throw new Error(`no visible element matches ${selector}`);
    await sleep(50);
    await settle();
  };
  // axe on the current screen in both colour schemes; console problems since the last screen count too
  async function scan(name) {
    const title = await evaluate(`document.querySelector("main h1, main h2")?.textContent ?? ""`);
    check(Boolean(title), `${name}: renders (“${title}”)`);
    const overflow = await evaluate(
      `document.documentElement.scrollWidth - document.documentElement.clientWidth`,
    );
    check(overflow <= 1, `${name}: no horizontal overflow${overflow > 1 ? ` (${overflow} px)` : ""}`);
    await axeScan(page, name, check, blocking);
    const problems = page.problems.splice(0);
    check(
      !problems.length,
      `${name}: console ${problems.length ? problems.slice(0, 3).join(" · ") : "clean"}`,
    );
  }
  async function visit(route) {
    await send("Page.navigate", { url: `${origin}/#/${route}` });
    if (!(await settle())) throw new Error(`#/${route} did not render`);
    await scan(`#/${route}`);
  }

  await send("Storage.clearDataForOrigin", { origin, storageTypes: "all" });
  await send("Page.navigate", { url: `${origin}/` });
  if (!(await settle())) throw new Error("start page did not render");
  check(
    await evaluate(`document.querySelector(".tab[aria-current='page']")?.dataset.route === "learn"`),
    "start shows Learn",
  );
  if (values.rtl)
    check(
      await evaluate(`(() => { const tabs = [...document.querySelectorAll(".tab")];
        return document.documentElement.dir === "rtl" && tabs.length > 1 &&
          tabs[0].getBoundingClientRect().left > tabs.at(-1).getBoundingClientRect().left; })()`),
      "rtl: <html dir> is rtl and the tab bar runs right to left",
    );
  await scan("start, empty device");
  await send("Page.navigate", { url: `${origin}/#/no-such-view` });
  check(Boolean(await until(() => evaluate(`location.hash === "#/learn"`))), "unknown route → #/learn");
  await settle();

  await click(".course-row");
  await scan("choose level");
  await click("#choose-level ~ ul .course-row");
  await scan("course overview");

  await click("#learn-now ~ .flash-actions .button");
  await scan("flash card, front");
  await click(".flash-flip");
  check(
    await evaluate(
      `!!document.querySelector(".flash-edge--good") && !!document.querySelector(".flash-edge--again")`,
    ),
    "card offers Again and Good at its edges",
  );
  await scan("flash card, back");
  // One "again", so the progress view has a hard word to show
  await click(".flash-edge--again");
  for (let i = 0; i < 200 && !(await evaluate(`!!document.querySelector(".flash-done")`)); i++)
    await click(".flash-edge--good");
  check(await evaluate(`!!document.querySelector(".flash-done")`), "flash-card session ends");
  await sleep(300); // celebration box comes after the day record is saved
  await scan("session end");

  // Multiple choice in the Practice tab: one round to the end, picking the first option each time
  await visit("practice");
  await click("#choice ~ .button");
  check(
    await evaluate(`document.querySelectorAll(".choice-option").length >= 2`),
    "multiple choice offers options",
  );
  await scan("multiple choice, question");
  await click(".choice-option");
  check(
    await evaluate(`!!document.querySelector('.choice-option[data-verdict="right"]')`),
    "multiple choice marks the right option",
  );
  await scan("multiple choice, answered");
  for (let i = 0; i < 60 && !(await evaluate(`!!document.querySelector(".flash-done")`)); i++)
    await click(
      (await evaluate(`!!document.querySelector(".choice-option:enabled")`))
        ? ".choice-option"
        : ".flash-actions .flash-button",
    );
  check(await evaluate(`!!document.querySelector(".flash-done")`), "multiple-choice round ends");

  // Cloze in the Practice tab: a sentence with a gap; type a word, check, then on to the end. "Done" of the
  // last round leads back to the tab (the hash is already #/practice, so visit() would not re-render).
  await click(".flash-actions .flash-button");
  check(Boolean(await until(() => evaluate(`!!document.querySelector("#cloze")`))), "practice offers cloze");
  await click("#cloze ~ .button");
  check(await evaluate(`!!document.querySelector(".cloze-sentence .cloze-gap")`), "cloze shows a gap");
  await scan("cloze, question");
  const type = (word) =>
    evaluate(`(document.querySelector("#cloze-answer").value = ${JSON.stringify(word)}, true)`);
  await type("xyz");
  await click(".flash-actions .flash-button");
  check(
    (await evaluate(`document.querySelector(".test-feedback")?.dataset.verdict === "wrong"`)) &&
      (await evaluate(`!!document.querySelector("mark.cloze-gap")`)),
    "cloze grades the answer and fills the gap",
  );
  await scan("cloze, answered");
  for (let i = 0; i < 60 && !(await evaluate(`!!document.querySelector(".flash-done")`)); i++) {
    if (await evaluate(`!document.querySelector("#cloze-answer")?.readOnly`)) await type("xyz");
    await click(".flash-actions .flash-button");
  }
  check(await evaluate(`!!document.querySelector(".flash-done")`), "cloze round ends");

  // Sentence builder in the Practice tab: tap shuffled word tiles into order, undo one, check, and finish
  await click(".flash-actions .flash-button");
  check(
    Boolean(await until(() => evaluate(`!!document.querySelector("#sentence")`))),
    "practice offers sentence builder",
  );
  await click("#sentence ~ .button");
  check(
    await evaluate(`document.querySelectorAll(".sentence-bank .sentence-tile").length >= 3`),
    "sentence builder shows word tiles",
  );
  await scan("sentence builder, question");
  await click(".sentence-bank .sentence-tile:enabled");
  check(
    await evaluate(`document.querySelectorAll(".sentence-tray .sentence-picked").length === 1`),
    "sentence builder moves tapped tile to tray",
  );
  await click(".sentence-tray .sentence-picked");
  check(
    await evaluate(`document.querySelectorAll(".sentence-tray .sentence-picked").length === 0`),
    "sentence builder returns tile on tap",
  );
  while (await evaluate(`!!document.querySelector(".sentence-bank .sentence-tile:enabled")`))
    await click(".sentence-bank .sentence-tile:enabled");
  await click(".flash-actions .flash-button");
  check(
    (await evaluate(`!!document.querySelector(".test-feedback")?.dataset.verdict`)) &&
      (await evaluate(`!!document.querySelector(".sentence-picked[data-verdict]")`)),
    "sentence builder grades the assembled sentence",
  );
  await scan("sentence builder, answered");
  for (let i = 0; i < 60 && !(await evaluate(`!!document.querySelector(".flash-done")`)); i++) {
    while (await evaluate(`!!document.querySelector(".sentence-bank .sentence-tile:enabled")`))
      await click(".sentence-bank .sentence-tile:enabled");
    await click(".flash-actions .flash-button");
  }
  check(await evaluate(`!!document.querySelector(".flash-done")`), "sentence builder round ends");

  // Matching pairs in the Practice tab: pair all target words with their translations and finish
  await click(".flash-actions .flash-button");
  check(
    Boolean(await until(() => evaluate(`!!document.querySelector("#match")`))),
    "practice offers matching pairs",
  );
  await click("#match ~ .button");
  check(
    await evaluate(`document.querySelectorAll(".match-board .match-tile").length >= 6`),
    "matching pairs shows two columns of tiles",
  );
  await scan("matching pairs, board");
  for (let i = 0; i < 12 && !(await evaluate(`!!document.querySelector(".flash-done")`)); i++) {
    const id = await evaluate(
      `document.querySelector(".match-col:first-child .match-tile:enabled")?.dataset.id ?? ""`,
    );
    if (!id) break;
    await click(`.match-col:first-child .match-tile[data-id=${JSON.stringify(id)}]`);
    await click(`.match-col:last-child .match-tile[data-id=${JSON.stringify(id)}]`);
  }
  check(await evaluate(`!!document.querySelector(".flash-done")`), "matching pairs round ends");
  await scan("matching pairs, done");

  // Quick round (surprise mix): mixes due + new words across choice, cloze, typing, verb (and listening if voiced)
  await visit("quick");
  check(
    Boolean(await until(() => evaluate(`!!document.querySelector(".quick-kind .badge")`))),
    "quick round starts with an exercise kind badge",
  );
  await scan("quick round, question");
  for (let i = 0; i < 60 && !(await evaluate(`!!document.querySelector(".flash-done")`)); i++) {
    if (await evaluate(`!!document.querySelector(".choice-option:enabled")`)) {
      await click(".choice-option");
    } else if (
      await evaluate(
        `!!document.querySelector("#quick-answer") && !document.querySelector("#quick-answer").readOnly`,
      )
    ) {
      await evaluate(`(document.querySelector("#quick-answer").value = "xyz", true)`);
      await click(".flash-actions .flash-button:last-child");
    } else {
      await click(".flash-actions .flash-button:last-child");
    }
  }
  check(await evaluate(`!!document.querySelector(".flash-done")`), "quick round ends");

  for (const route of ["test", "progress", "courses", "more", "settings", "packs", "about", "privacy"]) {
    await visit(route);
    // After the sessions above there is data: the progress view shows statistics and the card rated "again"
    if (route === "progress")
      check(
        Boolean(
          await until(() =>
            evaluate(`!!document.querySelector(".stats dd") && !!document.querySelector(".hard-row")`),
          ),
        ),
        "progress shows statistics and hard words",
      );
  }
  page.close();
} catch (error) {
  check(false, error.message);
} finally {
  server?.kill();
  await chrome.close();
}
const mode = values.rtl ? " (rtl)" : "";
console.log(failures.length ? `${failures.length} failed${mode}` : `all smoke and axe cases pass${mode}`);
process.exit(failures.length ? 1 : 0);
