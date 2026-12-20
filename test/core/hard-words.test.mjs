// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  answerHardStep,
  CRACK_STREAK,
  createHardRound,
  currentStep,
  HARD_ROUND_SIZE,
  maskHint,
  selectHardWords,
  stageFor,
} from "../../src/core/exercises/hard-words.js";

const card = (id, term, tr, example = null, extra = {}) => ({
  id,
  level: "A1",
  term,
  tr: { de: tr },
  ...(example ? { example } : {}),
  ...extra,
});

const samplePack = {
  id: "es",
  levels: ["A1"],
  categories: [
    {
      id: "basics",
      cards: [
        card("c1", "el perro", "der Hund", {
          text: "El perro corre rápido.",
          tr: { de: "Der Hund läuft schnell." },
        }),
        card("c2", "la casa", "das Haus", {
          text: "Vivo en una casa grande.",
          tr: { de: "Ich wohne in einem großen Haus." },
        }),
        card("c3", "gracias", "danke"),
        card("c4", "el agua", "das Wasser", null, { mnemonic: { de: "Wie Aqua" } }),
        card("c5", "el libro", "das Buch", { text: "Leo un libro.", tr: { de: "Ich lese ein Buch." } }),
        card("c6", "la mesa", "der Tisch"),
        card("c7", "retirado", "alt", null, { retired: "c1" }),
      ],
    },
  ],
};

const prog = (entries) => new Map(entries);
const rng = () => 0.4;

describe("maskHint", () => {
  it("keeps first letter of each word and masks remaining letters", () => {
    assert.equal(maskHint("el perro"), "e_ p____");
    assert.equal(maskHint("groß (Körper)"), "g___");
    assert.equal(maskHint("a"), "_");
    assert.equal(maskHint(""), "");
  });
});

describe("selectHardWords", () => {
  it("picks at most HARD_ROUND_SIZE (5) hardest non-retired cards, worst first", () => {
    const progress = prog([
      ["c1", { box: 0, due: "2026-12-20", seen: 5, right: 1, wrong: 4, lastResult: "wrong" }],
      ["c2", { box: 1, due: "2026-12-20", seen: 4, right: 2, wrong: 2, lastResult: "wrong" }],
      ["c3", { box: 0, due: "2026-12-20", seen: 6, right: 0, wrong: 6, lastResult: "wrong" }],
      ["c4", { box: 2, due: "2026-12-20", seen: 3, right: 1, wrong: 2, lastResult: "right" }],
      ["c5", { box: 1, due: "2026-12-20", seen: 4, right: 2, wrong: 2, lastResult: "right" }],
      ["c6", { box: 0, due: "2026-12-20", seen: 3, right: 1, wrong: 2, lastResult: "wrong" }],
      ["c7", { box: 0, due: "2026-12-20", seen: 10, right: 0, wrong: 10, lastResult: "wrong" }],
    ]);
    const picked = selectHardWords(samplePack, progress, "de");
    assert.equal(picked.length, HARD_ROUND_SIZE);
    // c7 is retired and skipped; c3 (wrong-right=6) is worst, then c1 (3), then c4/c6 (1), etc.
    assert.equal(picked[0].card.id, "c3");
    assert.equal(picked[1].card.id, "c1");
    assert.ok(!picked.some((p) => p.card.id === "c7"));
  });

  it("returns empty array when no hard words exist", () => {
    const progress = prog([
      ["c1", { box: 3, due: "2026-12-25", seen: 3, right: 3, wrong: 0, lastResult: "right" }],
    ]);
    assert.deepEqual(selectHardWords(samplePack, progress, "de"), []);
  });
});

