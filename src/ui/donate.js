// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// The gentle donation hint on the learn card (§14, D66): one quiet line after a big milestone, never
// during an exercise, gone for DONATE_PAUSE days once the learner closes it or follows a link.
import { donateLinks } from "../core/app-config.js";
import { showDonateHint } from "../core/gamification.js";
import { el, outLink } from "./dom.js";

// streak: streakInfo(); todayKey: localDay(); focusAfter: where focus goes when the hint closes
export function donateHint(ctx, streak, todayKey, focusAfter) {
  const { t, settings } = ctx;
  const links = donateLinks(ctx.config);
  if (settings.calmMode || links.length === 0) return null;
  if (!showDonateHint(streak?.days, settings.donateHintClosed, todayKey)) return null;
  const close = () => ctx.update({ donateHintClosed: todayKey });
  const box = el(
    "aside",
    { class: "donate-hint", "aria-label": t("donate.title") },
    el("p", {}, t("donateHint.text", { count: streak.days })),
    el(
      "p",
      { class: "donate-hint-actions" },
      links.map(({ id, url }) =>
        outLink(url, id === "paypal" ? t("donate.paypal") : t("donate.link", { name: id }), {
          onclick: close,
        }),
      ),
      el(
        "button",
        {
          type: "button",
          class: "link-button",
          onclick: () => {
            close();
            box.remove();
            focusAfter?.focus();
          },
        },
        t("donateHint.close"),
      ),
    ),
  );
  return box;
}
