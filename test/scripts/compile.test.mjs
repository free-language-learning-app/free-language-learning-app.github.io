// Tests for scripts/lib/compile.mjs and scripts/build/compile-packs.mjs (ARCHITECTURE §5.6).
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { compileAll } from "../../scripts/build/compile-packs.mjs";
import { sha256 } from "../../scripts/lib/build.mjs";
import { canonicalJson, compilePack, compileRegistry, uiCoverage } from "../../scripts/lib/compile.mjs";

const ui = (id, strings) => ({
  schema: 1,
  id,
  kind: "ui",
  version: "1.0.0",
  minApp: "0.1.0",
  name: { en: id },
  direction: "ltr",
  strings,
  license: "CC-BY-SA-4.0",
  authors: ["a"],
});

test("canonicalJson sorts object keys, keeps array order", () => {
  assert.equal(canonicalJson({ b: 1, a: { d: [3, 1], c: null } }), '{"a":{"c":null,"d":[3,1]},"b":1}');
});

test("uiCoverage rounds down", () => {
  assert.equal(uiCoverage({ a: 1, b: 1 }, { a: 1, b: 1, c: 1 }), 66);
  assert.equal(uiCoverage({}, {}), 100);
});

test("compilePack hashes the canonical bytes into the url", () => {
  const pack = ui("de", { "x.a": "A" });
  const c = compilePack(pack, { reference: { "x.a": "A", "x.b": "B" } });
  assert.equal(c.entry.sha256, sha256(c.data));
  assert.equal(c.path, `packs/ui/de-${c.entry.sha256.slice(0, 8)}.json`);
  assert.equal(c.entry.url, c.path.slice("packs/".length));
  assert.equal(c.entry.bytes, c.data.length);
  assert.deepEqual(c.entry.coverage, { de: 50 });
  // same content, other key order → same bytes
  const reordered = Object.fromEntries(Object.entries(pack).reverse());
  assert.equal(compilePack(reordered).entry.sha256, compilePack(pack).entry.sha256);
  assert.throws(() => compilePack({ kind: "nope" }), /unknown pack kind/);
});

test("compileRegistry sorts by kind, then id", () => {
  const rows = [
    compilePack(ui("en", {})),
    compilePack({ ...ui("default", {}), kind: "design" }),
    compilePack(ui("de", {})),
  ];
  const { registry, path } = compileRegistry("0.1.0", rows);
  assert.equal(path, "packs/index.json");
  assert.deepEqual(
    registry.packs.map((p) => `${p.kind}/${p.id}`),
    ["design/default", "ui/de", "ui/en"],
  );
});

test("compileAll reads a pack tree and writes a valid registry", () => {
  const root = mkdtempSync(join(tmpdir(), "flla-compile-"));
  try {
    mkdirSync(join(root, "ui"));
    writeFileSync(
      join(root, "ui", "en.yaml"),
      "schema: 1\nid: en\nkind: ui\nversion: 1.0.0\nminApp: 0.1.0\nname: { en: English }\ndirection: ltr\nstrings: { a.b: x }\nlicense: CC-BY-SA-4.0\nauthors: [a]\n",
    );
    const { files, registry } = compileAll({ root, version: "0.1.0" });
    assert.equal(registry.app.version, "0.1.0");
    assert.equal(registry.packs.length, 1);
    assert.ok(files.has("packs/index.json"));
    assert.ok(files.has(`packs/${registry.packs[0].url}`));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
