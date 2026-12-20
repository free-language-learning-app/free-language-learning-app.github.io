// Tests for src/core/progress-stats.js (the progress view)
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  courseStats,
  dayTotals,
  dueForecast,
  FORECAST_DAYS,
  hardCards,
} from "../../src/core/progress-stats.js";

const card = (over = {}) => ({
  box: 1,
  due: "2026-12-21",
  seen: 1,
  right: 1,
  wrong: 0,
  lastResult: "right",
  ...over,
});

test("dueForecast: overdue counts for today, later days by date, beyond the window is left out", () => {
  const progress = new Map([
    ["a", card({ due: "2026-12-01" })],
    ["b", card({ due: "2026-12-20" })],
    ["c", card({ due: "2026-12-22" })],
    ["d", card({ due: "2027-01-31" })],
    ["e", card({ due: null })],
    ["f", "broken"],
  ]);
  const out = dueForecast(progress, "2026-12-20");
  assert.equal(out.length, FORECAST_DAYS);
  assert.deepEqual(out[0], { day: "2026-12-20", count: 2 });
  assert.deepEqual(out[2], { day: "2026-12-22", count: 1 });
  assert.equal(out.at(-1).day, "2026-12-26");
  assert.equal(
    out.reduce((n, d) => n + d.count, 0),
    3,
  );
});

test("dueForecast: crosses the year and takes a plain object", () => {
  const out = dueForecast({ a: card({ due: "2027-01-01" }) }, "2026-12-30", 3);
  assert.deepEqual(out, [
    { day: "2026-12-30", count: 0 },
    { day: "2026-12-31", count: 0 },
    { day: "2027-01-01", count: 1 },
  ]);
});

test("hardCards: missed at least as often as right, or missed last; worst first; limited", () => {
  const progress = new Map([
    ["easy", card({ right: 5, wrong: 1 })],
    ["last-miss", card({ right: 5, wrong: 1, lastResult: "wrong" })],
    ["even", card({ right: 2, wrong: 2, box: 2 })],
    ["bad", card({ right: 0, wrong: 4, box: 0 })],
    ["never-missed", card({ right: 0, wrong: 0, lastResult: null })],
  ]);
  assert.deepEqual(
    hardCards(progress).map((c) => c.cardId),
    ["bad", "even", "last-miss"],
  );
  assert.deepEqual(hardCards(progress, 1), [{ cardId: "bad", wrong: 4, right: 0, box: 0 }]);
  assert.deepEqual(hardCards(new Map()), []);
});

test("courseStats: boxes, learned, mastered and accuracy", () => {
  const progress = new Map([
    ["a", card({ box: 5, right: 3, wrong: 1 })],
    ["b", card({ box: 0, seen: 0, right: 0, wrong: 0 })],
    ["c", card({ box: 2, right: 0, wrong: 0 })],
  ]);
  assert.deepEqual(courseStats(progress), {
    boxes: [1, 0, 1, 0, 0, 1],
    learned: 2,
    mastered: 1,
    accuracy: 75,
  });
  assert.equal(courseStats(new Map()).accuracy, null);
});

test("dayTotals: sums over all days, broken records count as empty", () => {
  const days = new Map([
    ["2026-12-19", { xp: 70, exercises: 6, goalReached: true }],
    ["2026-12-20", { xp: 10, exercises: 1 }],
    ["2026-12-18", { xp: -5, exercises: "x" }],
  ]);
  assert.deepEqual(dayTotals(days), { xp: 80, exercises: 7, activeDays: 2, goalDays: 1 });
  assert.deepEqual(dayTotals(null), { xp: 0, exercises: 0, activeDays: 0, goalDays: 0 });
});
