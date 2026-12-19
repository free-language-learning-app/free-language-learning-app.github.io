import assert from "node:assert/strict";
import { test } from "node:test";
import { listeningRound, listenText } from "../../src/core/exercises/listening.js";

test("listenText reads the first form without the bracket hint", () => {
  assert.equal(listenText({ term: "groß (Körper)" }), "groß");
  assert.equal(listenText({ term: ["el coche", "el carro"] }), "el coche");
  assert.equal(listenText({ term: ["(nur Hinweis)", "Haus"] }), "Haus");
  assert.equal(listenText({ term: "  " }), "");
  assert.equal(listenText({}), "");
  assert.equal(listenText(null), "");
});

test("listeningRound keeps the order, accepts every form and adds the meaning", () => {
  const cards = [
    { id: "a", term: ["el coche", "el carro"], tr: { de: ["das Auto", "der Wagen"] } },
    { id: "b", term: "" },
    { id: "c", term: "la casa (edificio)", tr: { en: "house" } },
  ];
  const round = listeningRound(cards, "de");
  assert.deepEqual(
    round.map(({ card, say, answers, meaning }) => [card.id, say, answers, meaning]),
    [
      ["a", "el coche", ["el coche", "el carro"], "das Auto"],
      ["c", "la casa", ["la casa"], ""],
    ],
  );
  assert.deepEqual(listeningRound(undefined, "de"), []);
});
