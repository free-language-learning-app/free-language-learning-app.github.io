#!/usr/bin/env node
// icons – the PNG icons of the manifest (ARCHITECTURE §13) from src/icons/logo.svg, within the 20 KB
// budget (§15). Run by hand after the logo changes; the PNGs are committed, so build and CI need no
// browser. Steps per icon: render at 4× in headless Chrome, box-downsample (cancels gradient dithering),
// quantize to 128 colours, encode as an indexed PNG (scripts/lib/png.mjs).
// "Full" icons (maskable, apple-touch) drop the logo's rounded corners: the platform masks them and
// iOS would fill transparent corners with black. The logo keeps its content inside the maskable safe
// zone (circle of 40 % radius), so no scaling is needed.
// Writes src/icons/.logo.sha256 (not shipped: dotfile), which test/scripts/manifest.test.mjs compares
// with logo.svg so a changed logo without new PNGs fails the tests.
//
// Usage:   npm run icons [-- --colours 128]
// Example: npm run icons
// Env:     CHROME=/path/to/browser if none is found automatically
// Used by: skill frontend (logo changes); manifest.webmanifest, index.html
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { findBrowser } from "../lib/browser.mjs";
import { sha256 } from "../lib/build.mjs";
import { fail, helpFrom, repoRoot } from "../lib/cli.mjs";
import { decodePng, downsample, encodePng, quantize } from "../lib/png.mjs";

const ICONS = [
  { file: "icon-192.png", size: 192, full: false },
  { file: "icon-maskable-512.png", size: 512, full: true },
  { file: "apple-touch-icon.png", size: 180, full: true },
];
const SCALE = 4;

helpFrom(import.meta.url);
const { values } = parseArgs({ options: { colours: { type: "string", default: "128" } } });
const colours = Number(values.colours);
if (!(colours >= 2 && colours <= 256)) fail("--colours must be 2–256");
const browser = findBrowser();
if (!browser) fail("no Chrome/Chromium/Edge found – set CHROME=/path/to/browser");

const iconDir = join(repoRoot, "src/icons");
const logo = readFileSync(join(iconDir, "logo.svg"), "utf8");
const rounded = /<rect width="512" height="512" rx="\d+"/;
if (!rounded.test(logo))
  fail('logo.svg: expected a first <rect width="512" height="512" rx="…"> as background');
const variants = { any: logo, full: logo.replace(rounded, '<rect width="512" height="512"') };

const work = join(repoRoot, "tmp/icons");
rmSync(work, { recursive: true, force: true });
mkdirSync(work, { recursive: true });

let total = 0;
for (const { file, size, full } of ICONS) {
  const px = size * SCALE;
  const svg = join(work, `${file}.svg`);
  const page = join(work, `${file}.html`);
  const shot = join(work, file);
  writeFileSync(svg, full ? variants.full : variants.any);
  writeFileSync(
    page,
    `<!doctype html><style>*{margin:0}img{display:block}</style><img src="${pathToFileURL(svg).href}" width="${px}" height="${px}">`,
  );
  execFileSync(
    browser,
    [
      "--headless=new",
      "--disable-gpu",
      "--hide-scrollbars",
      "--no-first-run",
      "--no-default-browser-check",
      "--force-device-scale-factor=1",
      "--default-background-color=00000000",
      `--user-data-dir=${join(work, ".profile")}`,
      `--window-size=${px},${px}`,
      `--screenshot=${shot}`,
      pathToFileURL(page).href,
    ],
    { stdio: "ignore", timeout: 60000 },
  );
  const image = decodePng(readFileSync(shot));
  if (image.width !== px || image.height !== px)
    fail(`${file}: Chrome rendered ${image.width}×${image.height}`);
  const png = encodePng(quantize(downsample(image, SCALE), colours));
  writeFileSync(join(iconDir, file), png);
  total += png.length;
  console.log(`✓ src/icons/${file} ${size}×${size} ${(png.length / 1024).toFixed(1)} KB`);
}
writeFileSync(join(iconDir, ".logo.sha256"), `${sha256(Buffer.from(logo))}\n`);
console.log(
  `PNG icons together: ${(total / 1024).toFixed(1)} KB (budget 20 KB) · tmp/icons/ has the raw renders`,
);
