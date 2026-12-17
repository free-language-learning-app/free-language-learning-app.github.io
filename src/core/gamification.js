// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Daily streak, streak freezes, XP and the daily goal (ARCHITECTURE §9). Pure: `today` is passed in as a local "YYYY-MM-DD".
// The streak is computed from the `days` store on every read instead of being stored, so it can never
// drift from the days that were really learned, and a backup import needs no repair step.

// One freeze is earned per 7 learned days in a row, at most 2 are held (§9)
export const FREEZE_EVERY = 7;
export const MAX_FREEZES = 2;

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const count = (v) => (Number.isInteger(v) && v >= 0 ? v : 0);

// Stored day records may be old or edited by hand: unknown keys are dropped, invalid values fall back
export function normalizeDay(raw) {
  const r = raw && typeof raw === "object" ? raw : {};
  return { xp: count(r.xp), exercises: count(r.exercises), goalReached: r.goalReached === true };
}

// XP per result (§9): right +10, almost +5, a card reviewed without success +2, daily goal +20 once.
// A flashcard rated "knew it" counts as right, "didn't know" as reviewed (D62).
export const XP = Object.freeze({ right: 10, almost: 5, wrong: 2 });
export const GOAL_BONUS = 20;
// XP for the daily goal: about one session of 10 cards with half of them right
export const DAILY_GOAL = 50;
// The goals the learner can pick in settings: a few minutes, one session, two, three
export const DAILY_GOALS = Object.freeze([20, 50, 100, 150]);

const xpFor = (result) => (Object.hasOwn(XP, result) ? XP[result] : 0);

// The bonus comes once per day, when the XP without it first reach the goal; goalReached never goes back
function addXp(day, xp, goal) {
  const next = { ...day, xp: Math.max(0, day.xp + xp) };
  if (!next.goalReached && next.xp >= goal) {
    next.xp += GOAL_BONUS;
    next.goalReached = true;
  }
  return next;
}

// One exercise with its result ("right" | "almost" | "wrong"; anything else gives no XP)
export function addExercise(raw, result = null, goal = DAILY_GOAL) {
  const day = normalizeDay(raw);
  return addXp({ ...day, exercises: day.exercises + 1 }, xpFor(result), goal);
}

// A corrected verdict ("I was right"): the XP difference, no second exercise
export const changeResult = (raw, from, to, goal = DAILY_GOAL) =>
  addXp(normalizeDay(raw), xpFor(to) - xpFor(from), goal);

// For the learn card: XP today, the goal and whether it is reached
export function goalInfo(raw, goal = DAILY_GOAL) {
  const day = normalizeDay(raw);
  return { xp: day.xp, goal, reached: day.goalReached };
}

// Days since the epoch; UTC avoids daylight-saving jumps between two calendar days
function dayNumber(day) {
  const [y, m, d] = day.split("-").map(Number);
  return Date.UTC(y, m - 1, d) / 86_400_000;
}

// Walks the learned days in order; `best` is the longest streak reached on the way (for badges)
function walk(activeDays, end) {
  const days = [...new Set(activeDays)]
    .filter((d) => typeof d === "string" && DAY.test(d))
    .map(dayNumber)
    .filter((n) => Number.isFinite(n) && n <= end)
    .sort((a, b) => a - b);
  const state = { streak: 0, freezes: 0, last: null, best: 0 };
  for (const n of days) {
    bridge(state, n);
    state.streak++;
    if (state.streak % FREEZE_EVERY === 0) state.freezes = Math.min(state.freezes + 1, MAX_FREEZES);
    state.best = Math.max(state.best, state.streak);
    state.last = n;
  }
  return state;
}

// Missed days before `next` are covered by freezes, or the streak starts over
function bridge(state, next) {
  const missed = state.last === null ? 0 : next - state.last - 1;
  if (missed <= state.freezes) state.freezes -= missed;
  else state.streak = state.freezes = 0;
}

// activeDays: days with at least one exercise. The streak only breaks the day after a missed day (§9):
// today without learning yet still shows yesterday's streak. A held freeze covers one missed day.
// Days after `today` (a clock set back) are ignored.
export function streakInfo(activeDays, today) {
  const end = dayNumber(today);
  const state = walk(activeDays, end);
  const learnedToday = state.last === end;
  // Today itself is no missed day yet
  if (state.last !== null && !learnedToday) bridge(state, end);
  return { days: state.streak, freezes: state.freezes, learnedToday };
}

// The longest streak ever, so a streak badge stays earned after the streak breaks
export const bestStreak = (activeDays, today) => walk(activeDays, dayNumber(today)).best;
