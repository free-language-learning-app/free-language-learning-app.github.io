// Tests for src/core/answer-check.js (ARCHITECTURE §8 lenient answer check, rules §5.2/§5.5).
import assert from "node:assert/strict";
import { test } from "node:test";
import { checkAnswer, editDistance } from "../../src/core/answer-check.js";

const es = {
  punctuation: '¿¡?!.,;:"„“«»',
  lenientDiacritics: true,
  keepDiacritics: ["ñ"],
  articles: ["el", "la", "los", "las", "un", "una", "unos", "unas"],
  typos: 1,
};
const de = {
  articles: ["der", "die", "das", "den", "dem", "des", "ein", "eine", "einen"],
  lenientDiacritics: false,
  typos: 1,
};
const check = (input, accepted, rules = es) => {
  const { verdict, hint } = checkAnswer(input, accepted, rules);
  return [verdict, hint];
};

test("case, spaces and pack punctuation never matter", () => {
  assert.deepEqual(check("  La   CUENTA ", "la cuenta"), ["right", null]);
  assert.deepEqual(check("¿Qué tal?", "qué tal"), ["right", null]);
  assert.deepEqual(check("la cuenta, por favor", "La cuenta por favor."), ["right", null]);
});

test("accents: right with a hint when lenient, but kept letters count", () => {
  assert.deepEqual(check("cafe", "café"), ["right", "accents"]);
  assert.deepEqual(check("el ano", "el año"), ["wrong", null]);
  // Not lenient: a missing umlaut is a typo at most
  assert.deepEqual(check("Mädchen", "das Mädchen", de), ["almost", "article"]);
  assert.deepEqual(check("das madchen", "das Mädchen", de), ["almost", "typo"]);
  assert.deepEqual(check("tur", "Tür", de), ["wrong", null]);
});

test("a missing or different article is almost", () => {
  assert.deepEqual(check("cuenta", "la cuenta"), ["almost", "article"]);
  assert.deepEqual(check("el cuenta", "la cuenta"), ["almost", "article"]);
  assert.deepEqual(check("die Rechnung", "die Rechnung", de), ["right", null]);
  assert.deepEqual(check("der Rechnung", "die Rechnung", de), ["almost", "article"]);
  // A lone article is no answer
  assert.deepEqual(check("la", "la cuenta"), ["wrong", null]);
});

test("one typo is almost, not on short words; a swap is one typo", () => {
  assert.deepEqual(check("la cuneta", "la cuenta"), ["almost", "typo"]);
  assert.deepEqual(check("la cuentaa", "la cuenta"), ["almost", "typo"]);
  assert.deepEqual(check("la cuxxta", "la cuenta"), ["wrong", null]);
  assert.deepEqual(check("so", "si"), ["wrong", null]);
  assert.deepEqual(check("cunta", "la cuenta"), ["almost", "typo"]);
  assert.deepEqual(check("la cuneta", "la cuenta", { ...es, typos: 0 }), ["wrong", null]);
  assert.equal(editDistance("teh", "the"), 1);
  assert.equal(editDistance("kitten", "sitting"), 3);
});

test("alternatives: any accepted answer counts, the closest one is returned", () => {
  assert.deepEqual(checkAnswer("satt", ["voll", "satt"], de), {
    verdict: "right",
    hint: null,
    expected: "satt",
  });
  assert.deepEqual(checkAnswer("llena", ["lleno", "llena"], es).verdict, "right");
  assert.deepEqual(checkAnswer("leer", ["voll", "satt"], de), {
    verdict: "wrong",
    hint: null,
    expected: "voll",
  });
  // The best verdict wins over an earlier "almost"
  assert.equal(checkAnswer("satt", ["sat", "satt"], de).hint, null);
});

test("(…) is a hint and not required", () => {
  assert.deepEqual(check("einladen", "einladen (bezahlen)", de), ["right", null]);
  assert.deepEqual(check("einladen bezahlen", "einladen (bezahlen)", de), ["right", null]);
});

test("empty input and missing rules", () => {
  assert.deepEqual(check("", "la cuenta"), ["wrong", null]);
  assert.deepEqual(check("   ", "la cuenta"), ["wrong", null]);
  assert.deepEqual(checkAnswer("hola", "hola"), { verdict: "right", hint: null, expected: "hola" });
  assert.deepEqual(check("x", []), ["wrong", null]);
});
