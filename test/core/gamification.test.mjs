// Tests for src/core/gamification.js and the `days` helpers in src/core/learner-store.js (ARCHITECTURE §7, §9).
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  addExercise,
  changeResult,
  DAILY_GOAL,
  GOAL_BONUS,
  goalInfo,
  INTENSITY_CARDS,
  isPerfectTest,
  normalizeDay,
  removeExercise,
  sessionSizeFor,
  showDonateHint,
  streakInfo,
  timeOfDay,
  WEEKLY_GOALS,
  weeklyGoalInfo,
  weekRecap,
  XP,
} from "../../src/core/gamification.js";
import {
  loadActiveDays,
  loadDay,
  loadDays,
  recordExercise,
  recordPerfectTest,
  recordResultChange,
  restoreProgress,
  saveProgress,
  undoExercise,
} from "../../src/core/learner-store.js";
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
    newCards: 0,
    goalReached: false,
    night: 0,
    early: 0,
    perfectTests: 0,
  });
  assert.deepEqual(addExercise(undefined), {
    xp: 0,
    exercises: 1,
    newCards: 0,
    goalReached: false,
    night: 0,
    early: 0,
    perfectTests: 0,
  });
  assert.equal(addExercise({ exercises: 4, xp: 20 }).xp, 20);
});

test("recordExercise and loadActiveDays use the local day of now", async () => {
  const storage = createMemoryStorage();
  await recordExercise(storage, new Date(2026, 11, 16, 23, 30));
  await recordExercise(storage, new Date(2026, 11, 16, 8, 0));
  await storage.put("days", "2026-12-15", { exercises: 0 });
  assert.deepEqual(await storage.get("days", "2026-12-16"), {
    xp: 0,
    exercises: 2,
    newCards: 0,
    goalReached: false,
    night: 1,
    early: 0,
    perfectTests: 0,
  });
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
  assert.deepEqual(day, {
    xp: DAILY_GOAL + GOAL_BONUS,
    exercises: 5,
    newCards: 0,
    goalReached: true,
    night: 0,
    early: 0,
    perfectTests: 0,
  });
  day = addExercise(day, "right");
  assert.equal(day.xp, DAILY_GOAL + GOAL_BONUS + XP.right);
  assert.equal(addExercise({ xp: 48 }, "almost", 50).xp, 53 + GOAL_BONUS);
});

test("changeResult adds only the XP difference and never takes the goal back", () => {
  const day = changeResult({ xp: 2, exercises: 1 }, "wrong", "right");
  assert.deepEqual(day, {
    xp: 10,
    exercises: 1,
    newCards: 0,
    goalReached: false,
    night: 0,
    early: 0,
    perfectTests: 0,
  });
  assert.equal(changeResult({ xp: 45, exercises: 5 }, "wrong", "right").goalReached, true);
  const back = changeResult({ xp: 75, exercises: 6, goalReached: true }, "right", "wrong");
  assert.deepEqual(back, {
    xp: 67,
    exercises: 6,
    newCards: 0,
    goalReached: true,
    night: 0,
    early: 0,
    perfectTests: 0,
  });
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
  assert.deepEqual(day, {
    xp: 20 + GOAL_BONUS,
    exercises: 2,
    newCards: 0,
    goalReached: true,
    night: 0,
    early: 0,
    perfectTests: 0,
  });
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
  assert.deepEqual(last, {
    xp: 20,
    exercises: 2,
    newCards: 0,
    goalReached: false,
    night: 0,
    early: 0,
    perfectTests: 0,
  });
  assert.deepEqual(await loadDay(storage, now), last);
});

test("addExercise counts a card rated for the first time as new", () => {
  assert.equal(addExercise(undefined, "right", 50, true).newCards, 1);
  assert.equal(addExercise({ newCards: 3 }, "wrong", 50, false).newCards, 3);
});

