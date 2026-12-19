// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// The weekly recap on the learn card (§9): a closed disclosure like the badges, so it never pushes
// "Start" down. Bars use height steps from CSS classes: the CSP allows no inline styles.
import { el } from "./dom.js";
import { shareButton } from "./share.js";

const STEPS = 4;

// recap: weekRecap(); a week without learning = no box (no nagging); shareLink: core shareUrl()
export function recapBox(t, locale, recap, shareLink) {
  if (!recap?.activeDays) return null;
  const max = Math.max(...recap.days.map((d) => d.xp), 1);
  const weekday = new Intl.DateTimeFormat([locale], { weekday: "short", timeZone: "UTC" });
  const name = (day) => weekday.format(new Date(`${day}T12:00:00Z`));
  const tier = recap.newCards >= 40 ? "big" : recap.newCards >= 10 ? "mid" : "small";
  return el(
    "details",
    { class: "recap" },
    el("summary", {}, t("recap.summary", { count: recap.newCards, xp: recap.xp })),
    el(
      "ol",
      { class: "recap-bars" },
      recap.days.map(({ day, xp, goalReached }) =>
        el(
          "li",
          { class: goalReached ? "recap-day recap-goal" : "recap-day" },
          el("span", {
            class: `recap-bar recap-step-${xp ? Math.max(1, Math.round((xp / max) * STEPS)) : 0}`,
            "aria-hidden": "true",
          }),
          el("span", { class: "recap-label", "aria-hidden": "true" }, name(day)),
          el("span", { class: "visually-hidden" }, t("recap.day", { day: name(day), xp })),
        ),
      ),
    ),
    el(
      "p",
      { class: "muted" },
      t("recap.days", { count: recap.activeDays }),
      recap.goalDays ? ` · ${t("recap.goals", { count: recap.goalDays })}` : "",
    ),
    el("p", {}, t(`recap.joke.${tier}`, { count: recap.newCards })),
    shareButton(t, shareLink),
  );
}
