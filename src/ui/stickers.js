// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Sticker album on the learn card (§9, D69): a closed disclosure with the count, like the badges.
// Open slots show a "?" and how many cards are left, so the album says what to learn next.
import { el } from "./dom.js";

// album: stickerAlbum(); names: Map category id → topic name in the UI language.
// Nothing earned yet = no line (no nagging before the start).
export function stickersBox(t, album, names) {
  const count = album.filter((s) => s.earned).length;
  if (!count) return null;
  return el(
    "details",
    { class: "awards stickers" },
    el("summary", {}, t("stickers.summary", { count, total: album.length })),
    el(
      "ul",
      { class: "sticker-list" },
      album.map(({ category, level, total, known, earned, sticker }) =>
        el(
          "li",
          { class: earned ? "sticker sticker-earned" : "sticker" },
          // The symbol is decoration; the topic, level and state are read out as text
          el("span", { class: "sticker-symbol", "aria-hidden": "true" }, earned ? sticker : "?"),
          el("span", { class: "sticker-name" }, `${names.get(category) ?? category} · ${level}`),
          el(
            "span",
            { class: "muted sticker-hint" },
            earned ? t("stickers.earned") : t("stickers.left", { count: total - known }),
          ),
        ),
      ),
    ),
  );
}