describe("createHardRound & progressive scaffolding", () => {
  it("progresses scaffold → cloze/hinted → typed and cracks after 3 right in a row", () => {
    const progress = prog([
      ["c1", { box: 0, due: "2026-12-20", seen: 4, right: 1, wrong: 3, lastResult: "wrong" }],
      ["c4", { box: 0, due: "2026-12-20", seen: 3, right: 0, wrong: 3, lastResult: "wrong" }],
    ]);
    let round = createHardRound({
      pack: samplePack,
      progress,
      from: "de",
      random: rng,
      articles: ["el", "la"],
    });
    assert.equal(round.entries.length, 2);
    // c4 has wrong-right=3, c1 has 2 → c4 first, c1 second
    assert.deepEqual(round.queue, ["c4", "c1"]);

    // Turn 1: c4 at stage 0 (scaffold), has mnemonic and choice distractors
    let step = currentStep(round);
    assert.equal(step.entry.id, "c4");
    assert.equal(step.stage, "scaffold");
    assert.equal(step.stepNumber, 1);
    assert.equal(step.entry.mnemonic, "Wie Aqua");

    // Personal mnemonic overrides the pack mnemonic when provided
    const customRound = createHardRound({
      pack: samplePack,
      progress,
      from: "de",
      random: rng,
      articles: ["el", "la"],
      mnemonics: new Map([["c4", "Meine eigene Eselsbrücke"]]),
    });
    assert.equal(currentStep(customRound).entry.mnemonic, "Meine eigene Eselsbrücke");
    assert.ok(step.entry.choice && step.entry.choice.options.length >= 2);
    let res = answerHardStep(round, "right");
    assert.equal(res.cracked, false);
    assert.equal(res.entry.streak, 1);
    round = res.round;
    assert.deepEqual(round.queue, ["c1", "c4"]);

    // Turn 2: c1 at stage 0 (scaffold), has example + gap
    step = currentStep(round);
    assert.equal(step.entry.id, "c1");
    assert.equal(step.stage, "scaffold");
    assert.ok(step.entry.gap);
    round = answerHardStep(round, "right").round;

    // Turn 3: c4 at stage 1 — no example sentence, so falls back to "hinted"
    step = currentStep(round);
    assert.equal(step.entry.id, "c4");
    assert.equal(step.stage, "hinted");
    assert.equal(step.entry.hint, "e_ a___");
    // "almost" keeps streak at 1 and rotates c4 to the back
    res = answerHardStep(round, "almost");
    assert.equal(res.entry.streak, 1);
    assert.equal(res.cracked, false);
    round = res.round;

    // Turn 4: c1 at stage 1 — has gap, so "cloze"
    step = currentStep(round);
    assert.equal(step.entry.id, "c1");
    assert.equal(step.stage, "cloze");
    round = answerHardStep(round, "right").round;

    // Turn 5: c4 retries stage 1 ("hinted") and passes
    step = currentStep(round);
    assert.equal(step.entry.id, "c4");
    assert.equal(step.stage, "hinted");
    round = answerHardStep(round, "right").round;

    // Turn 6: c1 at stage 2 ("typed") → wrong resets streak to 0!
    step = currentStep(round);
    assert.equal(step.entry.id, "c1");
    assert.equal(step.stage, "typed");
    res = answerHardStep(round, "wrong");
    assert.equal(res.entry.streak, 0);
    assert.equal(res.cracked, false);
    round = res.round;
    assert.equal(stageFor(res.entry), "scaffold");

    // Turn 7: c4 at stage 2 ("typed") → right cracks c4!
    step = currentStep(round);
    assert.equal(step.entry.id, "c4");
    assert.equal(step.stage, "typed");
    assert.equal(step.stepNumber, CRACK_STREAK);
    res = answerHardStep(round, "right");
    assert.equal(res.cracked, true);
    assert.equal(res.entry.streak, CRACK_STREAK);
    round = res.round;
    assert.equal(round.crackedCount, 1);
    assert.deepEqual(round.queue, ["c1"]);

    // Finish c1 (3 rights in a row)
    for (let i = 0; i < CRACK_STREAK; i++) {
      res = answerHardStep(round, "right");
      round = res.round;
    }
    assert.equal(res.cracked, true);
    assert.equal(round.crackedCount, 2);
    assert.equal(currentStep(round), null);
  });
});
