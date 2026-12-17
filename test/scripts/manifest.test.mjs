// The web app manifest and its icons (ARCHITECTURE §13): fields that must never change, every icon
// exists with the size it claims, and the PNGs were made from the current logo (npm run icons).
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { sha256 } from "../../scripts/lib/build.mjs";
import { pngInfo } from "../../scripts/lib/png.mjs";

const src = join(import.meta.dirname, "../../src");
const manifest = JSON.parse(readFileSync(join(src, "manifest.webmanifest"), "utf8"));
const html = readFileSync(join(src, "index.html"), "utf8");

test("manifest keeps its id and scope", () => {
  assert.equal(manifest.id, "/"); // a new id would make installed apps a different app
  assert.equal(manifest.name, "Free Language Learning App");
  assert.ok(manifest.short_name.length <= 12);
  assert.equal(manifest.start_url, "./");
  assert.equal(manifest.scope, "./");
  assert.equal(manifest.display, "standalone");
});

test("manifest names itself as related app, so Chromium can report the install (§13)", () => {
  // getInstalledRelatedApps() finds an installed PWA only through its own manifest URL
  assert.deepEqual(manifest.related_applications, [{ platform: "webapp", url: "manifest.webmanifest" }]);
  assert.notEqual(manifest.prefer_related_applications, true); // true would suppress the install prompt
});

test("every manifest icon exists with the size it claims", () => {
  const icons = [...manifest.icons, ...manifest.shortcuts.flatMap((s) => s.icons ?? [])];
  for (const icon of icons) {
    const file = join(src, icon.src);
    assert.ok(existsSync(file), icon.src);
    if (icon.type === "image/svg+xml") continue;
    const { width, height } = pngInfo(readFileSync(file));
    assert.equal(`${width}x${height}`, icon.sizes, icon.src);
  }
  const has = (purpose, sizes) => manifest.icons.some((i) => i.purpose === purpose && i.sizes === sizes);
  assert.ok(has("any", "192x192") && has("maskable", "512x512"));
});

test("manifest screenshots exist with their size, one narrow and one wide (Chrome's rules)", () => {
  const forms = new Set();
  for (const shot of manifest.screenshots) {
    const { width, height } = pngInfo(readFileSync(join(src, shot.src)));
    assert.equal(`${width}x${height}`, shot.sizes, shot.src);
    assert.ok(Math.min(width, height) >= 320 && Math.max(width, height) <= 3840, shot.src);
    assert.ok(Math.max(width, height) / Math.min(width, height) <= 2.3, `${shot.src}: aspect ratio`);
    assert.equal(shot.form_factor === "wide", width > height, `${shot.src}: form_factor`);
    assert.ok(shot.label, `${shot.src}: label`);
    forms.add(shot.form_factor);
  }
  assert.deepEqual([...forms].sort(), ["narrow", "wide"]);
});

test("index.html links the manifest and a 180 px apple-touch-icon", () => {
  assert.match(html, /<link rel="manifest" href="manifest.webmanifest" \/>/);
  const apple = html.match(/<link rel="apple-touch-icon" href="([^"]+)"/)?.[1];
  const { width } = pngInfo(readFileSync(join(src, apple)));
  assert.equal(width, 180);
});

test("PNG icons were made from the current logo.svg (else: npm run icons)", () => {
  const logo = readFileSync(join(src, "icons/logo.svg"));
  assert.equal(readFileSync(join(src, "icons/.logo.sha256"), "utf8").trim(), sha256(logo));
});
