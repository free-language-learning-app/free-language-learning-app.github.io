// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Short tones for answers and the end of a session (§9). Generated with WebAudio, so no audio files:
// this file only says which notes; ui/sound.js plays them. Opt-in, and silent in calm mode (D65).

// A note: frequency in Hz, start and length in seconds from the moment the tone is played.
// "wrong" is a soft falling pair, not a buzzer: a mistake is part of learning, not a failure.
const TONES = {
  right: [
    [659.25, 0, 0.12],
    [880, 0.09, 0.18],
  ],
  almost: [[659.25, 0, 0.16]],
  wrong: [
    [392, 0, 0.14],
    [329.63, 0.12, 0.2],
  ],
  done: [
    [523.25, 0, 0.14],
    [659.25, 0.12, 0.14],
    [783.99, 0.24, 0.14],
    [1046.5, 0.36, 0.32],
  ],
};

export const SOUND_KINDS = Object.freeze(Object.keys(TONES));

// The notes to play for kind, or [] when the learner did not opt in, chose calm mode, or kind is unknown
export function soundNotes(settings, kind) {
  if (!settings?.sounds || settings.calmMode || !Object.hasOwn(TONES, kind)) return [];
  return TONES[kind].map(([freq, start, length]) => ({ freq, start, length }));
}
