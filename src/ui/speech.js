// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Reads card text aloud with the Web Speech API (§8). Which voice and how fast is core/speech.js.
// Feature-detected on every use (§3): without speechSynthesis or a fitting voice the button stays hidden.
import { pickVoice } from "../core/speech.js";

const synth = () => globalThis.speechSynthesis ?? null;

// The voice for locale under the learner's settings, or null
export function voiceFor(settings, locale) {
  const s = synth();
  if (!s || typeof globalThis.SpeechSynthesisUtterance !== "function") return null;
  return pickVoice(s.getVoices(), locale, settings?.onlineVoices === true);
}

// Many browsers fill the voice list only after a moment; onChange runs when it changes.
// Returns the function that stops listening.
export function watchVoices(onChange) {
  const s = synth();
  if (!s?.addEventListener) return () => {};
  s.addEventListener("voiceschanged", onChange);
  return () => s.removeEventListener("voiceschanged", onChange);
}

// Reads text in locale; a new call cuts off the one still speaking. Returns false when nothing is read.
export function speak(settings, locale, text) {
  const voice = voiceFor(settings, locale);
  if (!voice || !text) return false;
  try {
    const s = synth();
    s.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = voice;
    utterance.lang = voice.lang;
    utterance.rate = settings.speechRate;
    s.speak(utterance);
    return true;
  } catch (error) {
    // Speech is a help, not a must: learning goes on without it
    console.warn("speech:", error);
    return false;
  }
}

export function stopSpeaking() {
  try {
    synth()?.cancel();
  } catch {
    // nothing is being read, or the API is gone
  }
}