test("weekRecap: sums the last 7 days including today, oldest first", () => {
  const days = new Map([
    ["2026-12-10", { xp: 99, exercises: 9, newCards: 9 }], // 8 days ago: outside
    ["2026-12-11", { xp: 10, exercises: 1, newCards: 1 }],
    ["2026-12-15", { xp: 70, exercises: 6, newCards: 4, goalReached: true }],
    ["2026-12-17", { xp: 20, exercises: 2, newCards: 2 }],
    ["2026-12-18", { xp: 50, exercises: 5, newCards: 5 }], // future (clock set back): outside
  ]);
  const recap = weekRecap(days, "2026-12-17");
  assert.equal(recap.xp, 100);
  assert.equal(recap.exercises, 9);
  assert.equal(recap.newCards, 7);
  assert.equal(recap.activeDays, 3);
  assert.equal(recap.goalDays, 1);
  assert.deepEqual(
    recap.days.map((d) => d.day),
    ["2026-12-11", "2026-12-12", "2026-12-13", "2026-12-14", "2026-12-15", "2026-12-16", "2026-12-17"],
  );
  assert.deepEqual(recap.days[4], { day: "2026-12-15", xp: 70, active: true, goalReached: true });
});

test("weekRecap: across a month boundary, from a plain object, nothing learned", () => {
  const recap = weekRecap({ "2026-11-28": { exercises: 1, xp: 2 } }, "2026-12-02");
  assert.equal(recap.days[0].day, "2026-11-26");
  assert.equal(recap.activeDays, 1);
  assert.equal(weekRecap(new Map(), "2026-12-02").activeDays, 0);
});

test("recordExercise with isNew feeds loadDays", async () => {
  const storage = createMemoryStorage();
  const now = new Date(2026, 11, 17, 9, 0);
  await recordExercise(storage, now, "right", 50, true);
  await recordExercise(storage, now, "right", 50, false);
  const days = await loadDays(storage);
  assert.equal(days.get("2026-12-17").newCards, 1);
  assert.equal(weekRecap(days, "2026-12-17").newCards, 1);
});

test("showDonateHint: only from a 30-day streak, then at most once every 90 days (§14)", () => {
  assert.equal(showDonateHint(0, null, "2026-12-17"), false);
  assert.equal(showDonateHint(29, null, "2026-12-17"), false);
  assert.equal(showDonateHint(30, null, "2026-12-17"), true);
  assert.equal(showDonateHint(120, "2026-12-17", "2026-12-17"), false);
  assert.equal(showDonateHint(120, "2026-09-19", "2026-12-17"), false); // 89 days
  assert.equal(showDonateHint(120, "2026-09-18", "2026-12-17"), true); // 90 days
  // A clock set back must not bring the hint back early
  assert.equal(showDonateHint(120, "2027-03-01", "2026-12-17"), false);
  assert.equal(showDonateHint(undefined, null, "2026-12-17"), false);
});

test("timeOfDay: night from 22:00 to 04:59, early from 05:00 to 06:59", () => {
  assert.deepEqual([21, 22, 23, 0, 4, 5, 6, 7, 12].map(timeOfDay), [
    null,
    "night",
    "night",
    "night",
    "night",
    "early",
    "early",
    null,
    null,
  ]);
  assert.equal(timeOfDay(null), null);
  assert.equal(timeOfDay(24), null);
  assert.equal(timeOfDay(5.5), null);
});

test("addExercise counts night and early exercises by the hour passed in", () => {
  let day = addExercise(null, "right", DAILY_GOAL, false, 23);
  day = addExercise(day, "right", DAILY_GOAL, false, 6);
  day = addExercise(day, "right", DAILY_GOAL, false, 14);
  assert.equal(day.night, 1);
  assert.equal(day.early, 1);
  assert.equal(day.exercises, 3);
});

test("isPerfectTest: at least 5 cards, all right", () => {
  assert.equal(isPerfectTest({ right: 5, almost: 0, wrong: 0 }), true);
  assert.equal(isPerfectTest({ right: 4, almost: 0, wrong: 0 }), false);
  assert.equal(isPerfectTest({ right: 9, almost: 1, wrong: 0 }), false);
  assert.equal(isPerfectTest({ right: 9, almost: 0, wrong: 1 }), false);
  assert.equal(isPerfectTest(null), false);
});

