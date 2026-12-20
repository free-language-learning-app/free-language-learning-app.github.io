// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// The app's voice in a round (D84): one per round, so a streak or a comeback counts within that round.
// Returns verdict → line; core/humor.js picks the kind, the design pack gives the words, the UI pack the
// fallback. Called for every verdict, also where the view shows its own hint, so the run stays honest.
import { feedbackKind, freshMood, situationalLine } from "../core/humor.js";

export function roundVoice(ctx) {
  let mood = freshMood();
  // say.kind: the kind of the last line, for the reactions in ui/react.js
  const say = (verdict) => {
    const { kind, mood: next } = feedbackKind(mood, verdict);
    mood = next;
    say.kind = kind;
    if (!kind) return undefined;
    return (
      situationalLine(ctx.phrases, kind, Math.random, next.run) ??
      ctx.t(kind === "comfort" ? "feedback.comfort" : "feedback.cheer")
    );
  };
  return say;
}
