// Tests for the semantic pack checks (scripts/lib/packs.mjs) and the CLI build/validate-packs.mjs,
// which runs on a temporary packs/ tree built from the ARCHITECTURE §5 fixtures.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { parse, stringify } from "yaml";
import {
  checkCards,
  checkCategoryFiles,
  checkContrast,
  checkDesignSizes,
  checkGrammar,
  checkPackSet,
  checkPath,
  checkUiStrings,
  contrastRatio,
  placeholders,
} from "../../scripts/lib/packs.mjs";

const fixture = (name) =>
  parse(readFileSync(new URL(`../fixtures/packs/${name}.yaml`, import.meta.url), "utf8"));

test("contrast ratio follows WCAG", () => {
  assert.equal(contrastRatio("#000000", "#ffffff"), 21);
  assert.equal(contrastRatio("#777777", "#777777"), 1);
  assert.ok(Math.abs(contrastRatio("#767676", "#ffffff") - 4.54) < 0.01);
});

test("the §5.4 example design passes, weak pairs fail with scheme and pair", () => {
  const { tokens } = fixture("design");
  assert.deepEqual(checkContrast(tokens), []);
  const weak = structuredClone(tokens);
  weak.dark.muted = "#5a4a40";
  weak.light.line = "#eeeeee";
  const errors = checkContrast(weak);
  assert.equal(errors.length, 3);
  assert.match(errors.join("\n"), /tokens\.dark: muted\/surface [\d.]+:1 < 4\.5:1/);
  assert.match(errors.join("\n"), /tokens\.light: line\/bg [\d.]+:1 < 3:1/);
});

test("category files must match categories[]", () => {
  assert.deepEqual(checkCategoryFiles(["a", "b"], ["a", "b"]), []);
  assert.deepEqual(checkCategoryFiles(["a", "b"], ["b", "c"]), [
    "categories: a listed, but categories/a.yaml is missing",
    "categories/c.yaml is not listed in categories",
  ]);
});

test("grammar files must match grammar[]; one form per person, verbs once per table", () => {
  assert.deepEqual(checkCategoryFiles(["present"], ["past"], "grammar"), [
    "grammar: present listed, but grammar/present.yaml is missing",
    "grammar/past.yaml is not listed in grammar",
  ]);
  const table = fixture("grammar");
  assert.deepEqual(checkGrammar([{ file: "present", data: table }]), []);
  table.verbs.push(
    { verb: "hablar", forms: ["hablo"] },
    { verb: "nada", forms: [null, null, null, null, null, null] },
  );
  assert.deepEqual(checkGrammar([{ file: "past", data: table }]), [
    "grammar/past.yaml: id present must equal the file name",
    "grammar/past.yaml: verb hablar appears twice",
    "grammar/past.yaml: verb hablar has 1 forms for 6 persons",
    "grammar/past.yaml: verb nada has no form",
  ]);
});

test("cards: ids unique per pack, file name = id, retired ids, / warning", () => {
  const cat = fixture("category");
  const copy = { ...structuredClone(cat), id: "food" };
  copy.cards[1].tr.de = "voll/satt";
  copy.cards[1].term = "lleno/a";
  const { errors, warnings } = checkCards(
    {
      retired: [
        { id: "la-cuenta", replacedBy: null },
        { id: "old", replacedBy: "nope" },
      ],
    },
    [
      { file: "restaurant", data: cat },
      { file: "drinks", data: copy },
    ],
  );
  assert.match(errors.join("\n"), /drinks\.yaml: id food must equal the file name/);
  assert.match(errors.join("\n"), /card la-cuenta: duplicate id \(also in categories\/restaurant\.yaml\)/);
  assert.match(errors.join("\n"), /retired: la-cuenta is retired but still used/);
  assert.match(errors.join("\n"), /retired: old is replaced by unknown card nope/);
  assert.equal(warnings.length, 2);
  assert.match(warnings.join("\n"), /"\/" in term "lleno\/a"/);
  assert.match(warnings.join("\n"), /"\/" in tr\.de "voll\/satt"/);
  assert.deepEqual(checkCards({}, [{ file: "restaurant", data: cat }]), { errors: [], warnings: [] });
});

test("pack set: addon ids and extends, design exists, ui fallback and en", () => {
  const language = { kind: "language", id: "es", data: { design: "es", categories: ["food"] } };
  const ok = [
    language,
    { kind: "addon", id: "es-football", data: { extends: "es", categories: ["football"] } },
    { kind: "design", id: "es", data: { for: ["es"] } },
    { kind: "ui", id: "en", data: {} },
    { kind: "ui", id: "de", data: { fallback: "en" } },
  ];
  assert.deepEqual(checkPackSet(ok), { errors: [], warnings: [] });

  const bad = checkPackSet([
    { ...language, data: { design: "nope", categories: ["food"] } },
    { kind: "language", id: "es-x", data: { design: "es" } },
    { kind: "addon", id: "es-x", data: { extends: "es", categories: ["food"] } },
    { kind: "addon", id: "pt-y", data: { extends: "pt" } },
    { kind: "design", id: "es", data: { for: ["fr"] } },
    { kind: "design", id: "es", data: {} },
    { kind: "ui", id: "de", data: { fallback: "fr" } },
  ]);
  const text = bad.errors.join("\n");
  assert.match(text, /addon es-x: id equals a language id/);
  assert.match(text, /addon es-x: category food collides with es/);
  assert.match(text, /addon pt-y: extends unknown language pt/);
  assert.match(text, /language es: design nope does not exist/);
  assert.match(text, /design es: id used twice/);
  assert.match(text, /ui de: fallback fr does not exist/);
  assert.match(text, /ui en is missing/);
  assert.deepEqual(bad.warnings, ["design es: for lists unknown language fr"]);

  const prefix = checkPackSet([language, { kind: "addon", id: "football", data: { extends: "es" } }]);
  assert.match(prefix.errors.join("\n"), /addon football: id must start with "es-"/);
});

