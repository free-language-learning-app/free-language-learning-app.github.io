// Tests for the pack schemas (schemas/*.schema.yaml) via scripts/build/schemas.mjs (ARCHITECTURE §5).
// The fixtures are the examples from ARCHITECTURE §5.2–5.5: if docs and schemas drift apart, this fails.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { parse } from "yaml";
import { loadSchemas, SCHEMA_FOR, validatorFor } from "../../scripts/build/schemas.mjs";

const ajv = loadSchemas();
const fixture = (name) =>
  parse(readFileSync(new URL(`../fixtures/packs/${name}.yaml`, import.meta.url), "utf8"));
const check = (kind, data) => validatorFor(ajv, kind)(data);

test("every schema compiles", () => {
  for (const kind of Object.keys(SCHEMA_FOR)) assert.equal(typeof validatorFor(ajv, kind), "function");
  assert.throws(() => validatorFor(ajv, "nope"), /unknown schema kind/);
});

test("the ARCHITECTURE §5 examples are valid", () => {
  for (const kind of ["language", "addon", "design", "ui", "category", "grammar"]) {
    assert.deepEqual(check(kind, fixture(kind)), [], kind);
  }
});

test("header: required fields, SemVer, license allowlist, kind per schema", () => {
  const pack = fixture("addon");
  delete pack.authors;
  pack.version = "1.0";
  pack.license = "GPL-3.0";
  pack.kind = "language";
  const errors = check("addon", pack).join("\n");
  assert.match(errors, /must have required property 'authors'/);
  assert.match(errors, /\/version: must match pattern/);
  assert.match(errors, /\/license: must be equal to one of the allowed values \(CC-BY-SA-4.0/);
  assert.match(errors, /\/kind: must be equal to constant/);
});

test("unknown keys are rejected, also next to the shared header", () => {
  const pack = { ...fixture("language"), script: "alert(1)" };
  assert.deepEqual(check("language", pack), ["/: must NOT have unevaluated properties (script)"]);
});

test("name needs en; sources need https", () => {
  const pack = fixture("addon");
  pack.name = { de: "Fußball" };
  pack.sources = [{ title: "Wiktionary", url: "http://example.org", license: "CC-BY-SA-4.0" }];
  const errors = check("addon", pack).join("\n");
  assert.match(errors, /\/name: must have required property 'en'/);
  assert.match(errors, /\/sources\/0\/url: must match pattern/);
});

test("cards: alternatives are lists of complete answers (D17), ids are kebab-case", () => {
  const cat = fixture("category");
  cat.cards[0].tr.de = ["die Rechnung", "die Rechnung"]; // duplicate alternative
  cat.cards[1].term = [];
  cat.cards[1].id = "Lleno";
  cat.cards[1].level = "A0";
  const errors = check("category", cat).join("\n");
  assert.match(errors, /\/cards\/0\/tr\/de: must NOT have duplicate items/);
  assert.match(errors, /\/cards\/1\/term: must NOT have fewer than 1 items/);
  assert.match(errors, /\/cards\/1\/id: must match pattern/);
  assert.match(errors, /\/cards\/1\/level: must be equal to one of the allowed values/);
});

test("card text cannot carry markup or line breaks", () => {
  const cat = fixture("category");
  cat.cards[0].term = "<b>la cuenta</b>";
  cat.cards[0].example.text = "line\nbreak";
  const errors = check("category", cat).join("\n");
  assert.match(errors, /\/cards\/0\/term: must match pattern/);
  assert.match(errors, /\/cards\/0\/example\/text: must match pattern/);
});

test("design tokens: only known keys, only lowercase hex colors, enums", () => {
  const d = fixture("design");
  d.tokens.light.bg = "red";
  d.tokens.dark.ink = "#FFF";
  d.tokens.light.extra = "#000000";
  d.tokens.shadow = "inset 0 0 red";
  delete d.tokens.dark.cardBack;
  d.font.license = "proprietary";
  d.mascot.file = "../mascot.svg";
  const errors = check("design", d).join("\n");
  assert.match(errors, /\/tokens\/light\/bg: must match pattern/);
  assert.match(errors, /\/tokens\/dark\/ink: must match pattern/);
  assert.match(errors, /\/tokens\/light: must NOT have additional properties \(extra\)/);
  assert.match(errors, /\/tokens\/shadow: must be equal to one of the allowed values/);
  assert.match(errors, /\/tokens\/dark: must have required property 'cardBack'/);
  assert.match(errors, /\/font\/license: must be equal to one of the allowed values/);
  assert.match(errors, /\/mascot\/file: must match pattern/);
});

test("design: tokens alone are a valid design", () => {
  const { font, mascot, cheers, comfort, confetti, texts, for: _for, ...minimal } = fixture("design");
  assert.deepEqual(check("design", minimal), []);
});

test("ui strings: dotted keys, plural objects need other, no HTML", () => {
  const ui = fixture("ui");
  ui.strings.Bad = "x";
  ui.strings["home.html"] = "<script>";
  ui.strings["streak.days"] = { one: "{count} Tag" };
  const errors = check("ui", ui).join("\n");
  assert.match(errors, /\/strings: property name must be valid/);
  assert.match(errors, /\/strings\/home.html: must match pattern/);
  assert.match(errors, /\/strings\/streak.days: must have required property 'other'/);
});

const sha = "a".repeat(64);
const registry = () => ({
  schema: 1,
  app: { version: "0.1.0" },
  packs: [
    {
      id: "es",
      kind: "language",
      version: "1.0.0",
      minApp: "0.1.0",
      name: { en: "Spanish", es: "Español" },
      url: "languages/es-0123abcd.json",
      bytes: 1200,
      sha256: sha,
      assets: [],
      levels: ["A1", "A2"],
      coverage: { de: 100, en: 87 },
    },
    {
      id: "es",
      kind: "design",
      version: "1.0.0",
      minApp: "0.1.0",
      name: { en: "Sun & Cactus" },
      url: "designs/es-89abcdef.json",
      bytes: 900,
      sha256: sha,
      assets: [{ url: "designs/es/mascot-0123abcd.svg", bytes: 4000, sha256: sha }],
      for: ["es"],
    },
  ],
});

test("registry: a valid example, hashed relative URLs only", () => {
  assert.deepEqual(check("registry", registry()), []);
  const r = registry();
  r.packs[0].url = "https://cdn.example.org/es.json";
  r.packs[1].assets[0].sha256 = "xyz";
  r.packs[1].coverage = { de: 120 };
  const errors = check("registry", r).join("\n");
  assert.match(errors, /\/packs\/0\/url: must match pattern/);
  assert.match(errors, /\/packs\/1\/assets\/0\/sha256: must match pattern/);
  assert.match(errors, /\/packs\/1\/coverage\/de: must be <= 100/);
});

test("grammar tables: kind, persons and forms", () => {
  const table = fixture("grammar");
  table.kind = "plural";
  table.verbs[0].forms.push({ html: "<b>" });
  table.verbs.push({ verb: "ir" });
  const errors = check("grammar", table).join("\n");
  assert.match(errors, /\/kind: must be equal to constant/);
  assert.match(errors, /\/verbs\/0\/forms\/6: must match exactly one schema/);
  assert.match(errors, /\/verbs\/2: must have required property 'forms'/);
});
