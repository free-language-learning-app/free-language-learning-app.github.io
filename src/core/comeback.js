// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Gentle comeback after a break (ROADMAP Phase 6, D93): after ≥ COMEBACK_AFTER_DAYS inactive days,
// pick up to COMEBACK_SIZE familiar due cards for an easy restart and spread the remaining due backlog
// over the following days instead of demanding everything at once. Pure: `now` is passed in.
import { addDays, localDay, normalizeProgress, SESSION_SIZE } from "./leitner.js";

export const COMEBACK_AFTER_DAYS = 5;
export const COMEBACK_SIZE = SESSION_SIZE;
export const SPREAD_PER_DAY = SESSION_SIZE;
export const MAX_SPREAD_DAYS = 14;

const DAY = /^\d{4}-\d{2}-\d{2}$/;

function dayNumber(day) {
  const [y, m, d] = day.split("-").map(Number);
  return Date.UTC(y, m - 1, d) / 86_400_000;
}

// Days elapsed since the last learned day before `today`. Returns 0 on a first visit or once the
// learner has already practiced today.
export function inactiveDays(activeDays, today) {
  const days = (activeDays ?? []).filter((d) => typeof d === "string" && DAY.test(d));
  if (!days.length || days.includes(today)) return 0;
  const last = days
    .filter((d) => d < today)
    .sort()
    .at(-1);
  if (!last) return 0;
  return Math.max(0, Math.round(dayNumber(today) - dayNumber(last)));
}

// Remaining due items ({ card, state }) → { updates: [{ id, state }], days }: reschedules `due` evenly
// across tomorrow (+1) through +days (at most maxDays), keeping urgent cards on the earliest days.
// Boxes and stats stay untouched.
export function spreadBacklog(remaining, today, { perDay = SPREAD_PER_DAY, maxDays = MAX_SPREAD_DAYS } = {}) {
  if (!remaining?.length) return { updates: [], days: 0 };
  const wrongFirst = (s) => (s.lastResult === "wrong" ? 0 : 1);
  const ordered = [...remaining].sort(
    (a, b) =>
      wrongFirst(a.state) - wrongFirst(b.state) ||
      a.state.box - b.state.box ||
      a.state.due.localeCompare(b.state.due),
  );
  const days = Math.min(maxDays, Math.max(1, Math.ceil(ordered.length / perDay)));
  const updates = ordered.map(({ card, state }, i) => {
    const offset = Math.floor((i * days) / ordered.length) + 1;
    return { id: card.id, state: { ...state, due: addDays(today, offset) } };
  });
  return { updates, days };
}

// Plans a gentle comeback for `cards` (levelCards) given `progress` (Map cardId → state) and
// `activeDays` ("YYYY-MM-DD" with practice). Returns null when the learner was not away long enough,
// already practiced today, or has no due cards in the selection.
export function selectComeback(
  cards,
  progress,
  activeDays,
  now,
  {
    afterDays = COMEBACK_AFTER_DAYS,
    size = COMEBACK_SIZE,
    perDay = SPREAD_PER_DAY,
    maxDays = MAX_SPREAD_DAYS,
  } = {},
) {
  const today = localDay(now);
  const away = inactiveDays(activeDays, today);
  if (away < afterDays) return null;

  const due = [];
  for (const card of cards) {
    const state = normalizeProgress(progress.get(card.id));
    if (state && state.due !== null && state.due <= today) due.push({ card, state });
  }
  if (!due.length) return null;

  // Most familiar due cards first: known before missed, higher box, fewer misses, more hits, older due
  const familiarity = (s) => (s.right > 0 && s.lastResult !== "wrong" ? 0 : s.right > 0 ? 1 : 2);
  const byFamiliarity = [...due].sort(
    (a, b) =>
      familiarity(a.state) - familiarity(b.state) ||
      b.state.box - a.state.box ||
      a.state.wrong - b.state.wrong ||
      b.state.right - a.state.right ||
      a.state.due.localeCompare(b.state.due),
  );

  const picked = byFamiliarity.slice(0, size);
  const pickedIds = new Set(picked.map((d) => d.card.id));
  const remaining = due.filter((d) => !pickedIds.has(d.card.id));
  const spread = spreadBacklog(remaining, today, { perDay, maxDays });

  return {
    away,
    cards: picked.map((d) => d.card),
    dueTotal: due.length,
    remaining: remaining.length,
    spreadDays: spread.days,
    updates: spread.updates,
  };
}