test("ui strings: keys from en, same placeholders, plural forms as a whole", () => {
  assert.deepEqual(placeholders("Hi {name}, {count} {name}"), ["count", "name"]);
  assert.deepEqual(placeholders({ one: "Ein Tag", other: "{count} Tage" }), ["count"]);
  const en = {
    "home.hello": "Hello, {name}!",
    "streak.days": { one: "{count} day", other: "{count} days" },
  };
  assert.deepEqual(
    checkUiStrings(
      { "home.hello": "Hallo, {name}!", "streak.days": { one: "Ein Tag", other: "{count} Tage" } },
      en,
    ),
    [],
  );
  assert.deepEqual(checkUiStrings({ "home.hello": "Hallo, {nmae}!", "nav.x": "X" }, en), [
    "strings.home.hello: placeholders {nmae} ≠ en {name}",
    "strings.nav.x: not in the reference en.yaml",
  ]);
});

test("design sizes: design + mascot ≤ 20 KB, font ≤ 80 KB", () => {
  assert.deepEqual(checkDesignSizes({ yaml: 2000, mascot: 8000, font: 80 * 1024 }), []);
  assert.equal(checkDesignSizes({ yaml: 13000, mascot: 8000, font: 90000 }).length, 2);
});

// --- CLI on a temporary tree ---

function tree() {
  const root = mkdtempSync(join(tmpdir(), "flla-packs-"));
  const put = (path, data) => {
    mkdirSync(join(root, path, ".."), { recursive: true });
    writeFileSync(join(root, path), typeof data === "string" ? data : stringify(data));
  };
  put("languages/es/pack.yaml", { ...fixture("language"), design: "es", categories: ["restaurant"] });
  put("languages/es/categories/restaurant.yaml", fixture("category"));
  put("languages/es/grammar/present.yaml", fixture("grammar"));
  put("addons/es-football/addon.yaml", fixture("addon"));
  put("addons/es-football/categories/football.yaml", {
    id: "football",
    name: { en: "Football" },
    cards: [{ id: "el-gol", level: "A1", term: "el gol", tr: { en: "the goal" } }],
  });
  put("designs/es/design.yaml", fixture("design"));
  put(
    "designs/es/mascot.svg",
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><circle cx="5" cy="5" r="4"/></svg>',
  );
  put("designs/es/bricolage-latin.woff2", "wOF2");
  put("ui/de.yaml", fixture("ui"));
  put("ui/en.yaml", {
    ...fixture("ui"),
    id: "en",
    name: { en: "English" },
    fallback: undefined,
    strings: {
      "nav.learn": "Learn",
      "home.hello": "Hello, {name}!",
      "streak.days": { one: "{count} day", other: "{count} days" },
    },
  });
  return { root, put };
}

const run = (root) =>
  spawnSync(process.execPath, ["scripts/build/validate-packs.mjs", "--root", root], {
    cwd: new URL("../../", import.meta.url),
    encoding: "utf8",
  });

test("validate-packs: a valid tree passes", () => {
  const { root } = tree();
  try {
    const r = run(root);
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /✓ 5 pack\(s\) valid/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("validate-packs: schema, semantic and SVG errors fail with exit 1", () => {
  const { root, put } = tree();
  try {
    put("languages/es/categories/extra.yaml", { id: "extra", name: { en: "X" }, cards: [] });
    put("designs/es/mascot.svg", "<svg><script>alert(1)</script></svg>");
    put("languages/es/grammar/past.yaml", { ...fixture("grammar"), id: "past" });
    put("languages/es/grammar/present.yaml", { ...fixture("grammar"), persons: ["yo"] });
    put("ui/de.yaml", { ...fixture("ui"), strings: { "home.hello": "Hallo, {nam}!" }, evil: 1 });
    const r = run(root);
    assert.equal(r.status, 1);
    assert.match(r.stderr, /categories\/extra\.yaml is not listed/);
    assert.match(r.stderr, /mascot\.svg: element <script> not allowed/);
    assert.match(r.stderr, /grammar\/past\.yaml is not listed in grammar/);
    assert.match(r.stderr, /verb hablar has 6 forms for 1 persons/);
    assert.match(r.stderr, /ui\/de\.yaml: \/: must NOT have unevaluated properties \(evil\)/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("validate-packs: a UI locale with missing keys warns but passes", () => {
  const { root, put } = tree();
  try {
    put("ui/de.yaml", { ...fixture("ui"), strings: { "nav.learn": "Lernen" } });
    const r = run(root);
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /ui\/de\.yaml: 33 % of en translated, missing home\.hello, streak\.days/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("validate-packs: an empty or missing packs/ folder passes", () => {
  const r = run(join(tmpdir(), "flla-no-such-dir"));
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /✓ 0 pack\(s\) valid/);
});

test("checkPath: every path step must be a listed category (D88)", () => {
  assert.deepEqual(checkPath(["a", "b"], ["a", "b", "c"]), []);
  assert.deepEqual(checkPath(undefined, ["a"]), []);
  assert.deepEqual(checkPath(["a", "x"], ["a"]), ["path: x is not listed in categories"]);
});
