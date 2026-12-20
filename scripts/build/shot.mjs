#!/usr/bin/env node
// shot – screenshot of one app route in headless Chrome for a cheap visual check: a given viewport,
// light and dark side by side in ONE PNG (prefers-color-scheme emulated, so the app's own "system"
// theme is what is shown), UI locale via navigator.languages, reduced motion so nothing is caught
// mid-transition. Serves src/ (packs compiled on request) or a build (--root _site) with the dev server.
// Every call writes a NEW file under tmp/shots/ (git-ignored), because image readers cache by path.
//
// --manifest writes the committed screenshots of manifest.webmanifest (ARCHITECTURE §13) instead:
// src/screenshots/learn-narrow.png (390×844 at 2×) and learn-wide.png (1280×800), light, English, a
// flash card of a freshly chosen course (storage cleared before each), no install button, quantized to an indexed PNG (scripts/lib/png.mjs) to stay inside their size budget (§15).
// Rerun it when the look of the learn screen changed noticeably.
//
// --social writes src/screenshots/social.png (1200×630, og:image of index.html, D81): logo, app name
// and tagline on the default design tokens; no screenshot, so it ages with the brand, not with the UI.
// Rerun it when the logo, the name, the tagline or the default tokens change.
//
// Usage:   npm run shot -- ['#/route'] [--width 390] [--height 844] [--scale 1] [--theme both|light|dark]
//                         [--lang en] [--root src] [--port 8767] [--ua '<user agent>'] [--click '<selector>' …]
//                         [--voices]   (stand-in device voices: headless Chrome has none, so "Listen" shows)
//          npm run shot -- --manifest
//          npm run shot -- --social
// Example: npm run shot -- '#/settings' --width 390 --lang de
//          npm run shot -- '#/more' --ua 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) … Safari/604.1'
//            --click '.install-button'   (another browser's UI; a click opens a dialog or view, the shot waits until it settled)
// Env:     CHROME=/path/to/browser if none is found automatically. Emojis need a colour emoji font;
//          on WSL without one, launchChrome (lib/cdp.mjs) adds the Windows one by itself.
// Used by: skills frontend, new-pack (design packs light + dark); manifest screenshots; og:image
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { findBrowser } from "../lib/browser.mjs";
import { cdp, jsLiteral, launchChrome, sleep, startDevServer, until } from "../lib/cdp.mjs";
import { fail, helpFrom, repoRoot } from "../lib/cli.mjs";
import { decodePng, encodePng, quantize } from "../lib/png.mjs";

// From an empty device to a flash card with its answer shown: course, level, start, reveal
const LEARN_CLICKS = [
  ".course-row",
  "#choose-level ~ ul .course-row",
  "#learn-now ~ .flash-actions .button",
  ".flash-flip",
];
const MANIFEST_SHOTS = [
  {
    file: "learn-narrow.png",
    route: "#/learn",
    width: 390,
    height: 844,
    scale: 2,
    mobile: true,
    click: LEARN_CLICKS,
  },
  {
    file: "learn-wide.png",
    route: "#/learn",
    width: 1280,
    height: 800,
    scale: 1,
    mobile: false,
    click: LEARN_CLICKS,
  },
];
// The link-preview image. Its text is og:title and a short og:description of index.html; the colours come
// from the default tokens.css, served by the dev server, so the image needs no colours of its own.
const SOCIAL = { file: "social.png", width: 1200, height: 630 };
const socialPage = (
  origin,
) => `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><link rel="icon" href="data:,">
<link rel="stylesheet" href="${origin}styles/tokens.css"><style>
  html, body { margin: 0; block-size: 100%; }
  body { display: flex; align-items: center; gap: 72px; padding-inline: 96px; box-sizing: border-box;
    background: var(--bg); color: var(--ink); font-family: var(--font-system);
    border-block-end: 16px solid var(--accent); }
  img { inline-size: 300px; block-size: 300px; flex: none; }
  h1 { margin: 0 0 28px; font-size: 76px; line-height: 1.05; letter-spacing: -0.02em; }
  p { margin: 0; font-size: 34px; line-height: 1.35; color: var(--muted); }
  .url { margin-block-start: 36px; font-size: 28px; font-weight: 600; color: var(--accent); }
</style></head><body><img src="${origin}icons/logo.svg" alt="">
<div><h1>Free Language Learning App</h1>
<p>Learn languages for free.<br>Offline · no account · no ads · open source.</p>
<p class="url">free-language-learning-app.github.io</p></div></body></html>`;
// 128, not 256: the swipe card's edge buttons pushed the 256-colour shots over the §15 budget.
const COLOURS = 128;
const GAP = 16;

