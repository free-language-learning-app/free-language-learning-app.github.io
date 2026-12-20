// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Reads card text aloud with the Web Speech API (§8). Which voice and how fast is core/speech.js.
// Feature-detected on every use (§3): without speechSynthesis or a fitting voice the button stays hidden.
import { pickVoice } from "../core/speech.js";

const synth = () => globalThis.speechSynthesis ?? null;
// Chrome may garbage-collect an utterance nobody holds and drop it mid-sentence: keep the current one
let current = null;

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
    // Chrome on Android drops an utterance queued right after cancel(): cancel only what still runs
    if (s.speaking || s.pending) s.cancel();
    // A synth left paused (e.g. after the app was in the background) queues but never speaks
    if (s.paused) s.resume();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = voice;
    utterance.lang = voice.lang;
    utterance.rate = settings.speechRate;
    // "interrupted"/"canceled" are our own cancel(); anything else shows up in remote debugging
    utterance.onerror = (event) => {
      if (!["interrupted", "canceled"].includes(event.error)) console.warn("speech:", event.error);
    };
    utterance.onend = () => {
      if (current === utterance) current = null;
    };
    current = utterance;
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
    const s = synth();
    current = null;
    if (s?.speaking || s?.pending) s.cancel();
  } catch {
    // nothing is being read, or the API is gone
  }
}
