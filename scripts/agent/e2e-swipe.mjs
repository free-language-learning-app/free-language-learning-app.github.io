#!/usr/bin/env node
// e2e-swipe – checks the flash-card swipe (core/swipe.js, ui/views/flashcards.js) with real touch
// events in headless Chrome (CDP Input.dispatchTouchEvent, mobile viewport, touch emulation), so the
// thresholds, touch-action: pan-y and the pointer handling are tested together as a phone sees them.
// Cases: long swipe right/left, a swipe before the card was turned (rates too), a short slow drag
// (ignored), a fast short flick (also after the finger rested), a diagonal drag (ignored), swipe up
// (listens, no rating), swipe down (takes the last rating back), and the same in a right-to-left layout.
// Before the swipes, taps turn the card over and back (the answer stays revealed), and every card a
// swipe brings up shows its front again. A rated card flies off; the script waits for the next one.
// Read from the counter: "Good" → next card, total unchanged; "Again" → total + 1; undo → card − 1.
//
// Usage:   node scripts/agent/e2e-swipe.mjs [--width 390] [--port 8768] [--root src]
// Env:     CHROME=/path/to/browser if none is found automatically.
// Used by: skills frontend, review (after changes to swipe thresholds or the flash-card view)
import { parseArgs } from "node:util";
import { findBrowser } from "../lib/browser.mjs";
import { cdp, jsLiteral, launchChrome, sleep, startDevServer, until } from "../lib/cdp.mjs";
import { fail, helpFrom } from "../lib/cli.mjs";

helpFrom(import.meta.url);
const { values } = parseArgs({
  options: {
    width: { type: "string", default: "390" },
    port: { type: "string", default: "8768" },
    root: { type: "string", default: "src" },
  },
});
const width = Number(values.width);
if (!(width >= 280 && width <= 1024)) fail("--width must be 280–1024");
const browser = findBrowser();
if (!browser) fail("no Chrome/Chromium/Edge found – set CHROME=/path/to/browser");
const port = Number(values.port);
const origin = `http://127.0.0.1:${port}`;

// From an empty device to the first flash card: course, level, start (as in build/shot.mjs)
const LEARN_CLICKS = [".course-row", "#choose-level ~ ul .course-row", "#learn-now ~ .flash-actions .button"];

// dx, dy in px, ms for the move (CDP round trips stretch short ones to ~100 ms), rest before it;
// expect: "good", "again", "undo" or null (no rating)
const CASES = [
  { name: "long swipe right", dx: 160, dy: 0, ms: 400, expect: "good" },
  // Runs right after a rated card, so the next one is still hidden
  {
    name: "swipe before reveal",
    dx: 160,
    dy: 0,
    ms: 400,
    expect: "good",
    hidden: true,
  },
  { name: "long swipe left", dx: -160, dy: 0, ms: 400, expect: "again" },
  { name: "short slow drag right", dx: 40, dy: 0, ms: 400, expect: null },
  { name: "fast short flick left", dx: -70, dy: 0, ms: 0, expect: "again" },
  // The finger rests on the card first: the flick speed must be the one at release (core releaseSpeed)
  {
    name: "flick after a rest",
    dx: 70,
    dy: 0,
    ms: 0,
    rest: 400,
    expect: "good",
  },
  {
    name: "slightly slanted swipe right",
    dx: 150,
    dy: 60,
    ms: 400,
    expect: "good",
  },
  { name: "diagonal drag", dx: 150, dy: 150, ms: 400, expect: null },
  { name: "swipe up (listen)", dx: 0, dy: -160, ms: 400, expect: null },
  { name: "swipe down (undo)", dx: 10, dy: 160, ms: 400, expect: "undo" },
];

