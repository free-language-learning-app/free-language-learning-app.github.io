// Tests for the shared script libraries in scripts/lib/.
import assert from "node:assert/strict";
import { test } from "node:test";
import { headerOf } from "../../scripts/lib/cli.mjs";
import { outline, section } from "../../scripts/lib/md.mjs";
import { contentType, devHeaders, resolvePath } from "../../scripts/lib/serve.mjs";
import { indexRow, latestSessionId, localDay, nextSessionId, slugify } from "../../scripts/lib/sessions.mjs";
import { checkSvg } from "../../scripts/lib/svg.mjs";

test("headerOf returns the leading comment block without the shebang", () => {
  assert.equal(headerOf("#!/usr/bin/env node\n// a\n//\n// b\nimport x;"), "a\n\nb");
});

const doc = "# T\n## 1. One\ntext\n```md\n## not a heading\n```\n### 1.1 Sub\nmore\n## 2. Two\nend";

test("outline skips headings inside code fences", () => {
  assert.deepEqual(outline(doc).map((h) => `${h.line}:${h.level}:${h.text}`), ["1:1:T", "2:2:1. One", "7:3:1.1 Sub", "9:2:2. Two"]);
});

test("section matches the heading start first and stops at the same level", () => {
  const s = section(doc, "1.");
  assert.equal(s.text, "1. One");
  assert.equal(s.endLine, 8);
  assert.equal(section(doc, "sub").body, "### 1.1 Sub\nmore");
  assert.equal(section(doc, "2.").endLine, 10);
  assert.equal(section(doc, "missing"), null);
});

test("slugify makes ASCII kebab-case and spells out umlauts", () => {
  assert.equal(slugify("Pack-Schemas für Sprachen!"), "pack-schemas-fuer-sprachen");
  assert.equal(slugify("  Größe & Café "), "groesse-cafe");
  assert.equal(slugify("???"), "");
});

test("nextSessionId counts per day, latestSessionId sorts", () => {
  const existing = ["INDEX.md", "2026-12-15-01-a", "2026-12-15-02-b", "2026-12-14-07-c"];
  assert.equal(nextSessionId(existing, "2026-12-15", "x"), "2026-12-15-03-x");
  assert.equal(nextSessionId(existing, "2026-12-16", "x"), "2026-12-16-01-x");
  assert.equal(latestSessionId(existing), "2026-12-15-02-b");
  assert.equal(latestSessionId(["INDEX.md"]), null);
  assert.match(localDay(new Date(2026, 0, 5)), /^2026-01-05$/);
});

test("indexRow builds a table row and neutralizes pipes", () => {
  assert.equal(
    indexRow({ id: "2026-12-15-01-fundament", topic: "A | B", result: "ok", status: "done" }),
    "| 2026-12-15 | [01-fundament](2026-12-15-01-fundament/ERGEBNIS.md) | A / B | ok | ✅ |",
  );
});

test("checkSvg accepts plain drawings and local filter references", () => {
  const ok = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><filter id="s"><feDropShadow dx="1" dy="1" stdDeviation="0"/></filter><g filter="url(#s)"><path d="M0 0h5v5z" fill="#fff"/></g></svg>';
  assert.deepEqual(checkSvg(ok).problems, []);
});

test("checkSvg rejects scripts, handlers, styles, external refs and oversize files", () => {
  const evil = '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script><rect onload="x()" style="fill:red" fill="url(https://x.test/a)"/><image href="data:image/png;base64,AA"/></svg>';
  const { problems } = checkSvg(evil, { maxBytes: 50 });
  for (const expected of ["too big", "<script>", "onload", "style", "external reference", "<image>"]) {
    assert.ok(problems.some((p) => p.includes(expected)), `expected a problem about ${expected}: ${problems.join("; ")}`);
  }
  assert.ok(checkSvg('<!DOCTYPE svg [<!ENTITY a "b">]><svg/>').problems.some((p) => p.includes("DOCTYPE")));
});

test("resolvePath maps URLs to relative paths and adds index.html for folders", () => {
  assert.equal(resolvePath("/"), "index.html");
  assert.equal(resolvePath("/ui/app.js?v=1#x"), "ui/app.js");
  assert.equal(resolvePath("/core/"), "core/index.html");
  assert.equal(resolvePath("/icons/logo%20v2.svg"), "icons/logo v2.svg");
  assert.equal(resolvePath("//evil.example/x.js"), "evil.example/x.js");
});

test("resolvePath refuses traversal, dotfiles, backslashes, NUL and bad escapes", () => {
  for (const url of ["/../etc/passwd", "/a/%2e%2e/%2e%2e/x", "/..%2fsecret", "/.env", "/a/.git/config",
    "/a%5c..%5cb", "/a%00.js", "/%E0%A4%A", "relative.js", "http://x/a.js"]) {
    assert.equal(resolvePath(url), null, url);
  }
});

test("contentType knows the app's file types and falls back to octet-stream", () => {
  assert.equal(contentType("src/index.html"), "text/html; charset=utf-8");
  assert.equal(contentType("sw.JS"), "text/javascript; charset=utf-8");
  assert.equal(contentType("manifest.webmanifest"), "application/manifest+json; charset=utf-8");
  assert.equal(contentType("Makefile"), "application/octet-stream");
  assert.equal(devHeaders("image/png")["Cache-Control"], "no-store");
});
