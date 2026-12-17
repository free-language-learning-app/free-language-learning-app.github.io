// Tests for scripts/lib/compile.mjs and scripts/build/compile-packs.mjs (ARCHITECTURE §5.6).
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { compileAll } from "../../scripts/build/compile-packs.mjs";
import { sha256 } from "../../scripts/lib/build.mjs";
import {
  canonicalJson,
  cardCoverage,
  compilePack,
  compileRegistry,
  splitByTranslation,
  uiCoverage,
} from "../../scripts/lib/compile.mjs";
import { courseFiles, translationFile, withTranslations } from "../../src/core/packs.js";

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

const language = (categories) => ({
  schema: 1,
  id: "es",
  kind: "language",
  version: "1.0.0",
  minApp: "0.1.0",
  name: { en: "Spanish" },
  translations: ["de", "en"],
  design: "es",
  categories,
});
const category = (id, cards) => ({ id, name: { en: id }, cards });

test("cardCoverage counts cards with a translation, rounded down", () => {
  const cats = [
    category("a", [
      { id: "x", tr: { de: "X", en: "X" } },
      { id: "y", tr: { en: "Y" } },
    ]),
    category("b", [{ id: "z", tr: { en: "Z" } }]),
  ];
  assert.deepEqual(cardCoverage(cats, ["de", "en", "fr"]), { de: 33, en: 100, fr: 0 });
  assert.deepEqual(cardCoverage([], ["de"]), { de: 100 });
});

test("compilePack embeds categories in the listed order and reports coverage", () => {
  const cats = [
    category("b", [{ id: "y", tr: { en: "Y" } }]),
    category("a", [{ id: "x", tr: { de: "X", en: "X" } }]),
  ];
  const c = compilePack(language(["a", "b"]), { categories: cats });
  const out = JSON.parse(c.data);
  assert.deepEqual(
    out.categories.map((k) => k.id),
    ["a", "b"],
  );
  assert.deepEqual(c.entry.coverage, { de: 50, en: 100 });
  assert.equal(c.entry.design, "es"); // the app picks the course's design from the registry
  assert.throws(() => compilePack(language(["a", "c"]), { categories: cats }), /category c is missing/);
  // an addon takes its base's learner languages
  const addon = { ...language(["a"]), id: "es-x", kind: "addon", extends: "es", translations: undefined };
  assert.deepEqual(compilePack(addon, { categories: cats, translations: ["de"] }).entry.coverage, {
    de: 100,
  });
});

test("compilePack embeds grammar tables of a language pack in the listed order", () => {
  const tables = [
    { id: "past", kind: "conjugation", persons: ["yo"], verbs: [] },
    { id: "present", kind: "conjugation", persons: ["yo"], verbs: [] },
  ];
  const pack = { ...language(["a"]), grammar: ["present", "past"] };
  const cats = [category("a", [{ id: "x", tr: { en: "X" } }])];
  const out = JSON.parse(compilePack(pack, { categories: cats, grammar: tables }).data);
  assert.deepEqual(
    out.grammar.map((g) => g.id),
    ["present", "past"],
  );
  assert.throws(
    () => compilePack({ ...pack, grammar: ["future"] }, { categories: cats, grammar: tables }),
    /grammar table future is missing/,
  );
  // Split by learner language: the tables stay in the base file
  const split = compilePack(pack, { categories: cats, grammar: tables, splitAbove: 0 });
  assert.equal(JSON.parse(split.data).grammar.length, 2);
});

test("compilePack copies design assets under hashed names", () => {
  const svg = Buffer.from("<svg/>");
  const design = {
    ...ui("es", {}),
    kind: "design",
    strings: undefined,
    mascot: { file: "paco-cactus.svg", name: { en: "Paco" } },
  };
  const c = compilePack(design, { files: { "paco-cactus.svg": svg } });
  const hash = sha256(svg);
  const url = `designs/es/paco-cactus-${hash.slice(0, 8)}.svg`;
  assert.deepEqual(c.entry.assets, [{ url, bytes: svg.length, sha256: hash }]);
  assert.equal(c.assets[0].path, `packs/${url}`);
  assert.deepEqual(JSON.parse(c.data).mascot, { name: { en: "Paco" }, url });
  // a new mascot changes the pack bytes, too
  const other = compilePack(design, { files: { "paco-cactus.svg": Buffer.from("<svg></svg>") } });
  assert.notEqual(other.entry.sha256, c.entry.sha256);
  assert.throws(() => compilePack(design), /mascot file paco-cactus.svg is missing/);
});

