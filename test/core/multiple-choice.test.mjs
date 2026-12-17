import assert from "node:assert/strict";
import { test } from "node:test";
import { CHOICE_OPTIONS, choiceRound } from "../../src/core/exercises/multiple-choice.js";

const card = (id, de, category = "food") => ({ id, term: id, tr: { de }, category });
const pool = [
  card("pan", "Brot"),
  card("agua", ["Wasser", "Mineralwasser"]),
  card("leche", "Milch"),
  card("queso", "Käse"),
  card("perro", "Hund", "animals"),
  card("gato", "Katze", "animals"),
  card("vaso", "Glas", "home"),
];
const seq = (...values) => {
  let i = 0;
  return () => values[i++ % values.length];
};

test("choiceRound gives the first meaning and size − 1 distractors", () => {
  const [q] = choiceRound([pool[1]], pool, "de", Math.random);
  assert.equal(q.card.id, "agua");
  assert.equal(q.answer, "Wasser");
  assert.equal(q.options.length, CHOICE_OPTIONS);
  assert.ok(q.options.includes("Wasser"));
  assert.equal(new Set(q.options).size, CHOICE_OPTIONS);
});

test("choiceRound prefers distractors from the same category", () => {
  for (const random of [Math.random, seq(0), seq(0.99), seq(0.3, 0.7)]) {
    const [q] = choiceRound([pool[0]], pool, "de", random);
    assert.deepEqual(q.options.filter((o) => o !== "Brot").sort(), ["Käse", "Milch", "Wasser"]);
  }
});

test("choiceRound fills up from other categories and keeps question order", () => {
  const round = choiceRound([pool[4], pool[0]], pool, "de", seq(0.5));
  assert.deepEqual(
    round.map((q) => q.card.id),
    ["perro", "pan"],
  );
  assert.ok(round[0].options.includes("Katze"));
  assert.equal(round[0].options.length, 4);
});

test("choiceRound never offers a synonym or duplicate as a distractor", () => {
  const twin = card("agua2", "mineralwasser");
  const dup = card("pan2", "Brot");
  const [q] = choiceRound([pool[1]], [...pool, twin, dup], "de", Math.random, 10);
  assert.ok(!q.options.some((o) => o.toLowerCase() === "mineralwasser"));
  assert.equal(q.options.filter((o) => o === "Brot").length, 1);
  assert.equal(q.options.length, 7); // the answer + the 6 other distinct meanings (the twin is a synonym)
});

test("choiceRound skips cards without meaning or without any distractor", () => {
  assert.deepEqual(choiceRound([card("x", "")], pool, "de", Math.random), []);
  assert.deepEqual(choiceRound([pool[0]], [pool[0]], "de", Math.random), []);
  assert.deepEqual(choiceRound(null, pool, "de", Math.random), []);
  const [q] = choiceRound([pool[0]], pool.slice(0, 2), "de", Math.random);
  assert.equal(q.options.length, 2);
});
