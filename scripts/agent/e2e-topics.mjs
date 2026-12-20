#!/usr/bin/env node
// e2e-topics – checks the topic choice of a course (core/courses.js activeCategories, learner-store
// courses.categories, ui/views/course.js) in headless Chrome: on an empty device all topics are ticked;
// ticking one topic only makes the learn card count just that topic's new cards, its checkbox can't be
// unticked (no empty session), the choice survives a reload, the typed test starts, and
// "Learn all topics" brings back the full count; the learning path (D88) suggests a step and its button
// narrows the choice to that topic.
//
// Usage:   node scripts/agent/e2e-topics.mjs [--port 8772] [--root src]
// Env:     CHROME=/path/to/browser if none is found automatically.
// Used by: skills frontend, review (after changes to the course overview or the card selection)
import { parseArgs } from "node:util";
import { findBrowser } from "../lib/browser.mjs";
import { cdp, jsLiteral, launchChrome, sleep, startDevServer, until } from "../lib/cdp.mjs";
import { fail, helpFrom } from "../lib/cli.mjs";

helpFrom(import.meta.url);
const { values } = parseArgs({
  options: {
    port: { type: "string", default: "8772" },
    root: { type: "string", default: "src" },
  },
});
const browser = findBrowser();
if (!browser) fail("no Chrome/Chromium/Edge found – set CHROME=/path/to/browser");
const port = Number(values.port);
const origin = `http://127.0.0.1:${port}`;
const debugPort = port + 100;
const chrome = launchChrome(browser, { debugPort });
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
        if (!n || n.hidden) return false; n.focus(); n.click(); return true; })()`),
    );
    if (!found) throw new Error(`no visible element matches ${selector}`);
    await sleep(150); // save + redraw
    await settle();
  };
  // Topic rows and the "N new" number of the learn card
  const state = () =>
    evaluate(`(() => ({
      topics: [...document.querySelectorAll("#course-topics ~ ul input[type=checkbox]")].map((n) => ({
        id: n.id, checked: n.checked, disabled: n.disabled,
        cards: Number(n.closest("li").querySelector(".count").textContent.match(/\\d+/)[0]) })),
      learn: document.querySelector("#learn-now")?.parentElement.textContent ?? "",
      all: !!document.querySelector("#course-topics ~ .link-button"),
      focus: document.activeElement?.id ?? "",
    }))()`);
  const fresh = (text) => Number(text.match(/(\d+) new/)?.[1] ?? 0);

  await send("Storage.clearDataForOrigin", { origin, storageTypes: "all" });
  await send("Page.navigate", { url: `${origin}/#/learn` });
  if (!(await settle())) throw new Error("learn page did not render");
  await click(".course-row");
  await click("#choose-level ~ ul .course-row"); // lowest level: every card of a topic counts

  let s = await state();
  check(s.topics.length > 1, `${s.topics.length} topics listed with checkboxes`);
  check(
    s.topics.every((t) => t.checked && !t.disabled),
    "empty device: all topics ticked, none locked",
  );
  check(!s.all, "no “Learn all topics” while all are ticked");
  const total = fresh(s.learn);
  const [first, ...rest] = s.topics;

  for (const t of rest) await click(`#${t.id}`);
  s = await state();
  check(
    s.topics
      .filter((t) => t.checked)
      .map((t) => t.id)
      .join() === first.id,
    `only ${first.id} ticked`,
  );
  check(s.topics[0].disabled, "the last ticked topic can't be unticked");
  check(
    fresh(s.learn) === Math.min(first.cards, total),
    `learn card counts ${fresh(s.learn)} new cards (topic has ${first.cards}, all ${total})`,
  );
  check(s.focus === rest.at(-1).id, "focus stays on the toggled checkbox");
  check(s.all, "“Learn all topics” shown");

  await send("Page.reload", {});
  await settle();
  s = await state();
  check(
    s.topics
      .filter((t) => t.checked)
      .map((t) => t.id)
      .join() === first.id,
    "choice survives a reload",
  );

  await send("Page.navigate", { url: `${origin}/#/test` });
  const test = await until(() => evaluate(`!!document.querySelector("main input, main textarea")`));
  check(Boolean(test), "typed test starts with the chosen topic");

  await send("Page.navigate", { url: `${origin}/#/learn` });
  await settle();
  await click("#course-topics ~ .link-button");
  s = await state();
  check(s.topics.every((t) => t.checked) && fresh(s.learn) === total, "“Learn all topics” restores all");

  // Learning path (D88): on an empty device it suggests the pack's first path step; its button narrows
  // the topic choice to that step and the card then says so instead of offering the button again
  const path = () =>
    evaluate(`(() => ({
      next: document.querySelector("#learn-path ~ ol .path-next .topic-name")?.textContent ?? "",
      steps: document.querySelectorAll("#learn-path ~ ol li").length,
      button: !!document.querySelector("#path-go"),
      ticked: [...document.querySelectorAll("#course-topics ~ ul input:checked")].map(
        (n) => n.closest("label").querySelector(".topic-name").textContent),
    }))()`);
  let p = await path();
  check(p.next !== "" && p.steps > 1 && p.button, `path suggests “${p.next}” and ${p.steps - 1} more steps`);
  await click("#path-go");
  p = await path();
  check(p.ticked.join() === p.next && !p.button, "path button narrows the topics to the suggested step");

  if (page.problems.length) check(false, `console: ${page.problems.slice(0, 3).join(" · ")}`);
  page.close();
} catch (error) {
  check(false, error.message);
} finally {
  server?.kill();
  await chrome.close();
}
console.log(failures.length ? `${failures.length} failed` : "all topic cases pass");
process.exit(failures.length ? 1 : 0);
