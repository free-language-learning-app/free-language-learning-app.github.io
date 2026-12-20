// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Situational lines (D84): which kind of line a moment deserves, so the same "Well done!" does not
// answer every right answer. Pure: verdicts, hours and days are passed in; the texts come from the design
// pack (design.js designPhrases) and the views only render them.
import { timeOfDay } from "./gamification.js";

// Every STREAK_EVERY right answers in a row the cheer becomes a streak line ("Five in a row …").
// Not every answer: a joke that comes every time stops being one.
export const STREAK_EVERY = 5;
// A learner back after at least BACK_AFTER days without practice gets a welcome-back line
export const BACK_AFTER = 7;

export const freshMood = () => ({ run: 0, missed: false });

// mood { run, missed } + verdict "right" | "almost" | "wrong" → { kind, mood }.
// kind: "streak" (run reached a multiple of STREAK_EVERY), "comeback" (right after a miss), "cheers",
// "comfort" (wrong) or null ("almost" keeps its plain hint text). "almost" breaks the run but is no miss,
// so the next right answer is no revenge.
export function feedbackKind(mood, verdict) {
  const { run = 0, missed = false } = mood ?? {};
  if (verdict === "right") {
    const next = { run: run + 1, missed: false };
    const kind = next.run % STREAK_EVERY === 0 ? "streak" : missed ? "comeback" : "cheers";
    return { kind, mood: next };
  }
  if (verdict === "wrong") return { kind: "comfort", mood: { run: 0, missed: true } };
  return { kind: null, mood: { run: 0, missed: false } };
}

// phrases { cheers, comfort, streak, comeback } (lists), kind, random = () => [0, 1), count for {count}
// → one line, or undefined (the caller then shows the UI pack's line). Streak and comeback fall back to
// cheers, so a design without them still cheers.
export function situationalLine(phrases, kind, random, count = 0) {
  const lists = phrases ?? {};
  const own = Array.isArray(lists[kind]) && lists[kind].length ? lists[kind] : null;
  const list = own ?? (kind === "streak" || kind === "comeback" ? (lists.cheers ?? []) : []);
  if (!list.length) return undefined;
  const line = list[Math.min(list.length - 1, Math.floor(random() * list.length))];
  return line.replaceAll("{count}", String(count));
}

function dayNumber(day) {
  const [y, m, d] = day.split("-").map(Number);
  return Date.UTC(y, m - 1, d) / 86_400_000;
}

// hour (0–23), active days ("YYYY-MM-DD" with practice), today → "back" | "night" | "early" | null.
// A first visit gets nothing (onboarding speaks then); coming back after a long break wins over the hour.
export function greetingKind(hour, activeDays, today) {
  const days = activeDays ?? [];
  if (!days.length) return null;
  const last = days
    .filter((day) => day < today)
    .sort()
    .at(-1);
  if (last && !days.includes(today) && dayNumber(today) - dayNumber(last) >= BACK_AFTER) return "back";
  return timeOfDay(hour);
}

// The flashcard mascot's mood for a line kind (D90): a streak gets a party, a win after a miss a smug
// grin, the rest beams or droops. Unknown kinds (or null for "almost") get no mood.
const MOODS = { cheers: "happy", comfort: "sad", streak: "party", comeback: "smug" };
export const moodFor = (kind) => (Object.hasOwn(MOODS, kind ?? "") ? MOODS[kind] : null);
