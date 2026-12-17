// Tests for src/core/gamification.js and the `days` helpers in src/core/learner-store.js (ARCHITECTURE §7, §9).
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  addExercise,
  changeResult,
  DAILY_GOAL,
  GOAL_BONUS,
  goalInfo,
  normalizeDay,
  streakInfo,
  XP,
} from "../../src/core/gamification.js";
import { loadActiveDays, loadDay, recordExercise, recordResultChange } from "../../src/core/learner-store.js";
import { addDays } from "../../src/core/leitner.js";
import { createMemoryStorage } from "../../src/core/storage/memory.js";

const TODAY = "2026-12-16";
// n consecutive days ending `offset` days before TODAY
const run = (n, offset = 0) => Array.from({ length: n }, (_, i) => addDays(TODAY, -offset - i));

test("streakInfo: nothing learned → no streak", () => {
  assert.deepEqual(streakInfo([], TODAY), { days: 0, freezes: 0, learnedToday: false });
});

test("streakInfo: consecutive days up to today", () => {
  assert.deepEqual(streakInfo(run(3), TODAY), { days: 3, freezes: 0, learnedToday: true });
});

test("streakInfo: today not learned yet keeps yesterday's streak", () => {
  assert.deepEqual(streakInfo(run(3, 1), TODAY), { days: 3, freezes: 0, learnedToday: false });
});

test("streakInfo: a missed day without a freeze breaks the streak", () => {
  assert.equal(streakInfo(run(3, 2), TODAY).days, 0);
  assert.equal(streakInfo([...run(2), ...run(4, 3)], TODAY).days, 2);
});

test("streakInfo: a freeze per 7 days, at most 2 held", () => {
  assert.equal(streakInfo(run(7), TODAY).freezes, 1);
  assert.equal(streakInfo(run(14), TODAY).freezes, 2);
  assert.equal(streakInfo(run(21), TODAY).freezes, 2);
});

test("streakInfo: a freeze covers one missed day and is used up", () => {
  // 7 days, one missed day, then today
  assert.deepEqual(streakInfo([TODAY, ...run(7, 2)], TODAY), { days: 8, freezes: 0, learnedToday: true });
  // missed yesterday, today not learned yet: the freeze is spent, the streak holds
  assert.deepEqual(streakInfo(run(7, 2), TODAY), { days: 7, freezes: 0, learnedToday: false });
  // two missed days with one freeze: gone
  assert.equal(streakInfo([TODAY, ...run(7, 3)], TODAY).days, 1);
  // two freezes cover two missed days
  assert.equal(streakInfo([TODAY, ...run(14, 3)], TODAY).days, 15);
});

test("streakInfo: duplicates, junk and future days are ignored", () => {
  const days = [...run(2), TODAY, "2027-01-05", "nope", 42, null];
  assert.deepEqual(streakInfo(days, TODAY), { days: 2, freezes: 0, learnedToday: true });
});

test("streakInfo: across a month and year boundary", () => {
  assert.equal(streakInfo(["2026-12-30", "2026-12-31", "2027-01-01"], "2027-01-01").days, 3);
});

test("normalizeDay and addExercise", () => {
  assert.deepEqual(normalizeDay({ xp: -1, exercises: 2.5, goalReached: "yes", extra: 1 }), {
    xp: 0,
    exercises: 0,
    goalReached: false,
  });
  assert.deepEqual(addExercise(undefined), { xp: 0, exercises: 1, goalReached: false });
  assert.equal(addExercise({ exercises: 4, xp: 20 }).xp, 20);
});

test("recordExercise and loadActiveDays use the local day of now", async () => {
  const storage = createMemoryStorage();
  await recordExercise(storage, new Date(2026, 11, 16, 23, 30));
  await recordExercise(storage, new Date(2026, 11, 16, 8, 0));
  await storage.put("days", "2026-12-15", { exercises: 0 });
  assert.deepEqual(await storage.get("days", "2026-12-16"), { xp: 0, exercises: 2, goalReached: false });
  assert.deepEqual(await loadActiveDays(storage), ["2026-12-16"]);
});

test("addExercise gives XP per result and the goal bonus once", () => {
  assert.equal(addExercise(null, "right").xp, XP.right);
  assert.equal(addExercise(null, "almost").xp, XP.almost);
  assert.equal(addExercise(null, "wrong").xp, XP.wrong);
  assert.equal(addExercise(null, "bogus").xp, 0);
  let day = null;
  for (let i = 0; i < DAILY_GOAL / XP.right - 1; i++) day = addExercise(day, "right");
  assert.equal(day.goalReached, false);
  day = addExercise(day, "right");
  assert.deepEqual(day, { xp: DAILY_GOAL + GOAL_BONUS, exercises: 5, goalReached: true });
  day = addExercise(day, "right");
  assert.equal(day.xp, DAILY_GOAL + GOAL_BONUS + XP.right);
  assert.equal(addExercise({ xp: 48 }, "almost", 50).xp, 53 + GOAL_BONUS);
});

test("changeResult adds only the XP difference and never takes the goal back", () => {
  const day = changeResult({ xp: 2, exercises: 1 }, "wrong", "right");
  assert.deepEqual(day, { xp: 10, exercises: 1, goalReached: false });
  assert.equal(changeResult({ xp: 45, exercises: 5 }, "wrong", "right").goalReached, true);
  const back = changeResult({ xp: 75, exercises: 6, goalReached: true }, "right", "wrong");
  assert.deepEqual(back, { xp: 67, exercises: 6, goalReached: true });
  assert.equal(changeResult({ xp: 1 }, "right", "wrong").xp, 0);
});

test("goalInfo", () => {
  assert.deepEqual(goalInfo(undefined), { xp: 0, goal: DAILY_GOAL, reached: false });
  assert.deepEqual(goalInfo({ xp: 70, goalReached: true }, 50), { xp: 70, goal: 50, reached: true });
});

test("a chosen daily goal: bonus at that goal, stored via recordExercise", async () => {
  assert.equal(addExercise({ xp: 10, exercises: 1 }, "right", 20).goalReached, true);
  assert.equal(addExercise({ xp: 40, exercises: 4 }, "right", 100).goalReached, false);
  assert.equal(changeResult({ xp: 92, exercises: 9 }, "wrong", "right", 100).goalReached, true);
  const storage = createMemoryStorage();
  const now = new Date(2026, 11, 17, 9, 0);
  await recordExercise(storage, now, "right", 20);
  const day = await recordExercise(storage, now, "right", 20);
  assert.deepEqual(day, { xp: 20 + GOAL_BONUS, exercises: 2, goalReached: true });
  assert.equal((await recordResultChange(storage, now, "right", "wrong", 150)).goalReached, true);
});

test("quick ratings are written one after the other, no XP is lost", async () => {
  const storage = createMemoryStorage();
  const now = new Date(2026, 11, 16, 12, 0);
  const writes = [
    recordExercise(storage, now, "right"),
    recordExercise(storage, now, "wrong"),
    recordResultChange(storage, now, "wrong", "right"),
  ];
  const last = (await Promise.all(writes)).at(-1);
  assert.deepEqual(last, { xp: 20, exercises: 2, goalReached: false });
  assert.deepEqual(await loadDay(storage, now), last);
});
