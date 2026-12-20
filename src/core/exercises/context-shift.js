// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Context shift from Leitner box 3 (Phase 6, ARCHITECTURE §8, D99): boxes 0–1 test single-word
// recognition, box 2 tests single-word production, and boxes 3–5 switch to the card's example sentence
// as cloze or listening whenever a clean word gap exists. Pure logic, no DOM.

import { CONTEXT_FROM_BOX, normalizeProgress, PRODUCTION_FROM_BOX } from "../leitner.js";
import { makeGap } from "./cloze.js";

const first = (value) => [value ?? []].flat().find((v) => typeof v === "string" && v.trim() !== "") ?? "";

// card + Leitner state → task descriptor for #/test:
// - box 0–1: { mode: "recognition", card, box }
// - box 2:   { mode: "production", card, box }
// - box 3+:  { mode: "cloze" | "listening", card, box, before, answer, after, say, meaning, translation }
//            or fallback { mode: "production", card, box } when the card has no usable example gap.
export function testTask(card, state, { from, articles = [], hasVoice = false, random = Math.random } = {}) {
  const box = normalizeProgress(state)?.box ?? 0;
  if (box < PRODUCTION_FROM_BOX) return { mode: "recognition", card, box };
  if (box < CONTEXT_FROM_BOX) return { mode: "production", card, box };

  const gap = makeGap(card, articles);
  if (!gap) return { mode: "production", card, box };

  const say = card.example.text;
  const meaning = first(card.tr?.[from]);
  const translation = typeof card.example?.tr?.[from] === "string" ? card.example.tr[from] : "";
  const mode = hasVoice && random() < 0.5 ? "listening" : "cloze";
  return { mode, card, box, ...gap, say, meaning, translation };
}
