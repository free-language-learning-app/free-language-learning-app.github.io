// Pack PR report (scripts/lib/pack-report.mjs) and the remote-URL check of validate-packs (lib/packs.mjs).
import assert from "node:assert/strict";
import { test } from "node:test";
import { stringify } from "yaml";
import { snapshot } from "../../scripts/lib/pack-diff.mjs";
import { overlaps, packChanges, reportMarkdown } from "../../scripts/lib/pack-report.mjs";
import { findRemoteUrls, findTodos } from "../../scripts/lib/packs.mjs";

const language = (id, { version = "1.0.0", locale = "es-ES", categories = ["food"], cards = [] } = {}) => [
  [`languages/${id}/pack.yaml`, stringify({ id, version, locale, levels: ["A1", "A2"], categories })],
  [`languages/${id}/categories/food.yaml`, stringify({ id: "food", cards: cards.map((c) => ({ id: c })) })],
];
const snap = (...packs) => snapshot(new Map(packs.flat()));

test("packChanges lists added, changed and removed packs, not unchanged ones", () => {
  const base = snap(language("es", { cards: ["a"] }), language("de", { locale: "de-DE" }));
  const head = snap(
    language("es", { version: "1.1.0", cards: ["a", "b"] }),
    language("fr", { locale: "fr-FR" }),
  );
  assert.deepEqual(packChanges(base, head), [
    { key: "language de", status: "removed", from: "1.0.0", to: null },
    { key: "language es", status: "changed", from: "1.0.0", to: "1.1.0" },
    { key: "language fr", status: "added", from: null, to: "1.0.0" },
  ]);
  assert.deepEqual(packChanges(base, base), []);
});

test("overlaps: a new pack with the same language gets shares, other languages none", () => {
  const base = snap(
    language("es", { cards: ["a", "b", "c", "d"], categories: ["food", "work"] }),
    language("de", { locale: "de-DE", cards: ["a"] }),
  );
  const head = snap(
    language("es", { cards: ["a", "b", "c", "d"], categories: ["food", "work"] }),
    language("de", { locale: "de-DE", cards: ["a"] }),
    language("es-mx", { locale: "es-MX", cards: ["a", "b", "x", "y"], categories: ["food", "travel"] }),
  );
  const hints = overlaps(packChanges(base, head), base, head);
  assert.deepEqual(hints, [
    {
      key: "language es-mx",
      other: "language es",
      sameLocale: false,
      words: 50,
      categories: 50,
      levels: 100,
    },
  ]);
  // A changed (not new) pack never gets a hint
  assert.deepEqual(overlaps([{ key: "language es", status: "changed" }], base, head), []);
});

test("reportMarkdown shows the table, hints, errors and stays advisory about overlap", () => {
  const md = reportMarkdown({
    base: "origin/main",
    changes: [{ key: "language es", status: "changed", from: "1.0.0", to: "1.1.0" }],
    rows: new Map([["language es", { gzip: 2048, assets: 0, coverage: { de: 90 } }]]),
    hints: [
      { key: "language x", other: "language es", sameLocale: true, words: 80, categories: 50, levels: 100 },
    ],
    validation: { ok: false, errors: ["✗ packs/x: bad | pipe"], warnings: ["⚠ careful"] },
  });
  assert.match(md, /❌ 1 error\(s\)/);
  assert.match(md, /\| language es \| changed \| 1\.0\.0 → 1\.1\.0 \| 2\.0 KB \| de 90 % \|/);
  assert.match(md, /Overlap hint \(advisory\)/);
  assert.match(md, /80 % of its words/);
  assert.match(md, /- ❌ packs\/x: bad \| pipe/);
  assert.match(md, /- ⚠️ careful/);
  const clean = reportMarkdown({
    base: "b",
    changes: [],
    validation: { ok: true, errors: [], warnings: [] },
  });
  assert.match(clean, /✅ All packs valid\./);
  assert.match(clean, /No pack changed against `b`/);
});

test("findRemoteUrls flags URLs in data but not in top-level sources", () => {
  assert.deepEqual(
    findRemoteUrls({
      sources: [{ title: "x", url: "https://example.org", license: "CC0-1.0" }],
      name: { en: "Spanish" },
      tokens: { light: { bg: "#fff" } },
    }),
    [],
  );
  assert.deepEqual(findRemoteUrls({ cards: [{ term: "la casa", tr: { de: "das Haus" } }] }), []);
  // Ordinary text with dots and slashes is fine
  assert.deepEqual(findRemoteUrls({ text: "km/h, z.B., 1/2, und/oder" }), []);
  const found = findRemoteUrls({
    cards: [{ example: { text: "see https://evil.test" } }, { term: "www.example.com" }],
    tokens: { bg: "url(//cdn.test/x.png)" },
    nested: { sources: [{ url: "http://x.test" }] },
  });
  assert.equal(found.length, 4);
  assert.match(found[0], /^cards\[0\]\.example\.text: remote URL/);
  assert.match(found[3], /^nested\.sources\[0\]\.url:/);
});

test("findTodos flags new-pack markers in values, not words that contain them", () => {
  assert.deepEqual(findTodos({ cards: [{ term: "TODO hello", tr: { en: "ok" } }], name: "TODO x" }), [
    "cards[0].term: TODO left from new-pack: TODO hello",
    "name: TODO left from new-pack: TODO x",
  ]);
  assert.deepEqual(findTodos({ cards: [{ term: "todos", tr: { de: "TODOS, alle" } }] }), []);
});