helpFrom(import.meta.url);
const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    width: { type: "string", default: "390" },
    height: { type: "string", default: "844" },
    scale: { type: "string", default: "1" },
    theme: { type: "string", default: "both" },
    lang: { type: "string", default: "en" },
    root: { type: "string", default: "src" },
    port: { type: "string", default: "8767" },
    manifest: { type: "boolean", default: false },
    social: { type: "boolean", default: false },
    ua: { type: "string" },
    click: { type: "string", multiple: true },
    voices: { type: "boolean", default: false },
  },
});
const route = positionals[0] ?? "#/learn";
if (!/^#\/[\w/-]*$/.test(route)) fail(`route must look like '#/learn', got ${route}`);
const themes = values.theme === "both" ? ["light", "dark"] : [values.theme];
if (!themes.every((t) => t === "light" || t === "dark")) fail("--theme must be both, light or dark");
if (!/^[a-z]{2,3}(-[A-Za-z0-9]+)*$/.test(values.lang)) fail(`--lang: not a language tag: ${values.lang}`);
const view = {
  width: Number(values.width),
  height: Number(values.height),
  scale: Number(values.scale),
  mobile: Number(values.width) < 600,
};
if (!(view.width >= 200 && view.width <= 3840 && view.height >= 200 && view.height <= 3840))
  fail("--width/--height must be 200–3840");
if (!(view.scale >= 1 && view.scale <= 3)) fail("--scale must be 1–3");
const browser = findBrowser();
if (!browser) fail("no Chrome/Chromium/Edge found – set CHROME=/path/to/browser");

const port = Number(values.port);
const origin = `http://127.0.0.1:${port}/`;

// One screenshot → decoded { width, height, rgba }
async function capture(page, { route, width, height, scale, mobile, theme, ua, click }) {
  const { send, evaluate } = page;
  if (ua) await send("Emulation.setUserAgentOverride", { userAgent: ua });
  await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: scale, mobile });
  // A narrow shot is a phone: touch, so (pointer: coarse) styles show as they do there
  await send("Emulation.setTouchEmulationEnabled", { enabled: mobile, maxTouchPoints: mobile ? 5 : 1 });
  await send("Emulation.setEmulatedMedia", {
    features: [
      { name: "prefers-color-scheme", value: theme },
      { name: "prefers-reduced-motion", value: "reduce" },
    ],
  });
  await send("Page.navigate", { url: "about:blank" });
  await send("Page.navigate", { url: `${origin}${route}` });
  const rendered = () =>
    until(() =>
      evaluate(`(async () => { await document.fonts.ready;
        return document.querySelector("main h1, main h2") && !document.querySelector("[aria-busy='true']"); })()`),
    );
  const ready = await rendered();
  if (!ready) throw new Error(`${route}: page did not render (no heading in <main>)`);
  // --click may repeat: the clicks run in order, each after the page settled from the one before
  for (const selector of click ?? []) {
    const found = await until(() =>
      evaluate(`(() => { const n = document.querySelector(${jsLiteral(selector)});
        if (!n || n.hidden) return false; n.click(); return true; })()`),
    );
    if (!found) throw new Error(`--click: no visible element matches ${selector}`);
    // A click may open another view that loads first (aria-busy), e.g. a course overview
    await sleep(50);
    if (!(await rendered())) throw new Error(`--click ${selector}: the page did not settle`);
  }
  await sleep(250);
  const shot = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
  if (!shot.result?.data) throw new Error(`${route}: screenshot failed`);
  return decodePng(Buffer.from(shot.result.data, "base64"));
}

// Images of equal height side by side with a grey gap → one image
function sideBySide(images) {
  const height = Math.max(...images.map((i) => i.height));
  const width = images.reduce((sum, i) => sum + i.width, GAP * (images.length - 1));
  const rgba = new Uint8Array(width * height * 4).fill(0x88);
  let x0 = 0;
  for (const image of images) {
    for (let y = 0; y < image.height; y++)
      rgba.set(image.rgba.subarray(y * image.width * 4, (y + 1) * image.width * 4), (y * width + x0) * 4);
    x0 += image.width + GAP;
  }
  return { width, height, rgba };
}

