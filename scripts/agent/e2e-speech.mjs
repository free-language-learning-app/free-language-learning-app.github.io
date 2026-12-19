#!/usr/bin/env node
// e2e-speech – checks speech output on flash cards (core/speech.js, ui/speech.js, §8) in headless Chrome.
// Headless Chrome has no voices, so a stand-in speechSynthesis is injected that records what it is
// asked to read. Cases: no Web Speech API → no "Listen" buttons; a device voice that arrives late
// (voiceschanged) → buttons appear, "Listen" reads the term's first form in the pack locale at the saved
// speed, the example button only once the card is turned and has an example; only online voices →
// hidden until Settings → "Also use online voices"; the speed slider in Settings changes the rate. The listening round in
// Practice (reads on start, "Slower", the answer) gets an axe-core scan (light + dark) on question and answer;
// the typed test offers Listen on a meaning question (scanned too) and hides it without the API.
//
// Usage:   node scripts/agent/e2e-speech.mjs [--port 8773] [--root src]
// Env:     CHROME=/path/to/browser if none is found automatically.
// Used by: skills frontend, review (after changes to speech output or the flash-card view)
import { parseArgs } from "node:util";
import { axeScan } from "../lib/axe.mjs";
import { findBrowser } from "../lib/browser.mjs";
import { cdp, jsLiteral, launchChrome, sleep, startDevServer, until } from "../lib/cdp.mjs";
import { fail, helpFrom } from "../lib/cli.mjs";

helpFrom(import.meta.url);
const { values } = parseArgs({
  options: {
    port: { type: "string", default: "8773" },
    root: { type: "string", default: "src" },
  },
});
const browser = findBrowser();
if (!browser) fail("no Chrome/Chromium/Edge found – set CHROME=/path/to/browser");
const port = Number(values.port);
const origin = `http://127.0.0.1:${port}`;

// From an empty device to the first flash card: course, level, start (as in e2e-swipe)
const LEARN_CLICKS = [".course-row", "#choose-level ~ ul .course-row", "#learn-now ~ .flash-actions .button"];
const LOCALES = ["de-DE", "en-GB", "es-ES"];

