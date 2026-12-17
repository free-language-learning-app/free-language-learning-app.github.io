// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Sticker album on the learn card (§9, D69): a closed disclosure with the count, like the badges.
// Open slots show a "?" and how many cards are left, so the album says what to learn next.
import { albumByTopic } from "../core/stickers.js";
import { el } from "./dom.js";

// album: stickerAlbum(); names: Map category id → topic name in the UI language.
// Nothing earned yet = no line (no nagging before the start). Grouped by topic (one row of level tiles
// each); topics not started yet fold into one line, else a big pack makes the album a wall of "?".
export function stickersBox(t, album, names) {
  const count = album.filter((s) => s.earned).length;
  if (!count) return null;
  const topics = albumByTopic(album);
  const untouched = topics.filter((topic) => !topic.started).length;
  return el(
    "details",
    { class: "awards stickers" },
    el("summary", {}, t("stickers.summary", { count, total: album.length })),
    el(
      "ul",
      { class: "sticker-topics" },
      topics
        .filter((topic) => topic.started)
        .map(({ category, emoji, slots }) =>
          el(
            "li",
            {},
            el(
              "p",
              { class: "sticker-topic" },
              `${emoji ? `${emoji} ` : ""}${names.get(category) ?? category}`,
            ),
            el("ul", { class: "sticker-list" }, slots.map(tile)),
          ),
        ),
    ),
    untouched
      ? el("p", { class: "muted sticker-untouched" }, t("stickers.untouched", { count: untouched }))
      : null,
  );

  function tile({ level, total, known, earned, sticker }) {
    return el(
      "li",
      { class: earned ? "sticker sticker-earned" : "sticker" },
      // The symbol is decoration; the level and state are read out as text (the topic is the row's label)
      el("span", { class: "sticker-symbol", "aria-hidden": "true" }, earned ? sticker : "?"),
      el("span", { class: "sticker-name" }, level),
      el(
        "span",
        { class: "muted sticker-hint" },
        earned ? t("stickers.earned") : t("stickers.left", { count: total - known }),
      ),
    );
  }
}
