// Tests for the shared script libraries in scripts/lib/.
import assert from "node:assert/strict";
import { test } from "node:test";
import { BROWSER_PATHS, findBrowser } from "../../scripts/lib/browser.mjs";
import { headerOf } from "../../scripts/lib/cli.mjs";
import { outline, section } from "../../scripts/lib/md.mjs";
import { buildSbom, integrityToHashes, licensesOf, npmComponents, npmPurl } from "../../scripts/lib/sbom.mjs";
import { bump, bumpKind } from "../../scripts/lib/semver.mjs";
import { contentType, devHeaders, resolvePath } from "../../scripts/lib/serve.mjs";
import { indexRow, latestSessionId, localDay, nextSessionId, slugify } from "../../scripts/lib/sessions.mjs";
import { checkSvg } from "../../scripts/lib/svg.mjs";

test("headerOf returns the leading comment block without the shebang", () => {
  assert.equal(headerOf("#!/usr/bin/env node\n// a\n//\n// b\nimport x;"), "a\n\nb");
});

const doc = "# T\n## 1. One\ntext\n```md\n## not a heading\n```\n### 1.1 Sub\nmore\n## 2. Two\nend";

test("outline skips headings inside code fences", () => {
  assert.deepEqual(
    outline(doc).map((h) => `${h.line}:${h.level}:${h.text}`),
    ["1:1:T", "2:2:1. One", "7:3:1.1 Sub", "9:2:2. Two"],
  );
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
  const ok =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><filter id="s"><feDropShadow dx="1" dy="1" stdDeviation="0"/></filter><g filter="url(#s)"><path d="M0 0h5v5z" fill="#fff"/></g></svg>';
  assert.deepEqual(checkSvg(ok).problems, []);
});

test("checkSvg rejects scripts, handlers, styles, external refs and oversize files", () => {
  const evil =
    '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script><rect onload="x()" style="fill:red" fill="url(https://x.test/a)"/><image href="data:image/png;base64,AA"/></svg>';
  const { problems } = checkSvg(evil, { maxBytes: 50 });
  for (const expected of ["too big", "<script>", "onload", "style", "external reference", "<image>"]) {
    assert.ok(
      problems.some((p) => p.includes(expected)),
      `expected a problem about ${expected}: ${problems.join("; ")}`,
    );
  }
  assert.ok(checkSvg('<!DOCTYPE svg [<!ENTITY a "b">]><svg/>').problems.some((p) => p.includes("DOCTYPE")));
});

test("checkSvg strips nested comments completely", () => {
  // One pass would turn "<!<!---->--" into a fresh "<!--" before the svg start
  assert.deepEqual(checkSvg('<!<!---->-- x --><svg width="1"/>').problems, []);
  assert.ok(checkSvg("<!<!---->--><script/>").problems.some((p) => p.includes("must start with <svg>")));
});

test("resolvePath maps URLs to relative paths and adds index.html for folders", () => {
  assert.equal(resolvePath("/"), "index.html");
  assert.equal(resolvePath("/ui/app.js?v=1#x"), "ui/app.js");
  assert.equal(resolvePath("/core/"), "core/index.html");
  assert.equal(resolvePath("/icons/logo%20v2.svg"), "icons/logo v2.svg");
  assert.equal(resolvePath("//evil.example/x.js"), "evil.example/x.js");
});

