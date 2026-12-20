// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Crack hard words (5-card round, Phase 6): targeted mini-round for the learner's toughest words
// with progressive scaffolding:
//   streak 0 → scaffold (listen + example/mnemonic + multiple choice, or self-check without distractors)
//   streak 1 → cloze (example sentence gap) or hinted typing (first-letter mask) when no gap exists
//   streak 2 → typed (free production typing)
// Three correct answers in a row mark a word as "cracked". Pure logic, no DOM; `random` is passed in.

import { hardCards } from "../progress-stats.js";
import { makeGap } from "./cloze.js";
import { choiceRound } from "./multiple-choice.js";

export const HARD_ROUND_SIZE = 5;
export const CRACK_STREAK = 3;

const list = (value) => [value ?? []].flat().filter((v) => typeof v === "string" && v.trim() !== "");
const first = (value) => list(value)[0] ?? "";
const bare = (term) =>
  term
    .replace(/\([^)]*\)/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const translated = (card, from) => list(card?.tr?.[from]).length > 0;

function extractMnemonic(card, from) {
  const m = card?.mnemonic;
  if (typeof m === "string") return m.trim();
  if (m && typeof m === "object") {
    const picked = m[from] ?? m.en ?? Object.values(m)[0];
    return typeof picked === "string" ? picked.trim() : "";
  }
  return "";
}

// Mask a term for stage-2 fallback when no cloze gap exists: keep the first letter of each multi-letter
// word and replace the remaining letters with underscores ("der Hund" → "d__ H___").
export function maskHint(term) {
  const clean = bare(first(term));
  if (!clean) return "";
  return clean
    .split(" ")
    .map((word) => {
      const chars = [...word];
      if (chars.length <= 1) return "_";
      return (
        chars[0] +
        chars
          .slice(1)
          .map((ch) => (/[\p{L}\p{N}]/u.test(ch) ? "_" : ch))
          .join("")
      );
    })
    .join(" ");
}

// Pick up to `limit` hardest non-retired cards from `pack` that have a translation in `from`,
// ordered worst-first by progress-stats.js `hardCards`.
export function selectHardWords(pack, progress, from, limit = HARD_ROUND_SIZE) {
  if (!pack || limit <= 0) return [];
  const byId = new Map();
  for (const category of pack.categories ?? []) {
    for (const card of category.cards ?? []) {
      if (card.retired || !translated(card, from)) continue;
      byId.set(card.id, { ...card, category: category.id });
    }
  }
  const picked = [];
  for (const h of hardCards(progress, Number.POSITIVE_INFINITY)) {
    const card = byId.get(h.cardId);
    if (!card) continue;
    picked.push({ card, wrong: h.wrong, right: h.right, box: h.box });
    if (picked.length >= limit) break;
  }
  return picked;
}

// Build a stateful (immutable-update) hard-words mini-round.
export function createHardRound({
  pack,
  progress = new Map(),
  from,
  random = Math.random,
  articles = [],
  limit = HARD_ROUND_SIZE,
  mnemonics = null,
}) {
  const selected = selectHardWords(pack, progress, from, limit);
  const pool = [];
  for (const category of pack?.categories ?? []) {
    for (const card of category.cards ?? []) {
      if (!card.retired && translated(card, from)) pool.push(card);
    }
  }
  const choiceById = new Map(
    choiceRound(
      selected.map((s) => s.card),
      pool,
      from,
      random,
    ).map((q) => [q.card.id, { options: q.options, answer: q.answer }]),
  );

  const entries = selected.map(({ card, wrong, right, box }) => ({
    id: card.id,
    card,
    wrong,
    right,
    box,
    streak: 0,
    cracked: false,
    choice: choiceById.get(card.id) ?? null,
    gap: makeGap(card, articles),
    hint: maskHint(card.term),
    meaning: first(card.tr?.[from]),
    example: typeof card.example?.text === "string" ? card.example.text.trim() : "",
    translation: typeof card.example?.tr?.[from] === "string" ? card.example.tr[from].trim() : "",
    mnemonic: mnemonics?.get(card.id) || extractMnemonic(card, from),
  }));

  return {
    entries,
    queue: entries.map((e) => e.id),
    crackedCount: 0,
    attempts: 0,
  };
}

// Stage for a given streak count: 0 = scaffold, 1 = cloze (or hinted typing), 2+ = free typed
export function stageFor(entry) {
  if (entry.streak <= 0) return "scaffold";
  if (entry.streak === 1) return entry.gap ? "cloze" : "hinted";
  return "typed";
}

// Next step to present, or null when every word in the round has been cracked
export function currentStep(round) {
  if (!round?.queue?.length) return null;
  const id = round.queue[0];
  const entry = round.entries.find((e) => e.id === id);
  if (!entry) return null;
  return {
    entry,
    stage: stageFor(entry),
    stepNumber: Math.min(entry.streak + 1, CRACK_STREAK),
    totalSteps: CRACK_STREAK,
  };
}

// Record one answer ("right" | "almost" | "wrong") for the current head of the queue.
// Returns { round, entry, cracked } without mutating the input round.
export function answerHardStep(round, verdict) {
  if (!round?.queue?.length) return { round, entry: null, cracked: false };
  const [id, ...rest] = round.queue;
  const prev = round.entries.find((e) => e.id === id);
  if (!prev) return { round, entry: null, cracked: false };

  let streak = prev.streak;
  if (verdict === "right") streak = prev.streak + 1;
  else if (verdict === "wrong") streak = 0;
  // "almost" keeps the current streak so the learner retries the same stage without losing prior progress

  const cracked = streak >= CRACK_STREAK;
  const updated = { ...prev, streak, cracked };
  const entries = round.entries.map((e) => (e.id === id ? updated : e));
  const queue = cracked ? rest : [...rest, id];

  return {
    round: {
      entries,
      queue,
      crackedCount: round.crackedCount + (cracked ? 1 : 0),
      attempts: round.attempts + 1,
    },
    entry: updated,
    cracked,
  };
}
