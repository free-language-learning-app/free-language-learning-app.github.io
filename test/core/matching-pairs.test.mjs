// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  checkPair,
  elapsedSeconds,
  formatDuration,
  isNewBest,
  MATCH_MIN_PAIRS,
  MATCH_PAIRS,
  matchingRound,
} from "../../src/core/exercises/matching-pairs.js";
import {
  loadCourseLevel,
  loadMatchBest,
  saveCourseLevel,
  saveMatchBest,
} from "../../src/core/learner-store.js";
import { createMemoryStorage } from "../../src/core/storage/memory.js";

const card = (id, term, en) => ({ id, term, tr: { en } });

const seeded = (seed) => {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x1_0000_0000;
  };
};

describe("matchingRound", () => {
  it("builds a 6-pair board with shuffled columns that do not align identically", () => {
    const cards = [
      card("c1", "hola", "hello"),
      card("c2", "adiós", "goodbye"),
      card("c3", "agua", "water"),
      card("c4", "pan", "bread"),
      card("c5", "sol", "sun"),
      card("c6", "luna", "moon"),
      card("c7", "casa", "house"),
    ];
    const board = matchingRound(cards, "en", seeded(42));
    assert.ok(board);
    assert.equal(board.pairs.length, MATCH_PAIRS);
    assert.equal(board.left.length, MATCH_PAIRS);
    assert.equal(board.right.length, MATCH_PAIRS);
    assert.ok(board.left.some((item, i) => item.id !== board.right[i].id));
    assert.deepEqual(new Set(board.left.map((x) => x.id)), new Set(board.right.map((x) => x.id)));
  });

  it("forces a swap even when rng always returns 0.99", () => {
    const cards = [card("c1", "uno", "one"), card("c2", "dos", "two"), card("c3", "tres", "three")];
    const board = matchingRound(cards, "en", () => 0.99);
    assert.ok(board);
    assert.equal(board.pairs.length, MATCH_MIN_PAIRS);
    assert.ok(board.left.some((item, i) => item.id !== board.right[i].id));
  });

  it("skips duplicate terms, overlapping synonyms, and cards without translation", () => {
    const cards = [
      card("c1", "hola", ["hello", "hi"]),
      card("c2", "buenas", ["hi", "greetings"]), // shares "hi" with c1 → skipped
      card("c3", "HOLA", "hey"), // duplicate term case-insensitively → skipped
      card("c4", "agua", ""), // empty translation → skipped
      card("c5", "pan", "bread"),
      card("c6", "sol", "sun"),
    ];
    const board = matchingRound(cards, "en", seeded(7));
    assert.ok(board);
    assert.deepEqual(
      board.pairs.map((p) => p.id),
      ["c1", "c5", "c6"],
    );
    assert.equal(board.pairs[0].translation, "hello");
  });

  it("returns null when fewer than MATCH_MIN_PAIRS distinct pairs exist", () => {
    const cards = [card("c1", "hola", "hello"), card("c2", "adiós", "goodbye")];
    assert.equal(matchingRound(cards, "en", seeded(1)), null);
    assert.equal(matchingRound([], "en", seeded(1)), null);
  });
});

describe("checkPair, duration and personal best", () => {
  it("checks pair ids strictly", () => {
    assert.equal(checkPair("c1", "c1"), true);
    assert.equal(checkPair("c1", "c2"), false);
    assert.equal(checkPair("", ""), false);
    assert.equal(checkPair(null, null), false);
  });

  it("rounds elapsed milliseconds to at least 1 second and formats calmly", () => {
    assert.equal(elapsedSeconds(0), 1);
    assert.equal(elapsedSeconds(400), 1);
    assert.equal(elapsedSeconds(14_400), 14);
    assert.equal(elapsedSeconds(14_600), 15);
    assert.equal(formatDuration(9), "9 s");
    assert.equal(formatDuration(59), "59 s");
    assert.equal(formatDuration(60), "1:00");
    assert.equal(formatDuration(65), "1:05");
  });

  it("recognizes a new personal best only on full boards", () => {
    assert.equal(isNewBest(18, null, MATCH_PAIRS), true);
    assert.equal(isNewBest(17, 18, MATCH_PAIRS), true);
    assert.equal(isNewBest(18, 18, MATCH_PAIRS), false);
    assert.equal(isNewBest(20, 18, MATCH_PAIRS), false);
    assert.equal(isNewBest(10, null, MATCH_PAIRS - 1), false);
  });

  it("persists matchBestSec on the course record without losing level", async () => {
    const storage = createMemoryStorage();
    const now = new Date("2026-12-20T10:00:00Z");
    await saveCourseLevel(storage, "es", "A1", now);
    assert.equal(await loadMatchBest(storage, "es"), null);
    await saveMatchBest(storage, "es", 24, now);
    assert.equal(await loadMatchBest(storage, "es"), 24);
    assert.equal(await loadCourseLevel(storage, "es"), "A1");
    await assert.rejects(() => saveMatchBest(storage, "es", 0, now), RangeError);
  });
});
