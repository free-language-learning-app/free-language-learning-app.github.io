// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Badges on the learn card (§9): a closed disclosure with the count, so it never pushes "Start" down
import { badgeList } from "../core/badges.js";
import { el } from "./dom.js";

// stats: badgeStats(); nothing earned yet = no line, like the streak (no nagging before the start)
export function badgesBox(t, stats) {
  const list = badgeList(stats);
  const count = list.filter((b) => b.earned).length;
  if (!count) return null;
  return el(
    "details",
    { class: "awards" },
    el("summary", {}, t("badges.summary", { count, total: list.length })),
    el(
      "ul",
      { class: "award-list" },
      list.map(({ id, earned }) =>
        el(
          "li",
          { class: earned ? "award award-earned" : "award" },
          el("span", { class: "award-name" }, t(`badge.${id}.name`)),
          el("span", { class: "visually-hidden" }, ` (${t(earned ? "badges.earned" : "badges.open")})`),
          el("span", { class: "muted award-hint" }, t(`badge.${id}.hint`)),
        ),
      ),
    ),
  );
}
