// Tests for scripts/lib/build.mjs and scripts/lib/size.mjs (build pipeline, ARCHITECTURE §5.6, §15).
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  contentVersion,
  isPrecached,
  precacheList,
  stampConfig,
  stampServiceWorker,
  stripComments,
} from "../../scripts/lib/build.mjs";
import { checkBudgets } from "../../scripts/lib/size.mjs";

const files = [
  { path: "sw.js", sha256: "c" },
  { path: "index.html", sha256: "a" },
  { path: "packs/ui/en-0123abcd.json", sha256: "d" },
  { path: "app.js", sha256: "b" },
  { path: "sbom.cdx.json", sha256: "e" },
];

test("precacheList keeps shell files only, sorted by path", () => {
  assert.deepEqual(precacheList(files), [
    { url: "app.js", sha256: "b" },
    { url: "index.html", sha256: "a" },
  ]);
  assert.equal(isPrecached("icons/logo.svg"), true);
  assert.equal(isPrecached("screenshots/learn-wide.png"), false);
  assert.equal(isPrecached("screenshots/social.png"), false);
  assert.equal(isPrecached("robots.txt"), false);
  assert.equal(isPrecached("sitemap.xml"), false);
});

test("contentVersion ignores order and changes with any content", () => {
  const v = contentVersion(files);
  assert.match(v, /^[0-9a-f]{16}$/);
  assert.equal(contentVersion([...files].reverse()), v);
  assert.notEqual(contentVersion([...files.slice(1), { path: "sw.js", sha256: "x" }]), v);
});

const sw =
  'self.x = 1;\n  const VERSION = "dev"; // @build:version\nconst PRECACHE = []; // @build:precache\n';

test("stampServiceWorker replaces both marked lines and keeps indentation", () => {
  const out = stampServiceWorker(sw, { version: "abc", precache: [{ url: "a.js", sha256: "1" }] });
  assert.equal(
    out,
    'self.x = 1;\n  const VERSION = "abc"; // @build:version\nconst PRECACHE = [{"url":"a.js","sha256":"1"}]; // @build:precache\n',
  );
});

test("stampServiceWorker fails on a missing or doubled marker", () => {
  assert.throws(
    () => stampServiceWorker("const VERSION = 1;", { version: "a", precache: [] }),
    /@build:version/,
  );
  assert.throws(() => stampServiceWorker(sw + sw, { version: "a", precache: [] }), /found 2/);
});

const f = (path, bytes, gzip = bytes) => ({ path, bytes, gzip });

test("checkBudgets sums shell files and skips budgets without files", () => {
  const results = checkBudgets([
    f("index.html", 100, 40),
    f("app.js", 1000, 110000),
    f("css/app.css", 10, 50000),
    f("icons/logo.svg", 900),
  ]);
  assert.deepEqual(
    results.map((r) => r.name),
    ["icons/logo.svg", "app shell (HTML+CSS+JS, gzip)"],
  );
  assert.equal(results[1].worst.size, 160040);
  assert.equal(results[1].over.length, 1);
  assert.equal(results[0].over.length, 0);
});

test("checkBudgets groups pack files and assets by pack id, fonts apart", () => {
  const results = checkBudgets([
    f("packs/designs/sunny-0123abcd.json", 4000),
    f("packs/designs/sunny/mascot-89abcdef.svg", 18000),
    f("packs/designs/sunny/font-89abcdef.woff2", 70000),
    f("packs/languages/es-0123abcd.json", 1, 260 * 1024),
    f("packs/languages/es/a2-0123abcd.json", 1, 250 * 1024),
    f("packs/languages/es/b1-0123abcd.json", 1, 250 * 1024),
    f("packs/languages/es/c1-0123abcd.json", 1, 250 * 1024),
  ]);
  const by = Object.fromEntries(results.map((r) => [r.name, r]));
  assert.deepEqual(by["design pack without font"].over, [{ label: "sunny", size: 22000 }]);
  assert.equal(by["font per design"].over.length, 0);
  assert.deepEqual(
    by["language pack, one file (gzip)"].over.map((o) => o.label),
    ["packs/languages/es-0123abcd.json"],
  );
  assert.equal(by["language pack, all files (gzip)"].over[0].label, "es");
});

test("stampConfig adds the app version and keeps the other keys", () => {
  const out = JSON.parse(stampConfig('{ "repository": "https://example.org" }', "1.2.3"));
  assert.deepEqual(out, { repository: "https://example.org", version: "1.2.3" });
  assert.equal(JSON.parse(stampConfig('{ "version": "0.0.1" }', "2.0.0")).version, "2.0.0");
});

test("stampConfig refuses anything but a JSON object", () => {
  assert.throws(() => stampConfig("[]", "1.0.0"), /JSON object/);
  assert.throws(() => stampConfig("null", "1.0.0"), /JSON object/);
  assert.throws(() => stampConfig("{", "1.0.0"));
});

test("stripComments blanks whole-line JS comments and keeps line numbers", () => {
  const src = '// why\nconst a = 1; // trailing stays\n  // indented\nconst u = "https://x";\n';
  const out = stripComments(src, "a.js");
  assert.equal(out, '\nconst a = 1; // trailing stays\n\nconst u = "https://x";\n');
  assert.equal(out.split("\n").length, src.split("\n").length);
});

test("stripComments leaves comment-like lines inside multi-line templates alone", () => {
  const src = "const t = `a\n// not a comment\n${x}`;\n// gone\n";
  assert.equal(stripComments(src, "a.mjs"), "const t = `a\n// not a comment\n${x}`;\n\n");
});

test("stripComments fails instead of guessing", () => {
  assert.throws(() => stripComments("const r = /`/;\n", "a.js"), /unbalanced template/);
  assert.throws(() => stripComments("const r = /'/;\n", "a.js"), /unclosed string/);
  assert.throws(() => stripComments('a { content: "/*"; }', "a.css"), /CSS string/);
});

test("stripComments blanks CSS comments, keeps lines, ignores other files", () => {
  assert.equal(stripComments("/* a\nb */\nx { y: 1; } /* c */\n", "a.css"), "\n\nx { y: 1; } \n");
  assert.equal(stripComments("<!-- // x -->\n// y", "index.html"), "<!-- // x -->\n// y");
});
