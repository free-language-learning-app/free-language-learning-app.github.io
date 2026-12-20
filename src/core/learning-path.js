// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Learning path (ARCHITECTURE §10, D88): the learn page suggests where to start and where to go on.
// The pack names the order (`path`, else its category order); progress decides the step. Computed on
// every read like the sticker album, so nothing is stored. Pure.
import { levelCards } from "./leitner.js";

// How many steps the learn page shows from the suggested one on (the rest is in the topic list)
export const PATH_PREVIEW = 4;

// A card counts as known once it was known at least once (like stickers): forgetting later never
// moves the learner back on the path
const isKnown = (state) => state?.right > 0;
const isSeen = (state) => state?.seen > 0;

// Compiled pack + learner language + level + progress (Map cardId → state) →
// { steps: [{ id, total, seen, known, state }], next, done }
// steps: the path topics that have cards at this level and above, in path order; topics the pack
// doesn't list in `path` are left out. state: "done" (every card known), "started" (some card seen),
// "open". next: the step to work on — the first started one (go on), else the first open one
// (start), else null (path finished). done: number of done steps.
export function learningPath(pack, from, level, progress) {
  const ids = (pack?.categories ?? []).map((c) => c.id);
  const order = Array.isArray(pack?.path) ? pack.path.filter((id) => ids.includes(id)) : ids;
  const counts = new Map(order.map((id) => [id, { id, total: 0, seen: 0, known: 0 }]));
  for (const card of levelCards(pack, from, level, order)) {
    const step = counts.get(card.category);
    const state = progress?.get?.(card.id);
    step.total++;
    if (isSeen(state)) step.seen++;
    if (isKnown(state)) step.known++;
  }
  const steps = [...counts.values()]
    .filter((s) => s.total > 0)
    .map((s) => ({
      ...s,
      state: s.known === s.total ? "done" : s.seen > 0 ? "started" : "open",
    }));
  const next = steps.find((s) => s.state === "started") ?? steps.find((s) => s.state === "open") ?? null;
  return { steps, next: next?.id ?? null, done: steps.filter((s) => s.state === "done").length };
}

// Path + suggested step → the steps to show: the suggested one and the ones after it, at most `size`.
// A finished path shows nothing (the topic list stays for free choice).
export function pathPreview({ steps, next }, size = PATH_PREVIEW) {
  const start = steps.findIndex((s) => s.id === next);
  return start < 0 ? [] : steps.slice(start, start + size);
}
