// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  QUICK_FRESH_TARGET,
  QUICK_ROUND_SIZE,
  quickRound,
  selectQuickCards,
} from "../../src/core/exercises/quick-round.js";

const now = new Date(2026, 4, 15, 12, 0);

// Deterministic PRNG (LCG) for repeatable tests
function makeRng(seed = 42) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 2 ** 32;
    return s / 2 ** 32;
  };
}

function makeCard(n, { withExample = true, category = "basics" } = {}) {
  return {
    id: `c${n}`,
    category,
    term: `wort${n}`,
    tr: { en: `word${n}` },
    ...(withExample
      ? { example: { text: `Ich mag wort${n} sehr.`, tr: { en: `I like word${n} a lot.` } } }
      : {}),
  };
}

const sampleTables = [
  {
    id: "present",
    kind: "conjugation",
    name: { en: "Present tense" },
    persons: ["ich", "du", "er/sie"],
    verbs: [{ verb: "sein", tr: { en: "to be" }, forms: ["bin", "bist", "ist"] }],
  },
];

describe("selectQuickCards", () => {
  it("mixes up to freshTarget new words with due cards when many cards are due", () => {
    const cards = Array.from({ length: 20 }, (_, i) => makeCard(i + 1));
    const progress = new Map();
    for (let i = 0; i < 14; i++) {
      progress.set(cards[i].id, {
        box: 1,
        due: "2026-05-14",
        seen: 2,
        right: 1,
        wrong: 1,
        lastResult: "right",
      });
    }
    const res = selectQuickCards(cards, progress, now, QUICK_ROUND_SIZE, QUICK_FRESH_TARGET);
    assert.equal(res.cards.length, QUICK_ROUND_SIZE);
    assert.equal(res.due, 14);
    assert.equal(res.fresh, 6);
    const freshIds = new Set(cards.slice(14).map((c) => c.id));
    const pickedFresh = res.cards.filter((c) => freshIds.has(c.id));
    assert.equal(pickedFresh.length, QUICK_FRESH_TARGET);
  });

  it("fills with due cards when fewer than freshTarget new words exist", () => {
    const cards = Array.from({ length: 15 }, (_, i) => makeCard(i + 1));
    const progress = new Map();
    for (let i = 0; i < 14; i++) {
      progress.set(cards[i].id, {
        box: 2,
        due: "2026-05-10",
        seen: 3,
        right: 2,
        wrong: 1,
        lastResult: "right",
      });
    }
    const res = selectQuickCards(cards, progress, now, 12, 3);
    assert.equal(res.cards.length, 12);
    assert.equal(res.cards.filter((c) => c.id === "c15").length, 1);
  });

  it("falls back to soon cards when due and fresh are exhausted, skipping box 5", () => {
    const cards = Array.from({ length: 5 }, (_, i) => makeCard(i + 1));
    const progress = new Map([
      ["c1", { box: 2, due: "2026-05-20", seen: 2, right: 2, wrong: 0, lastResult: "right" }],
      ["c2", { box: 5, due: "2026-06-15", seen: 10, right: 10, wrong: 0, lastResult: "right" }],
      ["c3", { box: 1, due: "2026-05-16", seen: 1, right: 1, wrong: 0, lastResult: "right" }],
    ]);
    const res = selectQuickCards(cards, progress, now, 10, 3);
    // c4, c5 fresh + c3, c1 soon (c2 is box 5 and excluded)
    assert.deepEqual(
      res.cards.map((c) => c.id),
      ["c4", "c5", "c3", "c1"],
    );
  });
});

describe("quickRound", () => {
  it("mixes all five exercise kinds when voice and grammar tables are available", () => {
    const cards = Array.from({ length: 16 }, (_, i) => makeCard(i + 1));
    const progress = new Map([
      ["c1", { box: 3, due: "2026-05-10", seen: 4, right: 4, wrong: 0, lastResult: "right" }],
    ]);
    const items = quickRound({
      cards,
      pool: cards,
      progress,
      from: "en",
      now,
      random: makeRng(7),
      tables: sampleTables,
      hasVoice: true,
    });
    assert.equal(items.length, QUICK_ROUND_SIZE);
    const kinds = new Set(items.map((item) => item.kind));
    assert.deepEqual(kinds, new Set(["listening", "choice", "cloze", "typing", "verb"]));
    // Every card appears at most once
    const cardIds = items.filter((item) => item.card).map((item) => item.card.id);
    assert.equal(new Set(cardIds).size, cardIds.length);
  });

  it("omits listening when hasVoice is false and omits verb when tables are empty", () => {
    const cards = Array.from({ length: 14 }, (_, i) => makeCard(i + 1));
    const items = quickRound({
      cards,
      pool: cards,
      progress: new Map(),
      from: "en",
      now,
      random: makeRng(11),
      tables: [],
      hasVoice: false,
    });
    assert.equal(items.length, QUICK_ROUND_SIZE);
    assert.equal(
      items.some((i) => i.kind === "listening"),
      false,
    );
    assert.equal(
      items.some((i) => i.kind === "verb"),
      false,
    );
    assert.equal(
      items.some((i) => i.kind === "choice"),
      true,
    );
    assert.equal(
      items.some((i) => i.kind === "cloze"),
      true,
    );
    assert.equal(
      items.some((i) => i.kind === "typing"),
      true,
    );
  });

  it("handles cards without examples by spilling cloze slots to other kinds", () => {
    const cards = Array.from({ length: 10 }, (_, i) => makeCard(i + 1, { withExample: false }));
    const items = quickRound({
      cards,
      pool: cards,
      progress: new Map(),
      from: "en",
      now,
      random: makeRng(19),
      tables: [],
      hasVoice: false,
      size: 10,
    });
    assert.equal(items.length, 10);
    assert.equal(
      items.some((i) => i.kind === "cloze"),
      false,
    );
  });

  it("returns empty array when no cards and no tables are available", () => {
    const items = quickRound({
      cards: [],
      pool: [],
      progress: new Map(),
      from: "en",
      now,
      random: makeRng(1),
    });
    assert.deepEqual(items, []);
  });

  it("uses production direction for typing items in box 2+", () => {
    const cards = [makeCard(1, { withExample: false })];
    const progress = new Map([
      ["c1", { box: 2, due: "2026-05-10", seen: 3, right: 3, wrong: 0, lastResult: "right" }],
    ]);
    const items = quickRound({
      cards,
      pool: cards,
      progress,
      from: "en",
      now,
      random: makeRng(1),
      size: 1,
    });
    assert.equal(items.length, 1);
    assert.equal(items[0].kind, "typing");
    assert.equal(items[0].direction, "production");
  });
});
