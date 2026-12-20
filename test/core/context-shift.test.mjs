// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Unit tests for core/exercises/context-shift.js (Context shift from Leitner box 3, D99).

import assert from "node:assert/strict";
import test from "node:test";
import { testTask } from "../../src/core/exercises/context-shift.js";
import { CONTEXT_FROM_BOX } from "../../src/core/leitner.js";

const nounCard = {
  id: "dog",
  term: "der Hund",
  tr: { en: ["dog", "hound"] },
  example: {
    text: "Ich habe einen Hund zu Hause.",
    tr: { en: "I have a dog at home." },
  },
};

const inflectedCard = {
  id: "big",
  term: "groß",
  tr: { en: "big" },
  example: {
    text: "Wir wohnen in einem großen Haus.",
    tr: { en: "We live in a big house." },
  },
};

const noExampleCard = {
  id: "hi",
  term: "hallo",
  tr: { en: "hello" },
};

test("CONTEXT_FROM_BOX is 3", () => {
  assert.equal(CONTEXT_FROM_BOX, 3);
});

test("testTask: boxes 0–1 return recognition, box 2 returns production", () => {
  assert.equal(testTask(nounCard, undefined, { from: "en", articles: ["der"] }).mode, "recognition");
  assert.equal(testTask(nounCard, { box: 0 }, { from: "en", articles: ["der"] }).mode, "recognition");
  assert.equal(testTask(nounCard, { box: 1 }, { from: "en", articles: ["der"] }).mode, "recognition");
  assert.equal(testTask(nounCard, { box: 2 }, { from: "en", articles: ["der"] }).mode, "production");
});

test("testTask: box 3+ without voice switches to cloze with example gap", () => {
  const task = testTask(nounCard, { box: 3 }, { from: "en", articles: ["der"], hasVoice: false });
  assert.equal(task.mode, "cloze");
  assert.equal(task.box, 3);
  assert.equal(task.before, "Ich habe einen ");
  assert.equal(task.answer, "Hund");
  assert.equal(task.after, " zu Hause.");
  assert.equal(task.say, "Ich habe einen Hund zu Hause.");
  assert.equal(task.meaning, "dog");
  assert.equal(task.translation, "I have a dog at home.");
});

test("testTask: box 3+ with voice alternates between listening and cloze via random", () => {
  const listening = testTask(
    nounCard,
    { box: 4 },
    {
      from: "en",
      articles: ["der"],
      hasVoice: true,
      random: () => 0.1,
    },
  );
  assert.equal(listening.mode, "listening");
  assert.equal(listening.say, "Ich habe einen Hund zu Hause.");
  assert.equal(listening.answer, "Hund");

  const cloze = testTask(
    nounCard,
    { box: 5 },
    {
      from: "en",
      articles: ["der"],
      hasVoice: true,
      random: () => 0.9,
    },
  );
  assert.equal(cloze.mode, "cloze");
  assert.equal(cloze.answer, "Hund");
});

test("testTask: box 3+ falls back to production when card has no usable gap", () => {
  const inflected = testTask(inflectedCard, { box: 3 }, { from: "en", hasVoice: true, random: () => 0 });
  assert.equal(inflected.mode, "production");
  assert.equal(inflected.box, 3);

  const missing = testTask(noExampleCard, { box: 5 }, { from: "en", hasVoice: true, random: () => 0 });
  assert.equal(missing.mode, "production");
});

test("testTask: handles missing sentence translation gracefully", () => {
  const card = {
    id: "cat",
    term: "Katze",
    tr: { en: "cat" },
    example: { text: "Die Katze schläft." },
  };
  const task = testTask(card, { box: 3 }, { from: "en", hasVoice: false });
  assert.equal(task.mode, "cloze");
  assert.equal(task.translation, "");
  assert.equal(task.meaning, "cat");
});