const debugPort = port + 100;
const chrome = launchChrome(browser, { debugPort });
let server;
const failures = [];
try {
  server = await startDevServer(values.root, port);
  const page = await cdp(debugPort);
  const { send, evaluate } = page;
  await send("Page.addScriptToEvaluateOnNewDocument", {
    // The pointer log is printed when a case fails: which events the browser made of the touches
    source: `Object.defineProperty(navigator, "languages", { get: () => ["en"] });
      window.pointerLog = [];
      for (const type of ["pointerdown", "pointermove", "pointerup", "pointercancel"])
        addEventListener(type, (e) => pointerLog.push(type.slice(7) + " " + Math.round(e.clientX) + "," +
          Math.round(e.clientY) + " @" + Math.round(e.timeStamp)), true);`,
  });
  await send("Emulation.setDeviceMetricsOverride", {
    width,
    height: 844,
    deviceScaleFactor: 2,
    mobile: true,
  });
  await send("Emulation.setTouchEmulationEnabled", {
    enabled: true,
    maxTouchPoints: 5,
  });
  await send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "no-preference" }],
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
    if (!found)
      throw new Error(
        `no visible element matches ${selector}: ${await evaluate(`location.hash + " " + document.querySelector("main")?.innerText.slice(0, 300)`)}`,
      );
    await sleep(50);
    await settle();
  };
  // "3 / 12" in any wording → [3, 12]
  const counter = async () =>
    (await evaluate(`document.querySelector(".flash-counter")?.textContent ?? ""`))
      .match(/\d+/g)
      ?.map(Number) ?? [];
  const flipped = () => evaluate(`!!document.querySelector(".flash-answer")?.childElementCount`);

  async function touchDrag({ dx, dy, ms, rest = 0 }) {
    const box =
      await evaluate(`(() => { const r = document.querySelector(".flashcard").getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
    const steps = Math.max(2, Math.round(ms / 16));
    const at = (i) => [{ x: box.x + (dx * i) / steps, y: box.y + (dy * i) / steps, id: 1 }];
    await send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: at(0),
    });
    await sleep(rest);
    for (let i = 1; i <= steps; i++) {
      await sleep(ms / steps);
      await send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: at(i),
      });
    }
    await send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
    // A rated card flies off and the next comes in after LEAVE_MS (flashcards.js) plus its entrance
    await sleep(900);
  }

  const turned = () => evaluate(`!!document.querySelector(".flashcard.turned")`);
  async function touchTap() {
    const box =
      await evaluate(`(() => { const r = document.querySelector(".flash-flip").getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
    await send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ ...box, id: 1 }] });
    await sleep(40);
    await send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await sleep(120);
  }
  // Tap → back side, tap → front again, still revealed, no rating
  async function checkTaps(dirName) {
    const before = (await counter()).join("/");
    const steps = [];
    for (const want of [true, false, true]) {
      await touchTap();
      steps.push((await turned()) === want && (await flipped()));
    }
    const ok = steps.every(Boolean) && (await counter()).join("/") === before;
    console.log(`${ok ? "✓" : "✗"} ${dirName} tap turns the card over and back`);
    if (!ok) failures.push(`${dirName} tap`);
  }

  async function run(rtl) {
    await send("Storage.clearDataForOrigin", { origin, storageTypes: "all" });
    await send("Page.navigate", { url: "about:blank" });
    await send("Page.navigate", { url: `${origin}/#/learn` });
    if (!(await settle())) throw new Error("learn page did not render");
    for (const selector of LEARN_CLICKS) await click(selector);
    // The layout direction is what the view reads; set it as a right-to-left UI language would
    if (rtl) await evaluate(`document.documentElement.dir = "rtl"`);
    await checkTaps(rtl ? "rtl" : "ltr");
    for (const c of CASES) {
      if (c.hidden) {
        if (await flipped()) throw new Error(`${c.name}: the card is already revealed`);
      } else if (!(await flipped())) await click(".flash-flip");
      await evaluate(`scrollTo(0, 0)`);
      const [done, total] = await counter();
      await evaluate(`pointerLog.length = 0`);
      await touchDrag(c);
      const [done2, total2] = await counter();
      let got = null;
      if (done2 === done + 1) got = total2 === total ? "good" : "again";
      else if (done2 === done - 1) got = "undo";
      // In right-to-left layouts the physical directions swap: a right swipe means "Again"
      const want = rtl && c.expect ? ({ good: "again", again: "good" }[c.expect] ?? c.expect) : c.expect;
      const label = `${rtl ? "rtl" : "ltr"} ${c.name} (dx ${c.dx}, dy ${c.dy}, ${c.ms} ms)`;
      if (got && got !== "undo" && (await turned())) failures.push(`${label}: the next card shows its back`);
      if (got === want) console.log(`✓ ${label}: ${got ?? "no rating"}`);
      else {
        console.log(`✗ ${label}: want ${want ?? "no rating"}, got ${got ?? "no rating"}`);
        console.log(`  pointer: ${(await evaluate(`pointerLog.join(" | ")`)) || "none"}`);
        failures.push(label);
      }
      const leftover = await evaluate(
        `(s => s.getPropertyValue("--swipe-x") + s.getPropertyValue("--swipe-y"))(document.querySelector(".flashcard").style)`,
      );
      if (leftover) failures.push(`${label}: card left offset ${leftover}`);
    }
  }
  await run(false);
  await run(true);
  if (page.problems.length) {
    console.log(`✗ console: ${page.problems.slice(0, 3).join(" · ")}`);
    failures.push("console");
  }
  page.close();
} catch (error) {
  console.log(`✗ ${error.message}`);
  failures.push(error.message);
} finally {
  server?.kill();
  await chrome.close();
}
console.log(failures.length ? `${failures.length} failed` : "all swipe cases pass");
process.exit(failures.length ? 1 : 0);
