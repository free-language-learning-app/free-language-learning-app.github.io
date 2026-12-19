// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Speech output (§8): which voice reads a card and how fast. ui/speech.js passes in the browser's
// voices and does the speaking; this file only decides, so it can be tested without a browser.
// Only voices that run on the device are used unless the learner allowed online voices (§16):
// an online voice sends the text to Google, Apple or Microsoft.

// Speaking rate for the slider: 1 is the voice's normal speed; slower helps beginners hear each sound
export const SPEECH_RATE = Object.freeze({ min: 0.5, max: 1.5, step: 0.1, default: 1 });

export function isSpeechRate(value) {
  return (
    typeof value === "number" &&
    Number.isFinite(value) &&
    value >= SPEECH_RATE.min &&
    value <= SPEECH_RATE.max &&
    // Whole steps only, with room for float noise from the slider (0.1 * 7 = 0.7000000000000001)
    Math.abs(Math.round(value / SPEECH_RATE.step) * SPEECH_RATE.step - value) < 1e-9
  );
}

const lower = (tag) =>
  String(tag ?? "")
    .replace(/_/g, "-")
    .toLowerCase();
const language = (tag) => lower(tag).split("-")[0];

// voices: SpeechSynthesisVoice-like { lang, localService, default, name }; locale: the pack's `locale`
// (es-ES). Prefers the exact locale, then the same language (es-MX for es-ES), each time the
// browser's default voice first. Returns null when no allowed voice speaks the language.
export function pickVoice(voices, locale, allowOnline = false) {
  const wanted = lower(locale);
  if (!wanted || !Array.isArray(voices)) return null;
  // Some browsers leave localService undefined; only an explicit false marks an online voice
  const allowed = voices.filter((v) => v && (allowOnline || v.localService !== false));
  const rank = (v) => (lower(v.lang) === wanted ? 0 : 2) + (v.default ? 0 : 1);
  const matching = allowed.filter((v) => language(v.lang) === language(wanted));
  if (!matching.length) return null;
  return matching.reduce((best, v) => (rank(v) < rank(best) ? v : best));
}

// The text to read for a term or an example: a list (D17) is read as its first form only,
// the others are alternatives of the same word and would sound like a stutter
export function speechText(value) {
  const first = [value ?? []].flat().find((v) => typeof v === "string" && v.trim());
  return first ? first.trim() : "";
}

// "Slower" in the listening round: three steps below the learner's speed, never below the minimum.
// Rounded to whole steps so the result is again a valid slider value.
export function slowerRate(rate) {
  const base = isSpeechRate(rate) ? rate : SPEECH_RATE.default;
  const steps = Math.round((base - SPEECH_RATE.min) / SPEECH_RATE.step) - 3;
  return Math.round((SPEECH_RATE.min + Math.max(steps, 0) * SPEECH_RATE.step) * 10) / 10;
}
