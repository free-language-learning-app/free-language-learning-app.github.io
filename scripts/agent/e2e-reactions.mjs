#!/usr/bin/env node
// e2e-reactions – checks the small reactions in a round (ui/react.js) in headless Chrome: a wrong pick in
// a multiple-choice round shakes the card (`react-shake`) only with motion allowed, and the mascot next to
// a streak line is decoration (alt "") that hops only with motion allowed. A streak of five right picks
// is luck in a real round, so the mascot is checked by calling ui/react.js in the page itself. The same
// goes for the flashcard coach (D90): after "again" the first "good" grins (`smug`), the 5th "good" in a
// row parties with a spin only with motion allowed, undo puts the run back, calm mode shows no mood.
//
// Usage:   node scripts/agent/e2e-reactions.mjs [--port 8771] [--root src]
// Env:     CHROME=/path/to/browser if none is found automatically.
// Used by: skills frontend, review (after changes to the round feedback or its animations)
import { parseArgs } from "node:util";
import { findBrowser } from "../lib/browser.mjs";
import { cdp, jsLiteral, launchChrome, sleep, startDevServer, until } from "../lib/cdp.mjs";
import { fail, helpFrom } from "../lib/cli.mjs";

helpFrom(import.meta.url);
const { values } = parseArgs({
  options: {
    port: { type: "string", default: "8771" },
    root: { type: "string", default: "src" },
  },
});
const browser = findBrowser();
if (!browser) fail("no Chrome/Chromium/Edge found – set CHROME=/path/to/browser");
const port = Number(values.port);
const origin = `http://127.0.0.1:${port}`;

// From an empty device to the course overview: course, level
const COURSE_CLICKS = [".course-row", "#choose-level ~ ul .course-row"];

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
        if (!n || n.hidden) return false; n.click(); return true; })()`),
    );
    if (!found) throw new Error(`no visible element matches ${selector}`);
    await sleep(30);
  };

  // A multiple-choice round, picking the last option until one is wrong; returns the card's animation
  async function wrongPick(motion) {
    await send("Emulation.setEmulatedMedia", {
      features: [{ name: "prefers-reduced-motion", value: motion }],
    });
    await send("Page.navigate", { url: "about:blank" });
    await send("Page.navigate", { url: `${origin}/#/practice` });
    if (!(await settle())) throw new Error("practice page did not render");
    await click("#choice ~ .button");
    for (let i = 0; i < 30; i++) {
      await click(".choice-option:last-child:enabled");
      const verdict = await evaluate(`document.querySelector(".test-feedback")?.dataset.verdict`);
      if (verdict === "wrong")
        return evaluate(`getComputedStyle(document.querySelector(".flashcard")).animationName`);
      if (await evaluate(`!!document.querySelector(".flash-done")`)) break;
      await click(".flash-actions .button");
    }
    throw new Error(`${motion}: no wrong pick in the round`);
  }

  // ui/react.js on a streak line, called in the page with the app's own mascot
  const streak = () =>
    evaluate(`import("/ui/react.js").then(({ react }) => {
      const card = document.createElement("section");
      const feedback = document.createElement("div");
      document.body.append(card, feedback);
      react({ settings: {}, mascot: "icons/icon-192.png" }, card, feedback, "right", "streak");
      const img = feedback.querySelector("img.react-mascot");
      const result = { alt: img?.getAttribute("alt"), hop: img ? getComputedStyle(img).animationName : "" };
      card.remove(); feedback.remove();
      return result;
    })`);

  // ui/react.js coach on the verdicts "wrong", then 5× "right": moods after each, the party's animation,
  // and the mood after undo + "right" (run back at 4 → 5th again = party)
  const coachRun = (calmMode) =>
    evaluate(`import("/ui/react.js").then(({ coach }) => {
      const c = coach({ settings: { calmMode: ${jsLiteral(calmMode)} }, mascot: "icons/icon-192.png" });
      document.body.append(c.node);
      const moods = ["wrong", "right", "right", "right", "right", "right"].map((v) => {
        c.feel(v);
        return c.node.dataset.mood ?? "";
      });
      const spin = getComputedStyle(c.node.querySelector(".mascot")).animationName;
      c.undo();
      c.feel("right");
      const again = c.node.dataset.mood ?? "";
      c.node.remove();
      return { moods: moods.join(","), spin, again };
    })`);

  await send("Storage.clearDataForOrigin", { origin, storageTypes: "all" });
  await send("Page.navigate", { url: `${origin}/#/learn` });
  if (!(await settle())) throw new Error("learn page did not render");
  for (const selector of COURSE_CLICKS) {
    await click(selector);
    await settle();
  }

  const moving = await wrongPick("no-preference");
  check(moving === "react-shake", `motion allowed: wrong pick shakes the card (${moving})`);
  const hop = await streak();
  check(hop.alt === "", 'streak mascot is decoration (alt "")');
  check(hop.hop === "celebrate-hop", `motion allowed: streak mascot hops (${hop.hop})`);

  const run = await coachRun(false);
  check(run.moods === "sad,smug,happy,happy,happy,party", `coach moods follow the run (${run.moods})`);
  check(run.spin === "coach-party", `motion allowed: party spins (${run.spin})`);
  check(run.again === "party", `undo puts the run back (${run.again})`);
  const quiet = await coachRun(true);
  check(quiet.moods === ",,,,,", `calm mode: coach shows no mood (${quiet.moods})`);

  const still = await wrongPick("reduce");
  check(still === "none", `reduced motion: card does not shake (${still})`);
  const calm = await streak();
  check(calm.hop === "none", `reduced motion: streak mascot without hop (${calm.hop})`);
  const pose = await coachRun(false);
  check(pose.spin === "none", `reduced motion: party without spin (${pose.spin})`);

  if (page.problems.length) check(false, `console: ${page.problems.slice(0, 3).join(" · ")}`);
  page.close();
} catch (error) {
  check(false, error.message);
} finally {
  server?.kill();
  await chrome.close();
}
console.log(failures.length ? `${failures.length} failed` : "all reaction cases pass");
process.exit(failures.length ? 1 : 0);