test("compileAll compiles languages, addons and design assets", () => {
  const root = mkdtempSync(join(tmpdir(), "flla-compile-"));
  const write = (path, text) => {
    mkdirSync(join(root, path, ".."), { recursive: true });
    writeFileSync(join(root, path), text);
  };
  const head = (id, kind) =>
    `schema: 1\nid: ${id}\nkind: ${kind}\nversion: 1.0.0\nminApp: 0.1.0\nname: { en: ${id} }\nlicense: CC-BY-SA-4.0\nauthors: [a]\n`;
  try {
    write("languages/es/pack.yaml", `${head("es", "language")}translations: [de, en]\ncategories: [food]\n`);
    write(
      "languages/es/categories/food.yaml",
      "id: food\nname: { en: Food }\ncards:\n  - { id: pan, level: A1, term: pan, tr: { en: bread } }\n",
    );
    write(
      "addons/es-football/addon.yaml",
      `${head("es-football", "addon")}extends: es\ncategories: [ball]\n`,
    );
    write(
      "addons/es-football/categories/ball.yaml",
      "id: ball\nname: { en: Ball }\ncards:\n  - { id: gol, level: A1, term: gol, tr: { de: Tor, en: goal } }\n",
    );
    write(
      "designs/es/design.yaml",
      `${head("es", "design")}mascot: { file: mascot.svg, name: { en: Paco } }\n`,
    );
    write("designs/es/mascot.svg", "<svg/>");
    const { files, registry } = compileAll({ root, version: "0.1.0" });
    const row = (kind, id) => registry.packs.find((p) => p.kind === kind && p.id === id);
    assert.deepEqual(row("language", "es").coverage, { de: 0, en: 100 });
    assert.deepEqual(row("addon", "es-football").coverage, { de: 100, en: 100 });
    assert.equal(row("addon", "es-football").extends, "es");
    const [asset] = row("design", "es").assets;
    assert.equal(files.get(`packs/${asset.url}`).toString(), "<svg/>");
    assert.equal(
      JSON.parse(files.get(`packs/${row("language", "es").url}`)).categories[0].cards[0].id,
      "pan",
    );
    // above the limit the language pack is split by learner language; the registry stays valid
    const split = compileAll({ root, version: "0.1.0", splitAbove: 0 });
    const es = split.registry.packs.find((p) => p.kind === "language" && p.id === "es");
    assert.deepEqual(
      es.translationFiles.map((f) => f.url.replace(/-[0-9a-f]{8}/, "")),
      ["languages/es/tr-de.json", "languages/es/tr-en.json"],
    );
    assert.deepEqual(es.assets, []);
    assert.deepEqual(es.coverage, { de: 0, en: 100 });
    const base = JSON.parse(split.files.get(`packs/${es.url}`));
    const en = JSON.parse(split.files.get(`packs/${translationFile(es, "en").url}`));
    assert.equal(base.categories[0].cards[0].tr, undefined);
    assert.equal(withTranslations(base, en).categories[0].cards[0].tr.en, "bread");
    // addons are not split
    assert.equal(split.registry.packs.find((p) => p.kind === "addon").translationFiles, undefined);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("splitByTranslation and withTranslations give back the pack per learner language", () => {
  const cards = [
    {
      id: "a",
      level: "A1",
      term: "x",
      tr: { de: "X", en: ["Y", "Z"] },
      example: { text: "t", tr: { de: "T" } },
    },
    { id: "b", level: "A2", term: "y", tr: { en: "B" } },
    { id: "c", level: "A2", term: "z" },
  ];
  const pack = { ...language(["k"]), categories: [category("k", cards)] };
  const { base, parts } = splitByTranslation(pack);
  assert.deepEqual(Object.keys(parts), ["de", "en"]);
  assert.deepEqual(parts.de.cards, { a: { tr: "X", example: "T" } });
  assert.deepEqual(base.categories[0].cards[0], {
    id: "a",
    level: "A1",
    term: "x",
    example: { text: "t" },
  });
  assert.deepEqual(pack.categories[0].cards[0].tr.de, "X"); // the input stays untouched
  const only = (lang) => ({
    ...pack,
    categories: [
      category(
        "k",
        cards.map(({ tr, example, ...rest }) => {
          const out = { ...rest };
          if (tr?.[lang] !== undefined) out.tr = { [lang]: tr[lang] };
          if (example)
            out.example = example.tr?.[lang]
              ? { text: example.text, tr: { [lang]: example.tr[lang] } }
              : { text: example.text };
          return out;
        }),
      ),
    ],
  });
  for (const lang of ["de", "en"]) assert.deepEqual(withTranslations(base, parts[lang]), only(lang));
  assert.throws(() => withTranslations(base, { ...parts.de, id: "other" }), /does not belong/);
});

test("compilePack splits a language pack only above splitAbove", () => {
  const cats = [category("a", [{ id: "x", tr: { de: "X", en: "Y" } }])];
  const whole = compilePack(language(["a"]), {
    categories: cats,
    splitAbove: 1e6,
  });
  assert.equal(whole.entry.translationFiles, undefined);
  const split = compilePack(language(["a"]), {
    categories: cats,
    splitAbove: 10,
  });
  assert.equal(split.entry.translationFiles.length, 2);
  assert.ok(split.entry.bytes < whole.entry.bytes);
  // the translation files are written like assets, but listed only under translationFiles
  assert.deepEqual(
    split.assets.map((a) => a.path),
    split.entry.translationFiles.map((f) => `packs/${f.url}`),
  );
  assert.deepEqual(split.entry.assets, []);
  assert.deepEqual(
    courseFiles(split.entry, "de").map((f) => f.url),
    [split.entry.url, translationFile(split.entry, "de").url],
  );
  assert.deepEqual(
    courseFiles(whole.entry, "de").map((f) => f.url),
    [whole.entry.url],
  );
});