const debugPort = port + 100;
const chrome = launchChrome(browser, { debugPort, args: ["--hide-scrollbars"] });
let server;
let ok = false;
try {
  server = await startDevServer(values.root, port);
  const page = await cdp(debugPort);
  const lang = values.manifest ? "en" : values.lang;
  await page.send("Page.addScriptToEvaluateOnNewDocument", {
    source: `Object.defineProperty(navigator, "languages", { get: () => [${jsLiteral(lang)}] });
      Object.defineProperty(navigator, "language", { get: () => ${jsLiteral(lang)} });`,
  });
  // An emulated Safari or Firefox has no beforeinstallprompt, and a manifest screenshot shows the
  // installed app: this listener runs first and stops it
  if (values.ua || values.manifest)
    await page.send("Page.addScriptToEvaluateOnNewDocument", {
      source: `addEventListener("beforeinstallprompt", (e) => e.stopImmediatePropagation());`,
    });
  // Headless Chrome on a Mac with touch looks like an iPad to core/install.js and would get the iOS
  // install button; a manifest screenshot shows the installed app, so it runs as one (iOS' flag)
  if (values.manifest)
    await page.send("Page.addScriptToEvaluateOnNewDocument", {
      source: `Object.defineProperty(navigator, "standalone", { get: () => true });`,
    });
  if (values.voices)
    await page.send("Page.addScriptToEvaluateOnNewDocument", {
      source: `if (location.protocol === "http:") {
        const voices = ["de-DE", "en-GB", "es-ES"].map((lang) => ({ name: lang, lang, localService: true }));
        Object.defineProperty(window, "speechSynthesis", { configurable: true, value: {
          getVoices: () => voices, speak() {}, cancel() {}, addEventListener() {}, removeEventListener() {} } });
        window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
      }`,
    });
  if (values.social) {
    const { send, evaluate } = page;
    await send("Emulation.setDeviceMetricsOverride", { ...SOCIAL, deviceScaleFactor: 1, mobile: false });
    await send("Emulation.setEmulatedMedia", {
      features: [{ name: "prefers-color-scheme", value: "light" }],
    });
    // A same-origin page as the base, so the logo and tokens.css load like in the app
    await send("Page.navigate", { url: `${origin}robots.txt` });
    await sleep(200);
    const { result } = await send("Page.getFrameTree");
    await send("Page.setDocumentContent", { frameId: result.frameTree.frame.id, html: socialPage(origin) });
    const loaded = await until(() =>
      evaluate(`(async () => { await document.fonts.ready; const img = document.querySelector("img");
        return img.complete && img.naturalWidth > 0 && getComputedStyle(document.body).backgroundColor !== "rgba(0, 0, 0, 0)"; })()`),
    );
    if (!loaded) throw new Error("social: logo or tokens.css did not load");
    await sleep(100);
    const shot = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
    if (!shot.result?.data) throw new Error("social: screenshot failed");
    const png = encodePng(quantize(decodePng(Buffer.from(shot.result.data, "base64")), COLOURS));
    const dir = join(repoRoot, "src/screenshots");
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, SOCIAL.file), png);
    console.log(
      `✓ src/screenshots/${SOCIAL.file} ${SOCIAL.width}×${SOCIAL.height} ${(png.length / 1024).toFixed(1)} KB`,
    );
  } else if (values.manifest) {
    const dir = join(repoRoot, "src/screenshots");
    mkdirSync(dir, { recursive: true });
    for (const { file, ...shot } of MANIFEST_SHOTS) {
      // Each shot starts on an empty device, or the course chosen for the one before skips the clicks
      await page.send("Storage.clearDataForOrigin", { origin: origin.slice(0, -1), storageTypes: "all" });
      const png = encodePng(quantize(await capture(page, { ...shot, theme: "light" }), COLOURS));
      writeFileSync(join(dir, file), png);
      console.log(
        `✓ src/screenshots/${file} ${shot.width * shot.scale}×${shot.height * shot.scale} ${(png.length / 1024).toFixed(1)} KB`,
      );
    }
  } else {
    const images = [];
    for (const theme of themes)
      images.push(await capture(page, { route, ...view, theme, ua: values.ua, click: values.click }));
    const dir = join(repoRoot, "tmp/shots");
    mkdirSync(dir, { recursive: true });
    const stamp = new Date().toISOString().replace(/\D/g, "").slice(0, 14);
    const name = route.slice(2).replace(/\W+/g, "-") || "root";
    const out = join(dir, `${name}-${values.lang}-${view.width}-${values.theme}-${stamp}.png`);
    const image = images.length === 1 ? images[0] : sideBySide(images);
    writeFileSync(out, encodePng(image));
    console.log(`${out} – ${route} ${view.width}×${view.height} @${view.scale}× ${themes.join(" | ")}`);
  }
  if (page.problems.length) console.log(`⚠ console: ${page.problems.slice(0, 3).join(" · ")}`);
  page.close();
  ok = true;
} catch (error) {
  console.log(`✗ ${error.message}`);
} finally {
  server?.kill();
  await chrome.close();
}
process.exit(ok ? 0 : 1);
