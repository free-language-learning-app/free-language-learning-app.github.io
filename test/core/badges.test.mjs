// Tests for src/core/badges.js, bestStreak() and loadAllProgress() (ARCHITECTURE §9).
import assert from "node:assert/strict";
import { test } from "node:test";
import { BADGES, badgeList, badgeStats } from "../../src/core/badges.js";
import { bestStreak } from "../../src/core/gamification.js";
import { loadAllProgress, saveProgress } from "../../src/core/learner-store.js";
import { addDays, MAX_BOX } from "../../src/core/leitner.js";
import { createMemoryStorage } from "../../src/core/storage/memory.js";

const TODAY = "2026-12-16";
const run = (n, offset = 0) => Array.from({ length: n }, (_, i) => addDays(TODAY, -offset - i));
const card = (packId, box, seen = 1) => ({ packId, state: { box, seen } });
const earned = (stats) =>
  badgeList(stats)
    .filter((b) => b.earned)
    .map((b) => b.id);

test("BADGES: unique ids that fit the UI key pattern", () => {
  const ids = BADGES.map((b) => b.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ids) assert.match(id, /^[a-z][a-zA-Z0-9]*$/);
});

test("badgeStats: nothing learned → all zero, no badge", () => {
  const stats = badgeStats([], [], TODAY);
  assert.deepEqual(stats, {
    cards: 0,
    mastered: 0,
    courses: 0,
    bestStreak: 0,
    night: 0,
    early: 0,
    perfectTests: 0,
  });
  assert.deepEqual(earned(stats), []);
  assert.equal(badgeList(stats).length, BADGES.length);
});

test("badgeStats: unseen cards do not count, mastered = last box, courses across packs", () => {
  const progress = [card("es", MAX_BOX), card("es", MAX_BOX - 1), card("es", MAX_BOX, 0), card("en", 0)];
  assert.deepEqual(badgeStats(progress, [], TODAY), {
    cards: 3,
    mastered: 1,
    courses: 2,
    bestStreak: 0,
    night: 0,
    early: 0,
    perfectTests: 0,
  });
});

test("badgeList: thresholds are inclusive", () => {
  assert.deepEqual(earned({ cards: 1, mastered: 10, courses: 1, bestStreak: 7 }), [
    "firstCard",
    "mastered10",
    "streak7",
  ]);
  assert.deepEqual(earned({ cards: 1, mastered: 9, courses: 2, bestStreak: 6 }), ["firstCard", "polyglot"]);
  assert.deepEqual(earned(null), []);
});

test("bestStreak: a broken streak keeps its record", () => {
  assert.equal(bestStreak([...run(2), ...run(5, 10)], TODAY), 5);
  assert.equal(bestStreak(run(3), TODAY), 3);
  assert.equal(bestStreak([], TODAY), 0);
});

test("bestStreak: freezes bridge a gap, days after today are ignored", () => {
  // 7 days earn a freeze that covers one missed day, then 2 more days
  assert.equal(bestStreak([...run(2), ...run(7, 3)], TODAY), 9);
  assert.equal(bestStreak([addDays(TODAY, 1), addDays(TODAY, 2)], TODAY), 0);
});

test("loadAllProgress: all packs, invalid keys and values dropped", async () => {
  const storage = createMemoryStorage();
  await saveProgress(storage, "es", "hola", { box: 5, seen: 3 });
  await saveProgress(storage, "en", "hello", { box: 1, seen: 1 });
  await storage.put("progress", "no-slash", { box: 1, seen: 1 });
  await storage.put("progress", "/x", { box: 1, seen: 1 });
  await storage.put("progress", "es/bad", "nonsense");
  const all = await loadAllProgress(storage);
  assert.deepEqual(all.map((p) => p.packId).sort(), ["en", "es"]);
  assert.equal(all.find((p) => p.packId === "es").state.box, 5);
});

test("badgeStats: event counters are summed over all day records, Map or object", () => {
  const days = new Map([
    ["2026-12-15", { exercises: 3, night: 2 }],
    ["2026-12-16", { exercises: 1, early: 1, perfectTests: 1 }],
    ["2026-12-14", { night: -4, perfectTests: "x" }],
  ]);
  const stats = badgeStats([], [], TODAY, days);
  assert.deepEqual([stats.night, stats.early, stats.perfectTests], [2, 1, 1]);
  assert.deepEqual(badgeStats([], [], TODAY, Object.fromEntries(days)), stats);
  assert.deepEqual(earned(stats), ["nightOwl", "earlyBird", "perfectTest"]);
});