// The stand-in API. The query ?speech=<mode> picks it for that load:
// none (API missing), local (device voices, announced 300 ms late), online (only online voices)
const FAKE = `(() => {
  if (location.protocol !== "http:") return;
  const mode = new URLSearchParams(location.search).get("speech") || "local";
  if (mode === "none") { delete window.speechSynthesis; delete window.SpeechSynthesisUtterance; return; }
  const voices = ${JSON.stringify(LOCALES)}.map((lang) =>
    ({ name: lang + "-" + mode, lang, localService: mode === "local", default: false, voiceURI: lang }));
  let ready = false;
  const target = new EventTarget();
  window.__spoken = [];
  const fake = {
    getVoices: () => (ready ? voices : []),
    speak: (u) => window.__spoken.push({ text: u.text, lang: u.lang, rate: u.rate, voice: u.voice?.name }),
    cancel: () => {},
    addEventListener: target.addEventListener.bind(target),
    removeEventListener: target.removeEventListener.bind(target),
  };
  Object.defineProperty(window, "speechSynthesis", { value: fake, configurable: true });
  window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
  setTimeout(() => { ready = true; target.dispatchEvent(new Event("voiceschanged")); }, 300);
})();`;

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
    source: `Object.defineProperty(navigator, "languages", { get: () => ["en"] });\n${FAKE}`,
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
  const shown = (selector) =>
    evaluate(`(() => { const n = document.querySelector(${jsLiteral(selector)});
      return !!n && !n.closest("[hidden]") && n.getClientRects().length > 0; })()`);
  const load = async (mode, hash, clear = false) => {
    if (clear) await send("Storage.clearDataForOrigin", { origin, storageTypes: "all" });
    await send("Page.navigate", { url: "about:blank" });
    await send("Page.navigate", { url: `${origin}/?speech=${mode}${hash}` });
    if (!(await settle())) throw new Error(`${hash} did not render`);
  };
  // Fresh device each time; resume: keep the stored course and settings, only start the session
  const toFirstCard = async (mode, resume = false) => {
    await load(mode, "#/learn", !resume);
    for (const selector of resume ? LEARN_CLICKS.slice(-1) : LEARN_CLICKS) {
      await click(selector);
      await settle();
    }
    await sleep(500); // past the late voiceschanged
  };

  // 1. No Web Speech API
  await toFirstCard("none");
  check(await evaluate(`!!document.querySelector(".flash-term")`), "no API: flash card shows");
  check(!(await shown(".flash-listen")), "no API: no Listen button");

  // 2. Device voices, announced late
  await toFirstCard("local");
  check(await shown(".flash-listen"), "device voice (late voiceschanged): Listen button appears");
  check(!(await shown(".flash-listen + .flash-listen")), "front side: no example button");
  await click(".flash-listen");
  const first = await evaluate(`({ spoken: window.__spoken.at(-1),
    term: document.querySelector(".flash-front .flash-term").textContent,
    lang: document.querySelector(".flash-front .flash-term").lang })`);
  check(
    first.spoken && first.term.startsWith(first.spoken.text),
    `reads the term's first form ("${first.spoken?.text}" of "${first.term}")`,
  );
  check(first.spoken?.lang === `${first.lang}`, `in the pack locale (${first.spoken?.lang})`);
  check(first.spoken?.rate === 1, `at the default speed (${first.spoken?.rate})`);
  // Turn cards until one has an example: its button shows only on the back
  let example = false;
  for (let i = 0; i < 40 && !example; i++) {
    await click(".flash-actions .flash-button");
    if (await evaluate(`!!document.querySelector(".flash-back .flash-example")`)) {
      example = await shown(".flash-listen + .flash-listen");
      if (example) {
        await click(".flash-listen + .flash-listen");
        const said = await evaluate(`({ text: window.__spoken.at(-1)?.text,
          shown: document.querySelector(".flash-example [lang]").textContent })`);
        check(said.text === said.shown, `example button reads the example ("${said.text}")`);
      }
    } else {
      check(!(await shown(".flash-listen + .flash-listen")), "card without example: no example button");
    }
    await click(".flash-actions .flash-button:not(.secondary)");
  }
  check(example, "turned card with an example: example button shows");

  // 2b. Listening round in the Practice tab: offered once the late voice is known, reads on start,
  // "Slower" reads below the learner's speed, the answer shows the word
  await load("local", "#/practice");
  await sleep(500);
  check(await shown("#listen"), "practice: listening offered with a device voice");
  await click("#listen ~ .button");
  const heard = await evaluate(`window.__spoken.at(-1)`);
  check(Boolean(heard?.text), `listening reads on start ("${heard?.text}")`);
  await axeScan(page, "listening question", check);
  await click(".listen-slower");
  const slower = await evaluate(`window.__spoken.at(-1)`);
  check(slower?.text === heard?.text && slower?.rate === 0.7, `"Slower" reads at 0.7 (${slower?.rate})`);
  await evaluate(`(document.querySelector("#listen-answer").value = "xyz", true)`);
  await click(".flash-actions .flash-button");
  const solved = await evaluate(`({ verdict: document.querySelector(".test-feedback")?.dataset.verdict,
    word: document.querySelector(".listen-solution:not([hidden])")?.textContent })`);
  check(
    solved.verdict === "wrong" && solved.word === heard?.text,
    `answer shows the word ("${solved.word}")`,
  );
  await axeScan(page, "listening answer", check);
  await load("none", "#/practice");
  await sleep(500);
  check(!(await shown("#listen")), "no API: no listening round");

  // 2c. Typed test: Listen on a "What does this mean?" question reads the shown word in the pack locale
  // (course and level are still stored from case 2; their cards sit in box 0–1, so recognition)
  await load("local", "#/test");
  await sleep(500);
  check(await shown(".flash-listen"), "test: Listen button with a device voice");
  await click(".flash-listen");
  const tested = await evaluate(`({ spoken: window.__spoken.at(-1),
    term: document.querySelector(".test-question + .flash-term")?.textContent,
    lang: document.querySelector(".test-question + .flash-term")?.lang })`);
  check(
    Boolean(tested.spoken?.text) && tested.term.startsWith(tested.spoken.text),
    `test reads the word ("${tested.spoken?.text}" of "${tested.term}")`,
  );
  check(tested.spoken?.lang === tested.lang, `test reads in the pack locale (${tested.spoken?.lang})`);
  await axeScan(page, "test question with Listen", check);
  await load("none", "#/test");
  await sleep(500);
  check(!(await shown(".flash-listen")), "test, no API: no Listen button");

  // 3. Only online voices: hidden until allowed in Settings; the slider changes the speed
  await toFirstCard("online");
  check(!(await shown(".flash-listen")), "only online voices: no Listen button by default");
  await load("online", "#/settings");
  await click("#online-voices");
  await evaluate(`(() => { const s = document.querySelector("#speech-rate");
    s.value = "0.7"; s.dispatchEvent(new Event("input")); s.dispatchEvent(new Event("change")); })()`);
  await sleep(200);
  const out = await evaluate(`document.querySelector("output[for='speech-rate']")?.textContent`);
  check(out === "70%", `slider shows the speed (${out})`);
  await toFirstCard("online", true);
  check(await shown(".flash-listen"), "online voices allowed: Listen button appears");
  await click(".flash-listen");
  const slow = await evaluate(`window.__spoken.at(-1)`);
  check(slow?.rate === 0.7, `saved speed is used (${slow?.rate})`);
  check(Boolean(slow?.voice?.endsWith("-online")), `with an online voice (${slow?.voice})`);

  if (page.problems.length) check(false, `console: ${page.problems.slice(0, 3).join(" · ")}`);
  page.close();
} catch (error) {
  check(false, error.message);
} finally {
  server?.kill();
  await chrome.close();
}
console.log(failures.length ? `${failures.length} failed` : "all speech cases pass");
process.exit(failures.length ? 1 : 0);
