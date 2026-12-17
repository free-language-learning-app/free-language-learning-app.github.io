// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Ranks per course (ARCHITECTURE §9, D68). Pure and computed on every read like the badges, so a backup
// import brings the rank back. The measure is "words met": cards of this course rated at least once.
// It never goes down, so forgetting a word can't cost a rank (motivate, never punish).

// Words met to reach rank 1, 2, …; rank 0 = nothing met yet (no line shown).
// Spread for packs of a few hundred to a few thousand cards.
export const RANKS = Object.freeze([1, 25, 100, 250, 500, 1000]);

// progress: Map cardId → state (loadProgress) or any iterable of states.
// Returns the rank (0…RANKS.length), the words met and, below the top rank, the words to the next one.
export function rankInfo(progress) {
  const states = progress instanceof Map ? progress.values() : (progress ?? []);
  let met = 0;
  for (const state of states) if (state?.seen > 0) met++;
  const rank = RANKS.filter((min) => met >= min).length;
  const next = RANKS[rank] ?? null;
  return { rank, met, toNext: next === null ? 0 : next - met };
}

// The name of a rank: the design pack's joke (texts.<locale>.ranks, D68) or the UI pack's key
// `rank.r<n>`. A design may name fewer ranks than RANKS; the rest fall back one by one.
export function rankName(t, designTexts, rank) {
  const own = designTexts?.ranks?.[rank - 1];
  return typeof own === "string" && own ? own : t(`rank.r${rank}`);
}
