// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Learner settings (ARCHITECTURE §7: store `settings`, key `me`). Only the settings the app uses so far;
// more fields come with their features. Stored data may be old or edited by hand, so every read is
// normalized: unknown keys are dropped, invalid values fall back to the default.
import { DAILY_GOAL, DAILY_GOALS, DEFAULT_INTENSITY, INTENSITIES, WEEKLY_GOALS } from "./gamification.js";
import { isSpeechRate, SPEECH_RATE } from "./speech.js";

const KEY = "me";
const THEMES = ["system", "light", "dark"];
// BCP 47-ish, as UI pack ids: "en", "pt-BR", "zh-Hant"
const LOCALE = /^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$/;

const PACK_ID = /^[a-z0-9]+(-[a-z0-9]+)*$/;

// A local calendar day as localDay() writes it
const DAY = /^\d{4}-\d{2}-\d{2}$/;

// installed: the learner said the app is installed (browsers that cannot report it, §13)
// course: the chosen course { id: language pack, from: learner language } or null (§5.7)
// design: id of the design pack the learner picked, or null = the course's design (§5.4)
// autoUpdatePacks: update installed packs in the background at start (§6); off = the pack manager shows them
// dailyGoal: XP for the daily goal, one of DAILY_GOALS (§9)
// weeklyGoal: optional study-days goal in the last 7 days (WEEKLY_GOALS) or null = off (§9, D96)
// intensity: daily pace ("light" | "normal" | "ambitious"), decides session card count (D96)
// calmMode: hide streak, XP, daily goal, badges, weekly recap and confetti; the data keeps being recorded (§9, D65)
// sounds: short WebAudio tones for answers and the end of a session; opt-in, silent in calm mode (§9)
// speechRate: speaking rate of the card voice (core/speech.js); 1 = normal
// onlineVoices: also use voices that send the text to an online service (§16); off by default
// donateHintClosed: the local day ("YYYY-MM-DD") the learner last closed the donation hint, or null (§14, D66)
export const DEFAULT_SETTINGS = Object.freeze({
  theme: "system",
  uiLocale: null,
  installed: false,
  course: null,
  design: null,
  autoUpdatePacks: true,
  dailyGoal: DAILY_GOAL,
  weeklyGoal: null,
  intensity: DEFAULT_INTENSITY,
  calmMode: false,
  sounds: false,
  speechRate: SPEECH_RATE.default,
  onlineVoices: false,
  donateHintClosed: null,
});

const isCourse = (v) =>
  v !== null &&
  typeof v === "object" &&
  Object.keys(v).length === 2 &&
  typeof v.id === "string" &&
  PACK_ID.test(v.id) &&
  typeof v.from === "string" &&
  LOCALE.test(v.from);

const VALID = {
  theme: (v) => THEMES.includes(v),
  uiLocale: (v) => v === null || (typeof v === "string" && LOCALE.test(v)),
  installed: (v) => typeof v === "boolean",
  course: (v) => v === null || isCourse(v),
  design: (v) => v === null || (typeof v === "string" && PACK_ID.test(v)),
  autoUpdatePacks: (v) => typeof v === "boolean",
  dailyGoal: (v) => DAILY_GOALS.includes(v),
  weeklyGoal: (v) => v === null || WEEKLY_GOALS.includes(v),
  intensity: (v) => INTENSITIES.includes(v),
  calmMode: (v) => typeof v === "boolean",
  sounds: (v) => typeof v === "boolean",
  speechRate: isSpeechRate,
  onlineVoices: (v) => typeof v === "boolean",
  donateHintClosed: (v) => v === null || (typeof v === "string" && DAY.test(v)),
};

export function normalizeSettings(raw) {
  const source = raw && typeof raw === "object" ? raw : {};
  const out = {};
  for (const [key, fallback] of Object.entries(DEFAULT_SETTINGS)) {
    out[key] = Object.hasOwn(source, key) && VALID[key](source[key]) ? source[key] : fallback;
  }
  return out;
}

export async function loadSettings(storage) {
  return normalizeSettings(await storage.get("settings", KEY));
}

// Saves the normalized settings and returns them; other keys of `settings` are not stored
export async function saveSettings(storage, settings) {
  const clean = normalizeSettings(settings);
  await storage.put("settings", KEY, clean);
  return clean;
}