test("recordPerfectTest adds to today's record and keeps the rest", async () => {
  const storage = createMemoryStorage();
  const now = new Date(2026, 11, 17, 6, 30);
  await recordExercise(storage, now, "right");
  const day = await recordPerfectTest(storage, now);
  assert.equal(day.perfectTests, 1);
  assert.equal(day.early, 1);
  assert.equal(day.xp, XP.right);
});

test("removeExercise takes one exercise back, the goal bonus stays", () => {
  const done = addExercise(undefined, "right", 10, true, 23);
  assert.equal(done.goalReached, true);
  const back = removeExercise(done, "right", true, 23);
  assert.equal(back.exercises, 0);
  assert.equal(back.newCards, 0);
  assert.equal(back.night, 0);
  assert.equal(back.xp, GOAL_BONUS);
  assert.equal(back.goalReached, true);
  // Redoing it gives no second bonus
  assert.equal(addExercise(back, "right", 10, true, 23).xp, GOAL_BONUS + XP.right);
  // Never below zero
  assert.deepEqual(removeExercise(undefined, "wrong", true, 5), normalizeDay(undefined));
});

test("undoExercise changes the day of the exercise; restoreProgress puts back or deletes", async () => {
  const storage = createMemoryStorage();
  const at = new Date(2026, 11, 16, 12, 0);
  await recordExercise(storage, at, "wrong", DAILY_GOAL, true);
  const day = await undoExercise(storage, at, "wrong", true);
  assert.equal(day.exercises, 0);
  assert.equal(day.xp, 0);
  await saveProgress(storage, "es", "c1", { box: 1 });
  await restoreProgress(storage, "es", "c1", null);
  assert.equal(await storage.get("progress", "es/c1"), undefined);
  await restoreProgress(storage, "es", "c1", { box: 2 });
  assert.deepEqual(await storage.get("progress", "es/c1"), { box: 2 });
});

test("weeklyGoalInfo: rolling 7 days, off/invalid returns null, reached at goal", () => {
  const today = "2026-12-20";
  const days = new Map([
    ["2026-12-13", { exercises: 5, xp: 40 }], // 7 days ago: outside the 7-day window (Dec 14..20)
    ["2026-12-14", { exercises: 1, xp: 10 }],
    ["2026-12-16", { exercises: 0, xp: 0 }], // zero exercises does not count
    ["2026-12-18", { exercises: 3, xp: 20 }],
    ["2026-12-20", { exercises: 2, xp: 20 }],
  ]);
  assert.equal(weeklyGoalInfo(days, today, null), null);
  assert.equal(weeklyGoalInfo(days, today, 2), null);
  assert.equal(weeklyGoalInfo(days, today, 7), null);
  assert.deepEqual(weeklyGoalInfo(days, today, 4), { days: 3, goal: 4, reached: false });
  assert.deepEqual(weeklyGoalInfo(days, today, 3), { days: 3, goal: 3, reached: true });
  assert.deepEqual(weeklyGoalInfo(Object.fromEntries(days), today, 3), {
    days: 3,
    goal: 3,
    reached: true,
  });
  assert.deepEqual(weeklyGoalInfo(new Map(), today, WEEKLY_GOALS[0]), {
    days: 0,
    goal: WEEKLY_GOALS[0],
    reached: false,
  });
});

test("sessionSizeFor: light 5, normal 15, ambitious 30, invalid falls back to normal", () => {
  assert.equal(sessionSizeFor("light"), 5);
  assert.equal(sessionSizeFor("normal"), 15);
  assert.equal(sessionSizeFor("ambitious"), 30);
  assert.equal(sessionSizeFor("light"), INTENSITY_CARDS.light);
  for (const bad of [null, undefined, "", "extreme", "toString", 15]) {
    assert.equal(sessionSizeFor(bad), 15);
  }
});
