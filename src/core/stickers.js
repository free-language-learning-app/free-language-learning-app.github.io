// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Sticker album (ARCHITECTURE §9, D69): one sticker per topic and level of a course. Computed on every
// read like ranks and badges, so nothing is stored and a backup import brings the album back.
// A slot is done once every card in it was known at least once (`right > 0`): that never goes down, so
// forgetting a word later can't take a sticker away (motivate, never punish).
import { levelCards } from "./leitner.js";

// Without design stickers and without a topic emoji
export const FALLBACK_STICKER = "⭐";

// Compiled pack + learner language + progress (Map cardId → state) + the design's sticker symbols →
// [{ category, level, emoji, total, known, earned, sticker }], topics in pack order, levels in pack
// order within a topic. Only translated, not retired cards count, like the learn card.
// The design's symbols are dealt out by slot position; none → the topic's own emoji.
export function stickerAlbum(pack, from, progress, designStickers = []) {
  const order = pack?.levels ?? [];
  const emoji = new Map((pack?.categories ?? []).map((c) => [c.id, c.emoji ?? ""]));
  const slots = new Map();
  for (const card of levelCards(pack, from, order[0])) {
    const key = `${card.category}\u0000${card.level}`;
    let slot = slots.get(key);
    if (!slot) {
      slot = { category: card.category, level: card.level, total: 0, known: 0 };
      slots.set(key, slot);
    }
    slot.total++;
    if (progress?.get?.(card.id)?.right > 0) slot.known++;
  }
  const categoryOrder = [...emoji.keys()];
  const symbols = Array.isArray(designStickers)
    ? designStickers.filter((s) => typeof s === "string" && s)
    : [];
  return [...slots.values()]
    .sort(
      (a, b) =>
        categoryOrder.indexOf(a.category) - categoryOrder.indexOf(b.category) ||
        order.indexOf(a.level) - order.indexOf(b.level),
    )
    .map((slot, i) => ({
      ...slot,
      emoji: emoji.get(slot.category) ?? "",
      earned: slot.known === slot.total,
      sticker: symbols.length ? symbols[i % symbols.length] : emoji.get(slot.category) || FALLBACK_STICKER,
    }));
}

// Album → [{ category, emoji, slots, started }] in album order, one entry per topic, so the album reads
// topic by topic instead of as one long wall of tiles. `started` = at least one card in the topic was
// known once; the UI folds topics not started yet into one line.
export function albumByTopic(album) {
  const topics = new Map();
  for (const slot of album ?? []) {
    let topic = topics.get(slot.category);
    if (!topic) {
      topic = { category: slot.category, emoji: slot.emoji ?? "", slots: [], started: false };
      topics.set(slot.category, topic);
    }
    topic.slots.push(slot);
    if (slot.known > 0) topic.started = true;
  }
  return [...topics.values()];
}