test("resolvePath refuses traversal, dotfiles, backslashes, NUL and bad escapes", () => {
  for (const url of [
    "/../etc/passwd",
    "/a/%2e%2e/%2e%2e/x",
    "/..%2fsecret",
    "/.env",
    "/a/.git/config",
    "/a%5c..%5cb",
    "/a%00.js",
    "/%E0%A4%A",
    "relative.js",
    "http://x/a.js",
  ]) {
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

test("integrityToHashes turns SRI base64 into hex and skips unknown algorithms", () => {
  assert.deepEqual(integrityToHashes("sha256-AAEC md5-AAAA sha512-/w=="), [
    { alg: "SHA-256", content: "000102" },
    { alg: "SHA-512", content: "ff" },
  ]);
  assert.deepEqual(integrityToHashes(undefined), []);
});

test("licensesOf keeps SPDX ids, expressions and free text apart", () => {
  assert.deepEqual(licensesOf("MIT"), [{ license: { id: "MIT" } }]);
  assert.deepEqual(licensesOf("(MIT OR Apache-2.0)"), [{ expression: "(MIT OR Apache-2.0)" }]);
  assert.deepEqual(licensesOf("SEE LICENSE IN x.txt"), [{ license: { name: "SEE LICENSE IN x.txt" } }]);
  assert.deepEqual(licensesOf("UNLICENSED"), [{ license: { name: "UNLICENSED" } }]);
  assert.deepEqual(licensesOf(""), []);
});

test("npmComponents dedupes versions, marks dev packages excluded and encodes scopes", () => {
  const lock = {
    packages: {
      "": { name: "app", version: "1.0.0" },
      "node_modules/@biomejs/biome": {
        version: "2.0.0",
        dev: true,
        license: "MIT",
        integrity: "sha512-/w==",
      },
      "node_modules/a": { version: "1.0.0", optional: true },
      "node_modules/b/node_modules/a": { version: "1.0.0" },
      "node_modules/c": { version: "1.0.0", dev: true },
      "node_modules/linked": { link: true, resolved: "packages/linked" },
    },
  };
  const list = npmComponents(lock);
  assert.deepEqual(
    list.map((c) => `${c["bom-ref"]}:${c.scope}`),
    ["npm:@biomejs/biome@2.0.0:excluded", "npm:a@1.0.0:required", "npm:c@1.0.0:excluded"],
  );
  assert.equal(list[0].purl, "pkg:npm/%40biomejs/biome@2.0.0");
  assert.deepEqual(list[0].hashes, [{ alg: "SHA-512", content: "ff" }]);
  assert.equal(npmPurl("x", "1.2.3"), "pkg:npm/x@1.2.3");
});

test("buildSbom nests sorted files under the app and claims a complete inventory", () => {
  const pkg = {
    name: "app",
    version: "0.1.0",
    license: "Apache-2.0",
    homepage: "https://x.example/",
    repository: { url: "git+https://github.com/o/r.git" },
    dependencies: { a: "^1.0.0" },
  };
  const lock = {
    packages: { "node_modules/a": { version: "1.0.0" }, "node_modules/t": { version: "2.0.0", dev: true } },
  };
  const files = [
    { path: "sw.js", sha256: "bb" },
    { path: "index.html", sha256: "aa" },
  ];
  const tool = { name: "sbom.mjs", version: "0.1.0" };
  const bom = buildSbom({ pkg, lock, files, tool });
  assert.equal(bom.specVersion, "1.6");
  assert.equal("serialNumber" in bom || "timestamp" in bom.metadata, false);
  const app = bom.metadata.component;
  assert.deepEqual(
    app.components.map((c) => c.name),
    ["index.html", "sw.js"],
  );
  assert.deepEqual(app.externalReferences, [
    { type: "website", url: "https://x.example/" },
    { type: "vcs", url: "https://github.com/o/r" },
  ]);
  assert.deepEqual(bom.dependencies, [{ ref: "app:app@0.1.0", dependsOn: ["npm:a@1.0.0"] }]);
  assert.deepEqual(bom.compositions[0].assemblies, ["app:app@0.1.0"]);
  assert.equal(
    JSON.stringify(buildSbom({ pkg, lock, files: [...files].reverse(), tool })),
    JSON.stringify(bom),
  );
  assert.equal(
    buildSbom({ pkg, lock, files, tool, timestamp: "2026-12-15T00:00:00Z" }).metadata.timestamp,
    "2026-12-15T00:00:00Z",
  );
});

test("bumpKind maps conventional commits to SemVer steps", () => {
  assert.equal(bumpKind("feat(core): add scheduler", "0.3.1"), "minor");
  assert.equal(bumpKind("fix: typo", "0.3.1"), "patch");
  assert.equal(bumpKind("docs: status", "1.2.3"), "patch");
  assert.equal(bumpKind("feat(packs)!: rename ids", "1.2.3"), "major");
  assert.equal(bumpKind("refactor: x\n\nBREAKING CHANGE: new storage", "1.2.3"), "major");
  // 0.x: breaking stays minor, 1.0.0 is a release decision
  assert.equal(bumpKind("feat!: new storage", "0.3.1"), "minor");
  assert.equal(bumpKind("chore(release): v0.4.0", "0.4.0"), null);
  assert.throws(() => bumpKind("Update stuff", "0.1.0"), /conventional/);
});

test("bump resets lower parts and rejects non-plain versions", () => {
  assert.equal(bump("0.3.1", "patch"), "0.3.2");
  assert.equal(bump("0.3.1", "minor"), "0.4.0");
  assert.equal(bump("1.9.9", "major"), "2.0.0");
  assert.throws(() => bump("1.0.0-beta.1", "patch"), /SemVer/);
});

test("findBrowser prefers CHROME, then the first existing known path, else null", () => {
  const exists = (p) => p === BROWSER_PATHS[2] || p === "/custom/chrome";
  assert.equal(findBrowser({ CHROME: "/custom/chrome" }, exists), "/custom/chrome");
  assert.equal(findBrowser({ CHROME: "/missing" }, exists), BROWSER_PATHS[2]);
  assert.equal(
    findBrowser({}, () => false),
    null,
  );
});
