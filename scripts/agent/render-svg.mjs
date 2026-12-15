#!/usr/bin/env node
// render-svg – renders an SVG (logo, mascot, icon) into ONE small PNG for a visual check:
// several sizes side by side, on a light and a dark background (favicon legibility, dark mode).
// Uses headless Chrome/Chromium/Edge with a throwaway profile. Every call writes a NEW file
// under tmp/renders/ (git-ignored), because image readers cache by path.
//
// Usage:   node scripts/agent/render-svg.mjs <file.svg> [--sizes 160,48] [--bg "#ffffff,#0d1117"]
// Example: node scripts/agent/render-svg.mjs src/icons/logo.svg
// Env:     CHROME=/path/to/browser if none is found automatically
// Used by: skills new-pack (design packs), frontend (icons)
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, statSync, writeFileSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { fail, helpFrom, repoRoot } from "../lib/cli.mjs";

helpFrom(import.meta.url);
const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    sizes: { type: "string", default: "160,48" },
    bg: { type: "string", default: "#ffffff,#0d1117" },
  },
});
const svg = positionals[0] && resolve(positionals[0]);
if (!svg || !existsSync(svg))
  fail("SVG file missing – example: node scripts/agent/render-svg.mjs src/icons/logo.svg");

const browser = [
  process.env.CHROME,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
  "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
  "/usr/bin/microsoft-edge",
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
].find((path) => path && existsSync(path));
if (!browser) fail("no Chrome/Chromium/Edge found – set CHROME=/path/to/browser");

const sizes = values.sizes
  .split(",")
  .map(Number)
  .filter((n) => n > 0 && n <= 1024);
const backgrounds = values.bg.split(",").filter((c) => /^#[0-9a-f]{3,8}$/i.test(c));
const gap = 16;
const width = sizes.reduce((sum, s) => sum + s + gap, gap);
const height = backgrounds.length * (Math.max(...sizes) + gap) + gap;
const src = pathToFileURL(svg).href;
const rows = backgrounds
  .map(
    (bg) =>
      `<div style="background:${bg};display:flex;gap:${gap}px;padding:${gap / 2}px ${gap}px;align-items:center">${sizes.map((s) => `<img src="${src}" width="${s}" height="${s}">`).join("")}</div>`,
  )
  .join("");

const dir = join(repoRoot, "tmp/renders");
mkdirSync(dir, { recursive: true });
const stamp = new Date().toISOString().replace(/\D/g, "").slice(0, 14);
const page = join(dir, `page-${stamp}.html`);
const out = join(dir, `${basename(svg, ".svg")}-${stamp}.png`);
writeFileSync(
  page,
  `<!doctype html><body style="margin:0;padding-top:${gap / 2}px;background:#888">${rows}</body>`,
);
execFileSync(
  browser,
  [
    "--headless=new",
    "--disable-gpu",
    "--hide-scrollbars",
    "--no-first-run",
    "--no-default-browser-check",
    `--user-data-dir=${join(dir, ".profile")}`,
    `--window-size=${width},${height}`,
    `--screenshot=${out}`,
    pathToFileURL(page).href,
  ],
  { stdio: "ignore", timeout: 30000 },
);
console.log(
  `${out} (${statSync(out).size} bytes) – sizes ${sizes.join("/")} px on ${backgrounds.join(" / ")}`,
);
