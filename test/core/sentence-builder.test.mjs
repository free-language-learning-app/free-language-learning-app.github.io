import assert from "node:assert/strict";
import test from "node:test";
import {
  canBuildSentence,
  gradeSentence,
  sentenceRound,
  shuffleTiles,
  tokenizeSentence,
} from "../../src/core/exercises/sentence-builder.js";

const makeCard = (id, text, tr = { de: "Übersetzung", en: "Translation" }) => ({
  id,
  term: "word",
  tr: { de: "Wort", en: "word" },
  example: text == null ? undefined : { text, tr },
});

test("tokenizeSentence strips edge punctuation and keeps internal apostrophes and hyphens", () => {
  assert.deepEqual(tokenizeSentence("¡Qué vestido tan bonito!"), ["Qué", "vestido", "tan", "bonito"]);
  assert.deepEqual(tokenizeSentence("Quelle belle journée !"), ["Quelle", "belle", "journée"]);
  assert.deepEqual(tokenizeSentence("Attention, c'est chaud !"), ["Attention", "c'est", "chaud"]);
  assert.deepEqual(tokenizeSentence("L'eau est froide."), ["L'eau", "est", "froide"]);
  assert.deepEqual(tokenizeSentence("Il fait mauvais aujourd'hui."), [
    "Il",
    "fait",
    "mauvais",
    "aujourd'hui",
  ]);
  assert.deepEqual(tokenizeSentence("Peut-être demain."), ["Peut-être", "demain"]);
  assert.deepEqual(tokenizeSentence(""), []);
  assert.deepEqual(tokenizeSentence(null), []);
});

test("shuffleTiles never leaves a multi-word sentence in its solved order", () => {
  const tokens = ["Mein", "Hund", "ist", "klein"];
  // Constant rng that would otherwise leave the array untouched (floor(0.999 * (i+1)) === i)
  const identityRng = () => 0.9999;
  const shuffled = shuffleTiles(tokens, identityRng);
  assert.equal(shuffled.length, tokens.length);
  assert.deepEqual([...shuffled].sort(), [...tokens].sort());
  assert.notDeepEqual(shuffled, tokens);
});

test("canBuildSentence filters out missing translations, too short, too long, or identical words", () => {
  assert.equal(canBuildSentence(makeCard("a", "Mein Hund ist klein."), "en"), true);
  assert.equal(canBuildSentence(makeCard("b", "Hallo Welt!"), "en"), false); // only 2 words
  assert.equal(canBuildSentence(makeCard("c", "no no no"), "en"), false); // no distinct words
  assert.equal(canBuildSentence(makeCard("d", "Mein Hund ist klein.", { de: "Nur DE" }), "en"), false);
  assert.equal(canBuildSentence(makeCard("e", null), "en"), false);
  const thirteen = "a b c d e f g h i j k l m";
  assert.equal(canBuildSentence(makeCard("f", thirteen), "en"), false);
  const twelve = "a b c d e f g h i j k l";
  assert.equal(canBuildSentence(makeCard("g", twelve), "en"), true);
});

test("sentenceRound builds questions in input order and skips ineligible cards", () => {
  const cards = [
    makeCard("short", "Guten Tag!"),
    makeCard("ok1", "Mein Hund ist klein.", { en: "My dog is small." }),
    makeCard("notr", "Der Film ist kurz.", { de: "Der Film ist kurz." }),
    makeCard("ok2", "L'eau est froide.", { en: "The water is cold." }),
  ];
  let seed = 0.3;
  const rng = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  const round = sentenceRound(cards, "en", rng);
  assert.equal(round.length, 2);
  assert.equal(round[0].card.id, "ok1");
  assert.equal(round[0].sentence, "Mein Hund ist klein.");
  assert.deepEqual(round[0].tokens, ["Mein", "Hund", "ist", "klein"]);
  assert.equal(round[0].translation, "My dog is small.");
  assert.notDeepEqual(round[0].tiles, round[0].tokens);
  assert.equal(round[1].card.id, "ok2");
  assert.deepEqual(round[1].tokens, ["L'eau", "est", "froide"]);
});

test("gradeSentence checks exact sequence and handles duplicate words cleanly", () => {
  const q = { tokens: ["Ich", "bin", "in", "der", "Schule", "in", "Berlin"] };
  assert.deepEqual(gradeSentence(q, ["Ich", "bin", "in", "der", "Schule", "in", "Berlin"]), {
    verdict: "right",
    matches: [true, true, true, true, true, true, true],
  });
  assert.deepEqual(gradeSentence(q, ["Ich", "bin", "der", "in", "Schule", "in", "Berlin"]), {
    verdict: "wrong",
    matches: [true, true, false, false, true, true, true],
  });
  assert.deepEqual(gradeSentence(q, ["Ich", "bin"]), {
    verdict: "wrong",
    matches: [true, true],
  });
});
