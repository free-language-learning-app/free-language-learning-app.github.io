// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Celebrations at the end of a session (ARCHITECTURE §9, D70): a new rank, the daily goal reached, a new
// sticker. Nothing is stored: a snapshot is taken when the session starts and compared with one at the
// end, so a celebration can't come twice for the same step and a backup import never replays one.
import { rankInfo } from "./ranks.js";
import { stickerAlbum } from "./stickers.js";

const slotKey = (slot) => `${slot.category}\u0000${slot.level}`;

// pack + learner language + progress (Map cardId → state) + today's day record (normalized, or null)
// + the design's sticker symbols → { rank, goal, stickers: Set of earned slot keys }.
// Takes a copy of what it needs, so the live progress map may change afterwards.
export function celebrationSnapshot(pack, from, progress, day, designStickers = []) {
  const earned = stickerAlbum(pack, from, progress, designStickers).filter((s) => s.earned);
  return {
    rank: rankInfo(progress).rank,
    goal: day?.goalReached === true,
    stickers: new Set(earned.map(slotKey)),
    album: earned,
  };
}

// Two snapshots → what changed for the better, biggest step first:
// [{ kind: "rank", rank } | { kind: "sticker", category, level, sticker } | { kind: "goal" }].
// Only steps up count; a lower value (another day, an import) celebrates nothing.
export function celebrations(before, after) {
  if (!before || !after) return [];
  const out = [];
  if (after.rank > before.rank) out.push({ kind: "rank", rank: after.rank });
  for (const slot of after.album) {
    if (!before.stickers.has(slotKey(slot)))
      out.push({ kind: "sticker", category: slot.category, level: slot.level, sticker: slot.sticker });
  }
  if (after.goal && !before.goal) out.push({ kind: "goal" });
  return out;
}
