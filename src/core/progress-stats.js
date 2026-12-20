// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// The progress view (ROADMAP phase 4): review calendar, hard words and statistics. Pure: `today` is passed
// in as a local "YYYY-MM-DD"; progress is a Map cardId → state (loadProgress), days a Map or plain object
// day → record (loadDays). Streak and daily goal come from gamification.js, not from here.
import { normalizeDay } from "./gamification.js";
import { addDays, MAX_BOX, normalizeProgress } from "./leitner.js";

export const FORECAST_DAYS = 7;
export const HARD_LIMIT = 10;

const states = (progress) =>
  [...(progress instanceof Map ? progress : new Map(Object.entries(progress ?? {})))]
    .map(([id, raw]) => [id, normalizeProgress(raw)])
    .filter(([, state]) => state);

// Cards due per day from today on, `size` days. Overdue cards count for today: they wait there, and a
// calendar with days in the past would only show what can no longer be changed.
export function dueForecast(progress, today, size = FORECAST_DAYS) {
  const out = Array.from({ length: size }, (_, i) => ({ day: addDays(today, i), count: 0 }));
  const last = out.at(-1)?.day;
  for (const [, state] of states(progress)) {
    if (state.due === null || state.due > last) continue;
    out[state.due <= today ? 0 : out.findIndex((d) => d.day === state.due)].count++;
  }
  return out;
}

// A card is hard when the learner missed it at least as often as they got it, or missed it last time.
// The worst first: most misses over hits, then most misses, then the lower box; card id keeps it stable.
export function hardCards(progress, limit = HARD_LIMIT) {
  return states(progress)
    .filter(([, s]) => s.wrong > 0 && (s.wrong >= s.right || s.lastResult === "wrong"))
    .map(([cardId, s]) => ({ cardId, wrong: s.wrong, right: s.right, box: s.box }))
    .sort(
      (a, b) =>
        b.wrong - b.right - (a.wrong - a.right) ||
        b.wrong - a.wrong ||
        a.box - b.box ||
        a.cardId.localeCompare(b.cardId),
    )
    .slice(0, limit);
}

// One course: cards per Leitner box, rated cards, mastered cards (last box) and the share of right answers
// in percent (null before the first answer, so the view shows nothing rather than 0 %)
export function courseStats(progress) {
  const boxes = Array(MAX_BOX + 1).fill(0);
  let right = 0;
  let wrong = 0;
  let learned = 0;
  for (const [, s] of states(progress)) {
    boxes[s.box]++;
    right += s.right;
    wrong += s.wrong;
    if (s.seen > 0) learned++;
  }
  const answers = right + wrong;
  return {
    boxes,
    learned,
    mastered: boxes[MAX_BOX],
    accuracy: answers ? Math.round((right / answers) * 100) : null,
  };
}

// All courses, all time: XP, exercises, days with learning and days with the daily goal
export function dayTotals(days) {
  const out = { xp: 0, exercises: 0, activeDays: 0, goalDays: 0 };
  const records = days instanceof Map ? days.values() : Object.values(days ?? {});
  for (const raw of records) {
    const r = normalizeDay(raw);
    out.xp += r.xp;
    out.exercises += r.exercises;
    if (r.exercises > 0) out.activeDays++;
    if (r.goalReached) out.goalDays++;
  }
  return out;
}
