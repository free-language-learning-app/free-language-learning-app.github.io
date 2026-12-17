// Tests for src/core/celebrations.js (ARCHITECTURE §9, D70).
import assert from "node:assert/strict";
import { test } from "node:test";
import { celebrationSnapshot, celebrations } from "../../src/core/celebrations.js";

const card = (id, level) => ({ id, level, tr: { de: id } });
const pack = {
  levels: ["A1", "A2"],
  categories: [
    { id: "food", emoji: "🍎", cards: [card("f1", "A1"), card("f2", "A1"), card("f3", "A2")] },
    { id: "travel", emoji: "🚆", cards: [card("t1", "A1")] },
  ],
};
const state = (right) => ({ box: 1, seen: 1, right, wrong: right ? 0 : 1 });
const snap = (progress, goal = false) =>
  celebrationSnapshot(pack, "de", progress, { goalReached: goal }, ["★"]);

test("nothing changed → nothing to celebrate", () => {
  const progress = new Map([["f1", state(1)]]);
  assert.deepEqual(celebrations(snap(progress), snap(progress)), []);
});

test("first word met → rank 1; a finished slot → its sticker; goal reached → goal", () => {
  const before = snap(new Map());
  const after = snap(new Map([["t1", state(1)]]), true);
  assert.deepEqual(celebrations(before, after), [
    { kind: "rank", rank: 1 },
    { kind: "sticker", category: "travel", level: "A1", sticker: "★" },
    { kind: "goal" },
  ]);
});

test("a wrong answer meets a word but earns no sticker", () => {
  const out = celebrations(snap(new Map()), snap(new Map([["f1", state(0)]])));
  assert.deepEqual(out, [{ kind: "rank", rank: 1 }]);
});

test("stickers already earned and a goal already reached are not celebrated again", () => {
  const progress = new Map([["t1", state(1)]]);
  const before = snap(progress, true);
  const after = snap(new Map([...progress, ["f1", state(1)]]), true);
  assert.deepEqual(celebrations(before, after), []);
});

test("the snapshot is a copy: changing the progress map later doesn't change it", () => {
  const progress = new Map();
  const before = snap(progress);
  progress.set("t1", state(1));
  assert.equal(before.rank, 0);
  assert.equal(before.stickers.size, 0);
});

test("going down (another day, an import) celebrates nothing; missing snapshots are safe", () => {
  const high = snap(new Map([["t1", state(1)]]), true);
  assert.deepEqual(celebrations(high, snap(new Map())), []);
  assert.deepEqual(celebrations(null, high), []);
  assert.equal(celebrationSnapshot(pack, "de", new Map(), null).goal, false);
});
