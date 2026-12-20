// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Quick round (surprise mix, Phase 6): mixes due cards and a few new words across the existing exercise
// types (listening, multiple choice, cloze, typing, verb forms) so every question feels fresh without
// requiring any pack changes. Pure logic, no DOM; `now` and `random` are passed in.

import { verbFormCount, verbFormRound } from "../grammar.js";
import { localDay, MAX_BOX, normalizeProgress, testDirection } from "../leitner.js";
import { clozeRound, makeGap } from "./cloze.js";
import { listeningRound, listenText } from "./listening.js";
import { choiceRound } from "./multiple-choice.js";

export const QUICK_ROUND_SIZE = 12;
// Reserve up to 3 slots for fresh words even when many cards are due
export const QUICK_FRESH_TARGET = 3;

function shuffle(list, random) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.min(i, Math.floor(random() * (i + 1)));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// Reorder so consecutive items avoid sharing the same exercise kind whenever possible
function interleave(items) {
  const out = [...items];
  for (let i = 1; i < out.length; i++) {
    if (out[i].kind !== out[i - 1].kind) continue;
    const swap = out.findIndex((item, j) => j > i && item.kind !== out[i - 1].kind);
    if (swap !== -1) [out[i], out[swap]] = [out[swap], out[i]];
  }
  return out;
}

// Like selectSession (core/leitner.js), but keeps up to `freshTarget` new words in the mix even when
// many cards are due, so a quick round always brings a couple of fresh words alongside reviews.
export function selectQuickCards(
  cards,
  progress,
  now,
  size = QUICK_ROUND_SIZE,
  freshTarget = QUICK_FRESH_TARGET,
) {
  const today = localDay(now);
  const due = [];
  const fresh = [];
  const soon = [];
  for (const card of cards ?? []) {
    const state = normalizeProgress(progress?.get(card.id));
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

  const wantFresh = Math.min(freshTarget, fresh.length, size);
  const takeDue = Math.min(due.length, Math.max(0, size - wantFresh));
  const pickedDue = due.slice(0, takeDue).map((d) => d.card);
  const pickedFresh = fresh.slice(0, Math.max(0, size - pickedDue.length));
  const pickedSoon = soon
    .slice(0, Math.max(0, size - pickedDue.length - pickedFresh.length))
    .map((s) => s.card);

  return {
    cards: [...pickedDue, ...pickedFresh, ...pickedSoon].slice(0, size),
    due: due.length,
    fresh: fresh.length,
  };
}

// Distribute `slots` across the active card-exercise kinds according to their weights
function allocateQuotas(slots, hasVoice) {
  const weights = hasVoice
    ? [
        ["listening", 3],
        ["choice", 3],
        ["cloze", 3],
        ["typing", 2],
      ]
    : [
        ["choice", 3],
        ["cloze", 3],
        ["typing", 2],
      ];
  const totalWeight = weights.reduce((sum, [, w]) => sum + w, 0);
  const quotas = Object.fromEntries(weights.map(([k]) => [k, 0]));
  let used = 0;
  for (const [kind, w] of weights) {
    const n = Math.floor((slots * w) / totalWeight);
    quotas[kind] = n;
    used += n;
  }
  for (let i = 0; used < slots; i++, used++) {
    quotas[weights[i % weights.length][0]]++;
  }
  return quotas;
}

// Build a mixed round of up to `size` items:
// { kind: "choice" | "cloze" | "listening" | "typing" | "verb", ...generatorFields }
export function quickRound({
  cards,
  pool = cards,
  progress = new Map(),
  from,
  now,
  random,
  articles = [],
  tables = [],
  hasVoice = false,
  size = QUICK_ROUND_SIZE,
  freshTarget = QUICK_FRESH_TARGET,
}) {
  if (size <= 0) return [];
  const usableTables = (tables ?? []).filter((t) => verbFormCount(t) > 0);
  let verbItem = null;
  if (usableTables.length > 0 && size >= 4) {
    const table = usableTables[Math.min(usableTables.length - 1, Math.floor(random() * usableTables.length))];
    const [q] = verbFormRound(table, random, 1);
    if (q) verbItem = { kind: "verb", table, ...q };
  }

  const cardSlots = Math.max(0, size - (verbItem ? 1 : 0));
  const picked = selectQuickCards(cards, progress, now, cardSlots, freshTarget).cards;
  if (picked.length === 0 && !verbItem) return [];

  // Precompute choice eligibility so we only assign "choice" when distractors exist
  const choiceById = new Map(choiceRound(picked, pool, from, random).map((q) => [q.card.id, q]));
  const can = {
    cloze: (card) => Boolean(makeGap(card, articles)),
    listening: (card) => hasVoice && listenText(card) !== "",
    choice: (card) => choiceById.has(card.id),
    typing: () => true,
  };

  const quotas = allocateQuotas(picked.length, hasVoice);
  const remaining = shuffle(picked, random);
  const buckets = { cloze: [], listening: [], choice: [], typing: [] };

  // Assign the most constrained exercise kinds first
  for (const kind of ["cloze", "listening", "choice", "typing"]) {
    const limit = quotas[kind] ?? 0;
    for (let i = 0; i < remaining.length && buckets[kind].length < limit; ) {
      if (can[kind](remaining[i])) {
        buckets[kind].push(remaining.splice(i, 1)[0]);
      } else {
        i++;
      }
    }
  }

  // Spillover for cards whose target kind wasn't eligible (e.g. few cards with cloze gaps)
  const fallbackOrder = hasVoice ? ["choice", "listening", "cloze", "typing"] : ["choice", "cloze", "typing"];
  let cursor = 0;
  for (const card of remaining) {
    let assigned = false;
    for (let tries = 0; tries < fallbackOrder.length; tries++) {
      const kind = fallbackOrder[(cursor + tries) % fallbackOrder.length];
      if (can[kind](card)) {
        buckets[kind].push(card);
        cursor = (cursor + tries + 1) % fallbackOrder.length;
        assigned = true;
        break;
      }
    }
    if (!assigned) buckets.typing.push(card);
  }

  const items = [
    ...buckets.choice.map((card) => ({ kind: "choice", ...choiceById.get(card.id) })),
    ...clozeRound(buckets.cloze, from, articles).map((q) => ({ kind: "cloze", ...q })),
    ...listeningRound(buckets.listening, from).map((q) => ({ kind: "listening", ...q })),
    ...buckets.typing.map((card) => ({
      kind: "typing",
      card,
      direction: testDirection(progress?.get(card.id)),
    })),
    ...(verbItem ? [verbItem] : []),
  ];

  return interleave(shuffle(items, random));
}
