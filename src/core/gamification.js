// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Daily streak and streak freezes (ARCHITECTURE §9). Pure: `today` is passed in as a local "YYYY-MM-DD".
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

export const addExercise = (raw) => {
  const day = normalizeDay(raw);
  return { ...day, exercises: day.exercises + 1 };
};

// Days since the epoch; UTC avoids daylight-saving jumps between two calendar days
function dayNumber(day) {
  const [y, m, d] = day.split("-").map(Number);
  return Date.UTC(y, m - 1, d) / 86_400_000;
}

// activeDays: days with at least one exercise. The streak only breaks the day after a missed day (§9):
// today without learning yet still shows yesterday's streak. A held freeze covers one missed day.
// Days after `today` (a clock set back) are ignored.
export function streakInfo(activeDays, today) {
  const end = dayNumber(today);
  const days = [...new Set(activeDays)]
    .filter((d) => typeof d === "string" && DAY.test(d))
    .map(dayNumber)
    .filter((n) => Number.isFinite(n) && n <= end)
    .sort((a, b) => a - b);
  let streak = 0;
  let freezes = 0;
  let last = null;
  // Missed days before `next` are covered by freezes, or the streak starts over
  const bridge = (next) => {
    const missed = last === null ? 0 : next - last - 1;
    if (missed <= freezes) freezes -= missed;
    else streak = freezes = 0;
  };
  for (const n of days) {
    bridge(n);
    streak++;
    if (streak % FREEZE_EVERY === 0) freezes = Math.min(freezes + 1, MAX_FREEZES);
    last = n;
  }
  const learnedToday = last === end;
  // Today itself is no missed day yet
  if (last !== null && !learnedToday) bridge(end);
  return { days: streak, freezes, learnedToday };
}
