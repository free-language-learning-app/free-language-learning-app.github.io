// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Plays the tones from core/sounds.js with WebAudio: sine notes with a short fade, nothing leaves the device.
import { soundNotes } from "../core/sounds.js";

const VOLUME = 0.12;
let audio = null;

// Call from a tap or key press: browsers only start audio after a user gesture
export function playSound(settings, kind) {
  const notes = soundNotes(settings, kind);
  if (!notes.length) return;
  try {
    // One context for the whole app: browsers limit how many may exist
    audio ??= new (window.AudioContext ?? window.webkitAudioContext)();
    if (audio.state === "suspended") audio.resume().catch(() => {});
    const now = audio.currentTime;
    for (const { freq, start, length } of notes) {
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.frequency.value = freq;
      const t0 = now + start;
      // Fade in and out so the note does not click
      gain.gain.setValueAtTime(0, t0);
      gain.gain.linearRampToValueAtTime(VOLUME, t0 + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + length);
      osc.connect(gain).connect(audio.destination);
      osc.start(t0);
      osc.stop(t0 + length + 0.02);
    }
  } catch (error) {
    // No WebAudio (old browser, policy): sounds are a bonus, learning goes on
    console.warn("sound:", error);
  }
}
