// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Leitner boxes and card selection (ARCHITECTURE §7 store `progress`, §8 learning methods). Pure: `now`
// is passed in. Days are local calendar days ("YYYY-MM-DD"), so a card learned in the evening is due the
// next morning, not 24 hours later.

// Days until a card in box n is due again (§8)
export const INTERVALS = Object.freeze([0, 1, 2, 4, 7, 30]);
export const MAX_BOX = INTERVALS.length - 1;
// Flashcards are self-rated: they lift a card to box 2 at most, higher boxes are earned in the test (§8)
export const FLASHCARD_MAX_BOX = 2;
export const SESSION_SIZE = 10;

const pad = (n) => String(n).padStart(2, "0");
export const localDay = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

// "2026-12-31" + 1 → "2027-01-01"; noon avoids daylight-saving jumps
export function addDays(day, days) {
  const [y, m, d] = day.split("-").map(Number);
  return localDay(new Date(y, m - 1, d + days, 12));
}

export const progressKey = (packId, cardId) => `${packId}/${cardId}`;

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const count = (v) => (Number.isInteger(v) && v >= 0 ? v : 0);

// Stored progress may be old or edited by hand: unknown keys are dropped, invalid values fall back.
// undefined → null (a card never seen).
export function normalizeProgress(raw) {
  if (!raw || typeof raw !== "object") return null;
  const box = Number.isInteger(raw.box) && raw.box >= 0 && raw.box <= MAX_BOX ? raw.box : 0;
  return {
    box,
    due: typeof raw.due === "string" && DAY.test(raw.due) ? raw.due : null,
    seen: count(raw.seen),
    right: count(raw.right),
    wrong: count(raw.wrong),
    lastResult: ["right", "almost", "wrong"].includes(raw.lastResult) ? raw.lastResult : null,
  };
}

// Flashcard rating: knew it → one box up (but never above FLASHCARD_MAX_BOX, and never down: a card in
// box 4 stays there); again → one box down. The new box decides the next due day.
export function rateFlashcard(state, knew, now) {
  const prev = normalizeProgress(state) ?? {
    box: 0,
    due: null,
    seen: 0,
    right: 0,
    wrong: 0,
    lastResult: null,
  };
  const box = knew
    ? Math.max(prev.box, Math.min(prev.box + 1, FLASHCARD_MAX_BOX))
    : Math.max(prev.box - 1, 0);
  return {
    box,
    due: addDays(localDay(now), INTERVALS[box]),
    seen: prev.seen + 1,
    right: prev.right + (knew ? 1 : 0),
    wrong: prev.wrong + (knew ? 0 : 1),
    lastResult: knew ? "right" : "wrong",
  };
}

// Typed test (§8): right → one box up (up to MAX_BOX), wrong → one box down, almost → the box stays.
// result: "right" | "almost" | "wrong". The new box decides the next due day.
export function rateTest(state, result, now) {
  const prev = normalizeProgress(state) ?? {
    box: 0,
    due: null,
    seen: 0,
    right: 0,
    wrong: 0,
    lastResult: null,
  };
  const step = result === "right" ? 1 : result === "wrong" ? -1 : 0;
  const box = Math.min(Math.max(prev.box + step, 0), MAX_BOX);
  return {
    box,
    due: addDays(localDay(now), INTERVALS[box]),
    seen: prev.seen + 1,
    right: prev.right + (result === "right" ? 1 : 0),
    wrong: prev.wrong + (result === "wrong" ? 1 : 0),
    lastResult: ["right", "almost", "wrong"].includes(result) ? result : "wrong",
  };
}

// Boxes 0–1 ask for recognition (target → learner language), box 2+ for production (§8);
// from box 3 onward, cards with a usable example sentence shift into context (cloze or listening, D99).
export const PRODUCTION_FROM_BOX = 2;
export const CONTEXT_FROM_BOX = 3;
export const testDirection = (state) =>
  (normalizeProgress(state)?.box ?? 0) >= PRODUCTION_FROM_BOX ? "production" : "recognition";

const translated = (card, from) => {
  const tr = card?.tr?.[from];
  return Array.isArray(tr) ? tr.length > 0 : typeof tr === "string" && tr !== "";
};

// Compiled pack + learner language + chosen level → the cards to learn, in learning order: the chosen
// level first, then the levels above it; within a level in pack order. Lower levels are left out (the
// learner said they know them). Each card gets its category id. `categories` (ids, from activeCategories)
// keeps only those topics; null = all.
export function levelCards(pack, from, level, categories = null) {
  const order = pack?.levels ?? [];
  const start = Math.max(order.indexOf(level), 0);
  const rank = (l) => order.indexOf(l);
  const keep = categories ? new Set(categories) : null;
  const cards = [];
  for (const category of pack?.categories ?? []) {
    if (keep && !keep.has(category.id)) continue;
    for (const card of category.cards ?? []) {
      if (!translated(card, from) || card.retired || rank(card.level) < start) continue;
      cards.push({ ...card, category: category.id });
    }
  }
  // Array.prototype.sort is stable, so pack order stays within a level
  return cards.sort((a, b) => rank(a.level) - rank(b.level));
}

// Levels of the pack that have cards for this learner language, in the pack's order
export function availableLevels(pack, from) {
  const used = new Set();
  for (const category of pack?.categories ?? []) {
    for (const card of category.cards ?? []) if (translated(card, from)) used.add(card.level);
  }
  return (pack?.levels ?? []).filter((l) => used.has(l));
}

// cards (levelCards) + progress (Map cardId → state) → { cards, due, fresh }: the cards of one session.
// Due cards come first: last wrong, then low box, then oldest due day (§8). New cards fill up to `size`.
// If both are too few, cards due soon fill up (never box 5). due/fresh count all due and new cards.
export function selectSession(cards, progress, now, size = SESSION_SIZE) {
  const today = localDay(now);
  const due = [];
  const fresh = [];
  const soon = [];
  for (const card of cards) {
    const state = normalizeProgress(progress.get(card.id));
    if (!state || state.due === null) fresh.push(card);
    else if (state.due <= today) due.push({ card, state });
    else if (state.box < MAX_BOX) soon.push({ card, state });
  }
  const wrongFirst = (s) => (s.lastResult === "wrong" ? 0 : 1);
  due.sort(
    (a, b) =>
      wrongFirst(a.state) - wrongFirst(b.state) ||
      a.state.box - b.state.box ||
      a.state.due.localeCompare(b.state.due),
  );
  soon.sort((a, b) => a.state.due.localeCompare(b.state.due) || a.state.box - b.state.box);
  const picked = [...due.map((d) => d.card), ...fresh, ...soon.map((s) => s.card)].slice(0, size);
  return { cards: picked, due: due.length, fresh: fresh.length };
}
