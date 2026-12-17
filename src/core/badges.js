// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Badges (ARCHITECTURE §9): data-driven rules on statistics, computed on every read like the streak
// (D60), so nothing is stored, a backup import brings them back and they never drift from the progress.
import { bestStreak } from "./gamification.js";
import { MAX_BOX } from "./leitner.js";

// id → name key `badge.<id>.name` and hint key `badge.<id>.hint`; earned when stats[stat] >= min.
// Order = display order. A new badge is one row here plus its two keys in packs/ui.
export const BADGES = Object.freeze(
  [
    { id: "firstCard", stat: "cards", min: 1 },
    { id: "mastered10", stat: "mastered", min: 10 },
    { id: "mastered100", stat: "mastered", min: 100 },
    { id: "mastered1000", stat: "mastered", min: 1000 },
    { id: "streak7", stat: "bestStreak", min: 7 },
    { id: "streak30", stat: "bestStreak", min: 30 },
    { id: "streak100", stat: "bestStreak", min: 100 },
    { id: "streak365", stat: "bestStreak", min: 365 },
    { id: "polyglot", stat: "courses", min: 2 },
  ].map(Object.freeze),
);

// progress: [{ packId, state }] of all courses (loadAllProgress), activeDays: loadActiveDays,
// today: local "YYYY-MM-DD". A card counts once it was rated; mastered = in the last box.
export function badgeStats(progress, activeDays, today) {
  const courses = new Set();
  let cards = 0;
  let mastered = 0;
  for (const { packId, state } of progress) {
    if (!state?.seen) continue;
    cards++;
    courses.add(packId);
    if (state.box === MAX_BOX) mastered++;
  }
  return { cards, mastered, courses: courses.size, bestStreak: bestStreak(activeDays, today) };
}

// Every badge with earned true/false, in BADGES order
export const badgeList = (stats) =>
  BADGES.map(({ id, stat, min }) => ({ id, earned: (stats?.[stat] ?? 0) >= min }));
