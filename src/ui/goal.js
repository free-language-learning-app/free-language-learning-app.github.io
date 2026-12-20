// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// The daily and optional weekly goal lines (§9, D96), shared by the learn card and the end of a session
import { goalInfo } from "../core/gamification.js";
import { el } from "./dom.js";

// day: a `days` record (raw or normalized), goal: settings.dailyGoal.
// Nothing learned today = no line: no nagging before the start.
export function goalLine(t, day, goal) {
  const info = goalInfo(day, goal);
  if (!info.xp) return null;
  return el(
    "p",
    { class: "streak" },
    info.reached ? t("progress.goalReached", { xp: info.xp }) : t("progress.goal", info),
  );
}

// info: weeklyGoalInfo(); null when the optional weekly goal is off
export function weeklyGoalLine(t, info) {
  if (!info) return null;
  return el(
    "p",
    { class: "streak" },
    info.reached ? t("progress.weeklyGoalReached", info) : t("progress.weeklyGoal", info),
  );
}
