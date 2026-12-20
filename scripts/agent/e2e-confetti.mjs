#!/usr/bin/env node
// e2e-confetti – checks the design's confetti (core/design.js confettiPieces, ui/confetti.js) at the end
// of a flash-card session in headless Chrome: with motion allowed the layer appears with the design's
// symbols, is hidden from screen readers, never catches a tap and is gone after its lifetime; with
// prefers-reduced-motion: reduce no layer is drawn at all. Also checks the celebration box (D70): it
// appears after a fresh first session, is read out, and its mascot hops only with motion allowed.
//
// Usage:   node scripts/agent/e2e-confetti.mjs [--port 8769] [--root src]
// Env:     CHROME=/path/to/browser if none is found automatically.
// Used by: skills frontend, review (after changes to the confetti or the session end)
import { parseArgs } from "node:util";
import { findBrowser } from "../lib/browser.mjs";
import { cdp, jsLiteral, launchChrome, sleep, startDevServer, until } from "../lib/cdp.mjs";
import { fail, helpFrom } from "../lib/cli.mjs";

helpFrom(import.meta.url);
const { values } = parseArgs({
  options: {
    port: { type: "string", default: "8769" },
    root: { type: "string", default: "src" },
  },
});
const browser = findBrowser();
if (!browser) fail("no Chrome/Chromium/Edge found – set CHROME=/path/to/browser");
const port = Number(values.port);
const origin = `http://127.0.0.1:${port}`;

// From an empty device to the first flash card: course, level, start (as in e2e-swipe)
const LEARN_CLICKS = [".course-row", "#choose-level ~ ul .course-row", "#learn-now ~ .flash-actions .button"];
// ui/confetti.js LIFETIME_MS plus a margin
const GONE_AFTER_MS = 3600;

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

  // Reveal + "Good" until the session is over; returns once the end text is shown
  async function finishSession(motion) {
    await send("Emulation.setEmulatedMedia", {
      features: [{ name: "prefers-reduced-motion", value: motion }],
    });
    await send("Storage.clearDataForOrigin", { origin, storageTypes: "all" });
    await send("Page.navigate", { url: "about:blank" });
    await send("Page.navigate", { url: `${origin}/#/learn` });
    if (!(await settle())) throw new Error("learn page did not render");
    for (const selector of LEARN_CLICKS) {
      await click(selector);
      await settle();
    }
    for (let i = 0; i < 200; i++) {
      if (await evaluate(`!!document.querySelector(".flash-done")`)) return;
      // The rated card flies off first (LEAVE_MS), and after the last one the edge buttons go
      await evaluate(`document.querySelector(".flash-edge--good:not([hidden])")?.click()`);
      await sleep(600);
    }
    throw new Error(`${motion}: the session did not end after 200 clicks`);
  }

  // The celebration box (ui/celebrate.js, D70) comes after the day record is saved: wait for it
  async function celebration() {
    for (let i = 0; i < 40; i++) {
      const box = await evaluate(`(() => {
        const n = document.querySelector(".celebrate");
        if (!n) return null;
        return { role: n.getAttribute("role"), lines: [...n.querySelectorAll("li")].map((l) => l.textContent),
          mascot: n.querySelector("img.mascot")?.getAttribute("alt"),
          hop: getComputedStyle(n.querySelector(".celebrate-mascot")).animationName };
      })()`);
      if (box) return box;
      await sleep(50);
    }
    return null;
  }

  await finishSession("no-preference");
  const party = await celebration();
  check(Boolean(party), "celebration box appears after the first session (new rank)");
  if (party) {
    check(party.role === "status", "celebration box is read out (role=status)");
    check(party.lines.length >= 1, `celebration: ${party.lines.join(" | ")}`);
    check(party.mascot === "", 'celebration mascot is decoration (alt "")');
    check(party.hop === "celebrate-hop", `motion allowed: mascot hops (${party.hop})`);
  }
  const layer = await evaluate(`(() => {
    const n = document.querySelector(".confetti");
    if (!n) return null;
    const piece = n.querySelector(".confetti-piece");
    return { hidden: n.getAttribute("aria-hidden"), events: getComputedStyle(n).pointerEvents,
      pieces: n.childElementCount, symbols: [...new Set([...n.children].map((c) => c.textContent))],
      animation: piece ? getComputedStyle(piece).animationName : "" };
  })()`);
  check(Boolean(layer), "motion allowed: confetti layer appears at the session end");
  if (layer) {
    check(layer.pieces > 0, `motion allowed: ${layer.pieces} pieces (${layer.symbols.join(" ")})`);
    check(layer.hidden === "true", "motion allowed: layer is aria-hidden");
    check(layer.events === "none", "motion allowed: layer never catches a tap");
    check(
      layer.animation === "confetti-fall",
      `motion allowed: pieces fall (animation ${layer.animation || "none"})`,
    );
    await sleep(GONE_AFTER_MS);
    check(
      !(await evaluate(`!!document.querySelector(".confetti")`)),
      "motion allowed: layer is removed afterwards",
    );
  }

  await finishSession("reduce");
  check(!(await evaluate(`!!document.querySelector(".confetti")`)), "reduced motion: no confetti layer");
  const still = await celebration();
  check(still?.hop === "none", `reduced motion: celebration without hop (${still?.hop ?? "no box"})`);

  if (page.problems.length) check(false, `console: ${page.problems.slice(0, 3).join(" · ")}`);
  page.close();
} catch (error) {
  check(false, error.message);
} finally {
  server?.kill();
  await chrome.close();
}
console.log(failures.length ? `${failures.length} failed` : "all confetti cases pass");
process.exit(failures.length ? 1 : 0);
