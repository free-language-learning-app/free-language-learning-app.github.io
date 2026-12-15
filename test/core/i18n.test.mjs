// Tests for src/core/i18n.js (ARCHITECTURE §5.5, §11).
import assert from "node:assert/strict";
import { test } from "node:test";
import { createTranslator, localized, pickLocale } from "../../src/core/i18n.js";

test("pickLocale prefers exact, then base language, else en", () => {
  assert.equal(pickLocale(["pt-BR", "de"], ["en", "de", "pt-BR"]), "pt-BR");
  assert.equal(pickLocale(["de-AT", "en"], ["en", "de"]), "de");
  assert.equal(pickLocale(["fr-FR", "de-CH"], ["en", "de"]), "de");
  assert.equal(pickLocale(["ja"], ["en", "de"]), "en");
  assert.equal(pickLocale(["DE"], ["en", "de"]), "de");
  assert.equal(pickLocale(undefined, undefined), "en");
});

test("t fills placeholders, formats numbers and falls back", () => {
  const t = createTranslator({
    locale: "de",
    strings: { "a.hi": "Hallo {name}", "a.n": "{n} Karten" },
    fallback: { "a.hi": "Hi {name}", "a.only": "only en" },
  });
  assert.equal(t("a.hi", { name: "Ana" }), "Hallo Ana");
  assert.equal(t("a.n", { n: 1234 }), "1.234 Karten");
  assert.equal(t("a.only"), "only en");
  assert.equal(t("a.missing"), "a.missing");
  assert.equal(t("a.hi"), "Hallo {name}");
});

test("t picks the plural form by count", () => {
  const t = createTranslator({
    locale: "en",
    strings: { due: { one: "{count} card due", other: "{count} cards due" }, odd: { one: "x" } },
  });
  assert.equal(t("due", { count: 1 }), "1 card due");
  assert.equal(t("due", { count: 3 }), "3 cards due");
  assert.equal(t("due"), "{count} cards due");
  assert.equal(t("odd", { count: 5 }), "");
});

test("localized falls back to en, then the first text", () => {
  assert.equal(localized({ en: "German", de: "Deutsch" }, "de"), "Deutsch");
  assert.equal(localized({ en: "German", de: "Deutsch" }, "fr"), "German");
  assert.equal(localized({ es: "Alemán" }, "fr"), "Alemán");
  assert.equal(localized(null, "de"), "");
});
