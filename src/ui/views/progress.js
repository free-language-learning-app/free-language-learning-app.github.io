// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// The progress view (#/progress): today (daily goal, streak), the review calendar and hard words of the
// current course, and statistics. The numbers come from core/gamification.js and core/progress-stats.js;
// this file only reads storage and draws.
import { HARD_ROUND_SIZE } from "../../core/exercises/hard-words.js";
import { bestStreak, goalInfo, streakInfo, weeklyGoalInfo } from "../../core/gamification.js";
import { activeDaysOf, loadDays, loadProgress } from "../../core/learner-store.js";
import { localDay } from "../../core/leitner.js";
import { findPack } from "../../core/packs.js";
import { courseStats, dayTotals, dueForecast, hardCards } from "../../core/progress-stats.js";
import { el } from "../dom.js";
import { loadCourse } from "../packs.js";
import { currentCourse } from "./course.js";

const STEPS = 4;
const list = (value) => [value ?? []].flat().join(", ");

// Leaves the page; heading and empty(text) come from views/index.js so all views look alike
export function progressView(main, ctx, { heading, empty }) {
  const { t } = ctx;
  let alive = true;
  const body = el("div", { "aria-busy": "true" }, el("p", { class: "muted" }, t("common.loading")));
  main.append(heading(t("progress.title")), body);
  const course = currentCourse(ctx);
  const entry = course ? findPack(ctx.registry, "language", course.id) : null;
  Promise.all([
    loadDays(ctx.storage).catch(() => new Map()),
    course ? loadProgress(ctx.storage, course.id).catch(() => new Map()) : new Map(),
    // Without the pack the hard words show no text, but the rest of the page still works
    entry ? loadCourse(entry, course.from).catch(() => null) : null,
  ]).then(([days, progress, pack]) => {
    if (!alive) return;
    const todayKey = localDay(new Date());
    const totals = dayTotals(days);
    body.removeAttribute("aria-busy");
    if (!totals.exercises && !progress.size) {
      body.replaceChildren(empty(ctx));
      return;
    }
    const activeDays = activeDaysOf(days);
    body.replaceChildren(
      ...[
        // Calm mode (D65) hides streak and daily goal everywhere; the plain numbers below stay
        ctx.settings.calmMode ? null : todaySection(ctx, days, activeDays, todayKey),
        course
          ? calendarSection(ctx, dueForecast(progress, todayKey))
          : el("p", { class: "card" }, el("a", { href: "#/courses" }, t("progress.noCourse"))),
        course ? hardSection(ctx, hardCards(progress), pack, course) : null,
        statsSection(ctx, course ? courseStats(progress) : null, totals),
      ].filter(Boolean),
    );
  });
  return () => {
    alive = false;
  };
}

const section = (id, title, ...children) =>
  el("section", { class: "card", "aria-labelledby": id }, el("h2", { id }, title), ...children);

function todaySection({ t, settings }, days, activeDays, todayKey) {
  const goal = goalInfo(days.get(todayKey), settings.dailyGoal);
  const weekly = weeklyGoalInfo(days, todayKey, settings.weeklyGoal);
  const streak = streakInfo(activeDays, todayKey);
  const best = bestStreak(activeDays, todayKey);
  const facts = [t("progress.streak", { count: streak.days })];
  if (streak.freezes) facts.push(t("progress.freezes", { count: streak.freezes }));
  if (best > streak.days) facts.push(t("progress.best", { count: best }));
  return section(
    "progress-today",
    t("progress.today"),
    el(
      "p",
      { id: "progress-goal" },
      goal.reached ? t("progress.goalReached", { xp: goal.xp }) : t("progress.goal", goal),
    ),
    // A native <progress>: screen readers announce the value, no inline style needed for the width
    el("progress", {
      class: "goal-bar",
      max: goal.goal,
      value: Math.min(goal.xp, goal.goal),
      "aria-labelledby": "progress-goal",
    }),
    ...(weekly
      ? [
          el(
            "p",
            { id: "progress-weekly-goal" },
            weekly.reached ? t("progress.weeklyGoalReached", weekly) : t("progress.weeklyGoal", weekly),
          ),
          el("progress", {
            class: "goal-bar",
            max: weekly.goal,
            value: Math.min(weekly.days, weekly.goal),
            "aria-labelledby": "progress-weekly-goal",
          }),
        ]
      : []),
    el("p", { class: "streak" }, facts.join(" · ")),
  );
}

