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
  return {
    xp: count(r.xp),
    exercises: count(r.exercises),
    newCards: count(r.newCards),
    goalReached: r.goalReached === true,
    // Event counters for the event badges (D67)
    night: count(r.night),
    early: count(r.early),
    perfectTests: count(r.perfectTests),
  };
}

// Event badges (D67): an exercise from 22:00 to 04:59 local time counts as night, from 05:00 to 06:59
// as early. Only the hour is stored, as a counter, never a timestamp.
export const NIGHT_FROM = 22;
export const EARLY_FROM = 5;
export const EARLY_UNTIL = 7;
export function timeOfDay(hour) {
  if (!Number.isInteger(hour) || hour < 0 || hour > 23) return null;
  if (hour >= NIGHT_FROM || hour < EARLY_FROM) return "night";
  return hour < EARLY_UNTIL ? "early" : null;
}

// A test round is perfect when every answer was right at the end (after "I was right") and it had at
// least PERFECT_TEST_MIN cards, so a round of one card is no trophy. tally: { right, almost, wrong }
export const PERFECT_TEST_MIN = 5;
export const isPerfectTest = (tally) =>
  count(tally?.right) >= PERFECT_TEST_MIN && count(tally?.almost) === 0 && count(tally?.wrong) === 0;

export function addPerfectTest(raw) {
  const day = normalizeDay(raw);
  return { ...day, perfectTests: day.perfectTests + 1 };
}

// XP per result (§9): right +10, almost +5, a card reviewed without success +2, daily goal +20 once.
// A flashcard rated "knew it" counts as right, "didn't know" as reviewed (D62).
export const XP = Object.freeze({ right: 10, almost: 5, wrong: 2 });
export const GOAL_BONUS = 20;
// XP for the daily goal: about one session of 10 cards with half of them right
export const DAILY_GOAL = 50;
// The goals the learner can pick in settings: a few minutes, one session, two, three
export const DAILY_GOALS = Object.freeze([20, 50, 100, 150]);
// Optional weekly goal (active study days in the last 7 days, alongside the daily streak)
export const WEEKLY_GOALS = Object.freeze([3, 4, 5, 6]);
// Daily intensity levels: cards per flashcard/test session (light, normal, ambitious)
export const INTENSITY_CARDS = Object.freeze({ light: 5, normal: 15, ambitious: 30 });
export const INTENSITIES = Object.freeze(Object.keys(INTENSITY_CARDS));
export const DEFAULT_INTENSITY = "normal";

export const sessionSizeFor = (intensity) =>
  Object.hasOwn(INTENSITY_CARDS, intensity) ? INTENSITY_CARDS[intensity] : INTENSITY_CARDS[DEFAULT_INTENSITY];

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

// One exercise with its result ("right" | "almost" | "wrong"; anything else gives no XP).
// isNew: the card was rated for the first time, for "new words this week" (weekRecap).
// hour: the local hour of the exercise (0–23), for the night and early counters; null = none
export function addExercise(raw, result = null, goal = DAILY_GOAL, isNew = false, hour = null) {
  const day = normalizeDay(raw);
  const next = { ...day, exercises: day.exercises + 1, newCards: day.newCards + (isNew ? 1 : 0) };
  const when = timeOfDay(hour);
  if (when) next[when]++;
  return addXp(next, xpFor(result), goal);
}

// Takes one addExercise() back (a flashcard rating undone by swiping down): same arguments as the
// exercise had. The daily-goal bonus and goalReached stay, so taking back and redoing never pays twice.
export function removeExercise(raw, result = null, isNew = false, hour = null) {
  const day = normalizeDay(raw);
  const next = {
    ...day,
    exercises: Math.max(0, day.exercises - 1),
    newCards: Math.max(0, day.newCards - (isNew ? 1 : 0)),
    xp: Math.max(0, day.xp - xpFor(result)),
  };
  const when = timeOfDay(hour);
  if (when) next[when] = Math.max(0, next[when] - 1);
  return next;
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

// Donation hint (§14): only after a big milestone, at most once every DONATE_PAUSE days
export const DONATE_STREAK = 30;
export const DONATE_PAUSE = 90;

// streakDays: streakInfo().days; dismissed: the day the learner last closed the hint, or null.
// A dismissal "after" today (a clock set back) keeps the hint away rather than showing it twice.
export function showDonateHint(streakDays, dismissed, today) {
  if (!(streakDays >= DONATE_STREAK)) return false;
  return dismissed === null || dayNumber(today) - dayNumber(dismissed) >= DONATE_PAUSE;
}

// The local day `offset` days before `day` ("YYYY-MM-DD"), in UTC like dayNumber()
function dayBefore(day, offset) {
  const date = new Date((dayNumber(day) - offset) * 86_400_000);
  return date.toISOString().slice(0, 10);
}

export const RECAP_DAYS = 7;

// The weekly recap (§9): the last 7 days up to and including today, rolling, so no locale decides
// when a week starts. days: Map or plain object "YYYY-MM-DD" → day record (raw). Returns the sums and
// one entry per day, oldest first, for a small bar row.
export function weekRecap(days, today) {
  const get = (d) => normalizeDay(days instanceof Map ? days.get(d) : days?.[d]);
  const out = { xp: 0, exercises: 0, newCards: 0, activeDays: 0, goalDays: 0, days: [] };
  for (let i = RECAP_DAYS - 1; i >= 0; i--) {
    const day = dayBefore(today, i);
    const r = get(day);
    out.xp += r.xp;
    out.exercises += r.exercises;
    out.newCards += r.newCards;
    if (r.exercises > 0) out.activeDays++;
    if (r.goalReached) out.goalDays++;
    out.days.push({ day, xp: r.xp, active: r.exercises > 0, goalReached: r.goalReached });
  }
  return out;
}

// Optional weekly goal (§9, D96): active study days in the last 7 days (same rolling window as
// weekRecap) against `goal` (one of WEEKLY_GOALS). Returns null when the weekly goal is off.
export function weeklyGoalInfo(days, today, goal) {
  if (!WEEKLY_GOALS.includes(goal)) return null;
  const { activeDays } = weekRecap(days, today);
  return { days: activeDays, goal, reached: activeDays >= goal };
}
