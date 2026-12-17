import assert from "node:assert/strict";
import { test } from "node:test";
import { clozeRound, makeGap } from "../../src/core/exercises/cloze.js";

const card = (term, text, extra = {}) => ({ id: String(term), term, example: { text }, ...extra });

test("makeGap blanks the term as a whole word and keeps the sentence's spelling", () => {
  assert.deepEqual(makeGap(card("klein", "Mein Hund ist klein.")), {
    before: "Mein Hund ist ",
    answer: "klein",
    after: ".",
  });
  assert.deepEqual(makeGap(card("perro", "Perro que ladra no muerde.")), {
    before: "",
    answer: "Perro",
    after: " que ladra no muerde.",
  });
});

test("makeGap does not blank part of a word or guess inflections", () => {
  assert.equal(makeGap(card("groß", "Wir wohnen in einem großen Haus.")), null);
  assert.equal(makeGap(card("an", "I want an animal.")).before, "I want ");
  assert.equal(makeGap(card("pet", "Do you have any pets?")), null);
});

test("makeGap tries every term, drops hints in brackets and a leading article", () => {
  const de = ["der", "die", "das"];
  assert.equal(makeGap(card(["klein (Körper)", "niedrig"], "Meine Oma ist klein."))?.answer, "klein");
  assert.equal(makeGap(card(["pequeño", "pequeña"], "La mesa es pequeña."))?.answer, "pequeña");
  assert.equal(makeGap(card("der Hund", "Ich sehe einen Hund."), de)?.answer, "Hund");
  // With the article in the sentence, the longer match wins
  assert.equal(makeGap(card("der Hund", "Der Hund bellt."), de)?.answer, "Der Hund");
});

test("makeGap needs an example sentence", () => {
  assert.equal(makeGap({ term: "x" }), null);
  assert.equal(makeGap(card("x", "  ")), null);
  assert.equal(makeGap(null), null);
});

test("clozeRound keeps order, skips cards without a gap and adds the hints", () => {
  const cards = [
    card("klein", "Mein Hund ist klein.", {
      tr: { es: ["pequeño", "pequeña"] },
      example: { text: "Mein Hund ist klein.", tr: { es: "Mi perro es pequeño." } },
    }),
    card("groß", "Wir wohnen in einem großen Haus."),
    card("alt", "Das Haus ist alt."),
  ];
  const round = clozeRound(cards, "es");
  assert.deepEqual(
    round.map((q) => q.answer),
    ["klein", "alt"],
  );
  assert.equal(round[0].meaning, "pequeño");
  assert.equal(round[0].translation, "Mi perro es pequeño.");
  assert.equal(round[1].meaning, "");
  assert.equal(round[1].translation, "");
  assert.deepEqual(clozeRound(undefined, "es"), []);
});
