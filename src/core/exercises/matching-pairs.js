// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Matching-pairs exercise (ARCHITECTURE §8): pair 5–6 target-language words with their learner-language
// translations from existing cards. Pure logic, no DOM.

export const MATCH_MIN_PAIRS = 3;
export const MATCH_PAIRS = 6;

const meanings = (card, from) =>
  [card?.tr?.[from] ?? []]
    .flat()
    .filter((m) => typeof m === "string")
    .map((m) => m.trim())
    .filter((m) => m !== "");

const fold = (text) => text.trim().toLocaleLowerCase();

function shuffle(list, rng) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.min(i, Math.floor(rng() * (i + 1)));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const sameIds = (a, b) => a.length === b.length && a.every((item, i) => item.id === b[i].id);

// Shuffle `right` so it never aligns row-for-row with `left` (at least one row differs).
function shuffleDistinct(items, reference, rng) {
  let out = items;
  for (let attempt = 0; attempt < 8; attempt++) {
    out = shuffle(items, rng);
    if (!sameIds(out, reference)) return out;
  }
  if (sameIds(out, reference) && out.length > 1) {
    out = [...out];
    [out[0], out[1]] = [out[1], out[0]];
  }
  return out;
}

// Build one board of up to `size` distinct target ↔ learner pairs.
// Cards that duplicate an already picked term or share any translation meaning with an already picked card
// are skipped so no two pairs on the board can ever be ambiguous. Returns null if fewer than MATCH_MIN_PAIRS
// distinct pairs can be formed.
export function matchingRound(cards, from, rng = Math.random, size = MATCH_PAIRS) {
  const limit = Math.max(MATCH_MIN_PAIRS, Math.floor(size));
  const usedIds = new Set();
  const usedTerms = new Set();
  const usedMeanings = new Set();
  const pairs = [];

  for (const card of cards ?? []) {
    if (pairs.length >= limit) break;
    const id = card?.id;
    const term = typeof card?.term === "string" ? card.term.trim() : "";
    if (!id || usedIds.has(id) || term === "") continue;
    const termKey = fold(term);
    if (usedTerms.has(termKey)) continue;
    const own = meanings(card, from);
    if (own.length === 0) continue;
    const meaningKeys = own.map(fold);
    if (meaningKeys.some((m) => usedMeanings.has(m))) continue;

    usedIds.add(id);
    usedTerms.add(termKey);
    for (const m of meaningKeys) usedMeanings.add(m);
    pairs.push({ id, card, term, translation: own[0] });
  }

  if (pairs.length < MATCH_MIN_PAIRS) return null;

  const left = shuffle(
    pairs.map((p) => ({ id: p.id, text: p.term })),
    rng,
  );
  const right = shuffleDistinct(
    pairs.map((p) => ({ id: p.id, text: p.translation })),
    left,
    rng,
  );
  return { pairs, left, right };
}

export const checkPair = (leftId, rightId) =>
  typeof leftId === "string" && leftId !== "" && leftId === rightId;

// Whole seconds, minimum 1 s, so displayed duration and stored personal best always agree.
export function elapsedSeconds(ms) {
  if (!Number.isFinite(ms) || ms <= 0) return 1;
  return Math.max(1, Math.round(ms / 1000));
}

// Personal best only applies to full boards (default 6 pairs) so smaller fallback boards never skew it.
export function isNewBest(seconds, previousBest, pairCount, targetSize = MATCH_PAIRS) {
  if (!Number.isInteger(seconds) || seconds < 1) return false;
  if (pairCount < targetSize) return false;
  return previousBest === null || previousBest === undefined || seconds < previousBest;
}

// Locale-neutral calm duration string: "14 s" under a minute, "1:05" from 60 s up.
export function formatDuration(seconds) {
  const s = Number.isInteger(seconds) && seconds >= 1 ? seconds : 1;
  if (s < 60) return `${s} s`;
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${mins}:${String(rem).padStart(2, "0")}`;
}