// Seven bars like the weekly recap, but forward: cards due per day, today first
function calendarSection({ t, locale }, forecast) {
  const total = forecast.reduce((n, d) => n + d.count, 0);
  if (!total)
    return section("progress-calendar", t("progress.calendar"), el("p", {}, t("progress.calendarEmpty")));
  const max = Math.max(...forecast.map((d) => d.count), 1);
  const weekday = new Intl.DateTimeFormat([locale], { weekday: "short", timeZone: "UTC" });
  const name = (day, i) =>
    i === 0 ? t("progress.todayShort") : weekday.format(new Date(`${day}T12:00:00Z`));
  return section(
    "progress-calendar",
    t("progress.calendar"),
    el("p", { class: "muted" }, t("progress.calendarHint")),
    el(
      "ol",
      { class: "recap-bars forecast" },
      forecast.map(({ day, count }, i) =>
        el(
          "li",
          { class: i === 0 && count ? "recap-day recap-goal" : "recap-day" },
          el("span", { class: "forecast-count", "aria-hidden": "true" }, count ? String(count) : ""),
          el("span", {
            class: `recap-bar recap-step-${count ? Math.max(1, Math.round((count / max) * STEPS)) : 0}`,
            "aria-hidden": "true",
          }),
          el("span", { class: "recap-label", "aria-hidden": "true" }, name(day, i)),
          el("span", { class: "visually-hidden" }, t("progress.dueDay", { day: name(day, i), count })),
        ),
      ),
    ),
  );
}

// The words missed most, with the translation: reading them once more is the cheapest review there is
function hardSection({ t }, hard, pack, course) {
  const cards = new Map();
  for (const category of pack?.categories ?? []) for (const c of category.cards ?? []) cards.set(c.id, c);
  const rows = hard
    .map((h) => ({ ...h, card: cards.get(h.cardId) }))
    .filter((h) => h.card && !h.card.retired)
    .map(({ card, wrong, right }) =>
      el(
        "li",
        { class: "row hard-row" },
        el("span", { lang: pack.locale ?? course.id, class: "hard-term" }, list(card.term)),
        el("span", {}, list(card.tr?.[course.from])),
        el("span", { class: "muted" }, t("progress.hardCount", { wrong, right })),
      ),
    );
  const roundCount = Math.min(rows.length, HARD_ROUND_SIZE);
  return section(
    "progress-hard",
    t("progress.hard"),
    ...(rows.length
      ? [
          el("p", { class: "muted" }, t("progress.hardHint")),
          el(
            "p",
            { class: "hard-cta" },
            el("a", { href: "#/hard", class: "button" }, t("hard.startCount", { count: roundCount })),
          ),
          el("ul", { class: "list" }, rows),
        ]
      : [el("p", {}, t("progress.hardEmpty"))]),
  );
}

function statsSection({ t, locale }, stats, totals) {
  const number = new Intl.NumberFormat([locale]);
  const rows = [];
  const add = (key, value) => rows.push(el("dt", {}, t(key)), el("dd", {}, value));
  if (stats) {
    add("progress.statLearned", number.format(stats.learned));
    add("progress.statMastered", number.format(stats.mastered));
    if (stats.accuracy !== null)
      add("progress.statAccuracy", t("progress.percent", { percent: stats.accuracy }));
    add(
      "progress.statBoxes",
      stats.boxes.map((n, box) => t("progress.box", { box, n: number.format(n) })).join(" · "),
    );
  }
  add("progress.statXp", number.format(totals.xp));
  add("progress.statExercises", number.format(totals.exercises));
  add("progress.statDays", number.format(totals.activeDays));
  add("progress.statGoalDays", number.format(totals.goalDays));
  return section("progress-stats", t("progress.stats"), el("dl", { class: "stats" }, rows));
}
