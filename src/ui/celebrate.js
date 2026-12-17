// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Celebrations at the end of a session (§9, D70): new rank, new sticker, daily goal reached, with the
// design's mascot. The comparison is core/celebrations.js; this file only snapshots and draws.
import { celebrationSnapshot, celebrations } from "../core/celebrations.js";
import { courseOverview } from "../core/courses.js";
import { GOAL_BONUS } from "../core/gamification.js";
import { loadDay } from "../core/learner-store.js";
import { rankName } from "../core/ranks.js";
import { el } from "./dom.js";

// Call when a session starts. progress: the live Map the session updates.
// Returns end(lastDay): a promise of the celebration box, or null when there is nothing new.
// Calm mode (D65) celebrates nothing and reads nothing.
export function trackCelebrations(ctx, pack, from, progress) {
  if (ctx.settings.calmMode || !pack) return { end: async () => null };
  // Rank and stickers now, before the first rating; the goal comes from storage (queued before any write)
  const before = celebrationSnapshot(pack, from, progress, null, ctx.stickers);
  const goalBefore = loadDay(ctx.storage, new Date())
    .then((day) => day.goalReached === true)
    .catch(() => true); // unknown: rather no goal celebration than a wrong one
  return {
    async end(lastDay) {
      const [goal, day] = await Promise.all([goalBefore, lastDay]);
      const after = celebrationSnapshot(pack, from, progress, day, ctx.stickers);
      const items = celebrations({ ...before, goal }, after);
      return items.length ? celebrationBox(ctx, items, pack, from) : null;
    },
  };
}

function celebrationBox(ctx, items, pack, from) {
  const { t, designTexts } = ctx;
  const names = new Map(courseOverview(pack, from, ctx.locale).categories.map((c) => [c.id, c.name]));
  const line = (item) => {
    if (item.kind === "rank") return t("celebrate.rank", { name: rankName(t, designTexts, item.rank) });
    if (item.kind === "goal") return t("celebrate.goal", { bonus: GOAL_BONUS });
    return t("celebrate.sticker", {
      sticker: item.sticker,
      topic: names.get(item.category) ?? item.category,
      level: item.level,
    });
  };
  return el(
    "div",
    { class: "card celebrate", role: "status" },
    // The mascot is decoration next to the text, hence alt ""
    el("img", { src: ctx.mascot, alt: "", width: 64, height: 64, class: "mascot celebrate-mascot" }),
    el("ul", { class: "celebrate-list" }, ...items.map((item) => el("li", {}, line(item)))),
  );
}
