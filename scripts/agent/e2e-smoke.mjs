#!/usr/bin/env node
// e2e-smoke – the CI smoke run (ROADMAP Phase 2): walks the main screens of the built app in headless
// Chrome (start on an empty device, pick a course and level, a flash-card session to its end, multiple-choice and cloze rounds, typed
// test, practice, progress, more, settings, packs, about, privacy) and runs axe-core on each of them,
// in light and dark mode. A screen fails if it doesn't render, the console shows an error or warning,
// or axe finds a violation of impact "serious" or "critical" (WCAG 2.x A/AA rules); lesser findings are
// printed as notes. Runs with the real CSP and Trusted Types: axe is evaluated via CDP, not as a script.
//
// Usage:   npm run build && node scripts/agent/e2e-smoke.mjs [--port 8774] [--root _site] [--all]
//          --all also fails on "moderate" and "minor" axe findings.
// Env:     CHROME=/path/to/browser if none is found automatically.
// Used by: CI job e2e (.github/workflows/ci.yml), skills frontend, review, release
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { parseArgs } from "node:util";
import { findBrowser } from "../lib/browser.mjs";
import { cdp, jsLiteral, launchChrome, sleep, startDevServer, until } from "../lib/cdp.mjs";
import { fail, helpFrom } from "../lib/cli.mjs";

helpFrom(import.meta.url);
const { values } = parseArgs({
  options: {
    port: { type: "string", default: "8774" },
    root: { type: "string", default: "_site" },
    all: { type: "boolean", default: false },
  },
});
const browser = findBrowser();
if (!browser) fail("no Chrome/Chromium/Edge found – set CHROME=/path/to/browser");
const axeSource = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");
const BLOCKING = values.all ? ["critical", "serious", "moderate", "minor"] : ["critical", "serious"];
const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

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
  // Reduced motion: colour transitions (.tab, .row: 0.15 s) would otherwise be measured mid-fade
  const scheme = (value) =>
    send("Emulation.setEmulatedMedia", {
      features: [
        { name: "prefers-color-scheme", value },
        { name: "prefers-reduced-motion", value: value ? "reduce" : "" },
      ],
    });

  // axe on the current screen in both colour schemes; console problems since the last screen count too
  async function scan(name) {
    const title = await evaluate(`document.querySelector("main h1, main h2")?.textContent ?? ""`);
    check(Boolean(title), `${name}: renders (“${title}”)`);
    if (!(await evaluate("typeof axe === 'object'"))) await evaluate(axeSource);
    for (const mode of ["light", "dark"]) {
      await scheme(mode);
      await sleep(50);
      // Between scans motion is back on (scheme("")), so the switch from dark to light may have started
      // a colour fade that "reduce" does not cancel; axe would measure the half-faded tab labels
      await evaluate(`Promise.all(document.getAnimations()
        .filter((a) => a instanceof CSSTransition).map((a) => a.finished.catch(() => {})))`);
      const found = await evaluate(`axe.run(document, {
          runOnly: { type: "tag", values: ${JSON.stringify(AXE_TAGS)} }, resultTypes: ["violations"],
        }).then((r) => r.violations.map((v) => ({ id: v.id, impact: v.impact, help: v.help,
          nodes: v.nodes.slice(0, 3).map((n) => n.target.join(" ")) })))`);
      if (!Array.isArray(found)) {
        check(false, `${name} (${mode}): axe did not run`);
        continue;
      }
      const blocking = found.filter((v) => BLOCKING.includes(v.impact));
      for (const v of found.filter((v) => !BLOCKING.includes(v.impact)))
        console.log(`  note ${name} (${mode}): ${v.impact} ${v.id} – ${v.help} [${v.nodes.join(", ")}]`);
      for (const v of blocking) console.log(`  ✗ ${v.impact} ${v.id} – ${v.help} [${v.nodes.join(", ")}]`);
      check(
        !blocking.length,
        `${name} (${mode}): axe ${blocking.length ? blocking.map((v) => v.id).join(", ") : "clean"}`,
      );
    }
    await scheme("");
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
    await evaluate(`document.querySelectorAll(".flash-actions .flash-button").length === 2`),
    "turned card offers Again and Good",
  );
  await scan("flash card, back");
  for (let i = 0; i < 200 && !(await evaluate(`!!document.querySelector(".flash-done")`)); i++)
    await click(".flash-actions .flash-button:not(.secondary)");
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

  for (const route of ["test", "progress", "courses", "more", "settings", "packs", "about", "privacy"])
    await visit(route);
  page.close();
} catch (error) {
  check(false, error.message);
} finally {
  server?.kill();
  await chrome.close();
}
console.log(failures.length ? `${failures.length} failed` : "all smoke and axe cases pass");
process.exit(failures.length ? 1 : 0);
