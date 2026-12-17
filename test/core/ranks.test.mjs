// Tests for src/core/ranks.js (ARCHITECTURE §9, D68).
import assert from "node:assert/strict";
import { test } from "node:test";
import { RANKS, rankInfo, rankName } from "../../src/core/ranks.js";

const progress = (seen, unseen = 0) =>
  new Map([
    ...Array.from({ length: seen }, (_, i) => [`c${i}`, { box: 0, seen: 1 }]),
    ...Array.from({ length: unseen }, (_, i) => [`u${i}`, { box: 0, seen: 0 }]),
  ]);

test("nothing met yet is rank 0 with the first word to go", () => {
  assert.deepEqual(rankInfo(new Map()), { rank: 0, met: 0, toNext: 1 });
  assert.deepEqual(rankInfo(progress(0, 3)), { rank: 0, met: 0, toNext: 1 });
  assert.deepEqual(rankInfo(null), { rank: 0, met: 0, toNext: 1 });
});

test("ranks rise at each threshold, only rated cards count", () => {
  assert.deepEqual(rankInfo(progress(1, 5)), { rank: 1, met: 1, toNext: RANKS[1] - 1 });
  assert.equal(rankInfo(progress(RANKS[1] - 1)).rank, 1);
  assert.equal(rankInfo(progress(RANKS[1])).rank, 2);
  assert.equal(rankInfo(progress(RANKS[2])).toNext, RANKS[3] - RANKS[2]);
});

test("the top rank has nothing left to reach", () => {
  const top = rankInfo(progress(RANKS.at(-1) + 3));
  assert.deepEqual(top, { rank: RANKS.length, met: RANKS.at(-1) + 3, toNext: 0 });
});

test("a box going down never lowers the rank", () => {
  const p = progress(RANKS[1]);
  for (const s of p.values()) s.box = 0;
  assert.equal(rankInfo(p).rank, 2);
});

test("a plain array of states works too", () => {
  assert.equal(rankInfo([{ seen: 2 }, { seen: 0 }, null]).met, 1);
});

test("rank names come from the design, else from the UI pack, one by one", () => {
  const t = (key) => `[${key}]`;
  const texts = { ranks: ["Tapas Tourist", ""] };
  assert.equal(rankName(t, texts, 1), "Tapas Tourist");
  assert.equal(rankName(t, texts, 2), "[rank.r2]");
  assert.equal(rankName(t, texts, 3), "[rank.r3]");
  assert.equal(rankName(t, {}, 1), "[rank.r1]");
  assert.equal(rankName(t, null, 1), "[rank.r1]");
});
