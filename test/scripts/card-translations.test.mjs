// Card translations TSV round trip (scripts/lib/card-translations.mjs)
import assert from "node:assert/strict";
import { test } from "node:test";
import { parse } from "yaml";
import {
  applyTranslations,
  missingTranslations,
  parseTranslationTsv,
} from "../../scripts/lib/card-translations.mjs";

const category = `id: food
cards:
  - id: brot
    level: A1
    term: das Brot
    tr: { es: el pan }
    example:
      text: Das Brot ist frisch.
      tr: { es: El pan está fresco. }
  - id: kuchen
    level: A2
    term: der Kuchen
    tr: { es: el pastel, fr: le gâteau }
`;

test("missingTranslations lists cards without the language, optionally by level", () => {
  assert.deepEqual(missingTranslations(category, "fr"), [
    { id: "brot", term: "das Brot", example: "Das Brot ist frisch." },
  ]);
  assert.deepEqual(missingTranslations(category, "en", ["A2"]), [
    { id: "kuchen", term: "der Kuchen", example: "" },
  ]);
});

test("parseTranslationTsv splits alternatives and rejects gaps and doubles", () => {
  const rows = parseTranslationTsv("brot\tle pain | la baguette\tLe pain est frais.\n\n");
  assert.deepEqual(rows.get("brot"), { term: ["le pain", "la baguette"], example: "Le pain est frais." });
  assert.throws(() => parseTranslationTsv("brot\t\tx"), /line 1/);
  assert.throws(() => parseTranslationTsv("brot\ta\nbrot\tb"), /twice/);
});

test("applyTranslations sets term and example and keeps the rest of the file", () => {
  const rows = parseTranslationTsv("brot\tle pain\tLe pain est frais.");
  const { text, ids } = applyTranslations(category, rows, "fr");
  assert.deepEqual(ids, ["brot"]);
  const card = parse(text).cards[0];
  assert.equal(card.tr.fr, "le pain");
  assert.equal(card.example.tr.fr, "Le pain est frais.");
  assert.match(text, /tr: \{ es: el pan, fr: le pain \}/);
  assert.equal(applyTranslations(category, new Map(), "fr").text, category);
});
