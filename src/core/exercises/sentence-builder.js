// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Sentence builder exercise (ARCHITECTURE §8): assemble a card's example sentence from shuffled word
// tiles, guided by the sentence translation. Pure logic, no DOM.
//
// Leading and trailing punctuation is stripped from each tile so French standalone "!" / "?" never become
// stray tiles and punctuation does not give away the first or last word. Internal punctuation (c'est,
// aujourd'hui, peut-être) and original capitalization (German nouns) stay intact; the full punctuated
// sentence is kept for the reveal.

const MIN_WORDS = 3;
const MAX_WORDS = 12;
const EDGE_PUNCT = /^[\p{P}\p{S}]+|[\p{P}\p{S}]+$/gu;

// Split a sentence into word tiles, dropping edge punctuation and empty fragments.
export function tokenizeSentence(text) {
  if (typeof text !== "string") return [];
  const trimmed = text.trim();
  if (trimmed === "") return [];
  return trimmed
    .split(/\s+/)
    .map((part) => part.replace(EDGE_PUNCT, ""))
    .filter((part) => part !== "");
}

const sameOrder = (a, b) => a.length === b.length && a.every((word, i) => word === b[i]);

// Fisher-Yates shuffle that avoids returning the already-solved order whenever at least two words differ.
export function shuffleTiles(tokens, rng = Math.random) {
  const distinct = new Set(tokens).size > 1;
  let out = [...tokens];
  for (let attempt = 0; attempt < 8; attempt++) {
    out = [...tokens];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    if (!distinct || !sameOrder(out, tokens)) return out;
  }
  if (distinct && sameOrder(out, tokens)) {
    const swap = out.findIndex((word) => word !== out[0]);
    if (swap > 0) [out[0], out[swap]] = [out[swap], out[0]];
  }
  return out;
}

// A card qualifies when its example has 3–12 words (at least 2 distinct) and a translation in `from`.
export function canBuildSentence(card, from) {
  const translation = card?.example?.tr?.[from];
  if (typeof translation !== "string" || translation.trim() === "") return false;
  const tokens = tokenizeSentence(card?.example?.text);
  return tokens.length >= MIN_WORDS && tokens.length <= MAX_WORDS && new Set(tokens).size > 1;
}

// cards = questions in order (e.g. from selectSession), from = learner language.
// → [{ card, sentence, tokens, tiles, translation }]; cards without a usable example are skipped.
export function sentenceRound(cards, from, rng = Math.random) {
  const round = [];
  for (const card of cards ?? []) {
    if (!canBuildSentence(card, from)) continue;
    const sentence = card.example.text.trim();
    const tokens = tokenizeSentence(sentence);
    const tiles = shuffleTiles(tokens, rng);
    const translation = card.example.tr[from].trim();
    round.push({ card, sentence, tokens, tiles, translation });
  }
  return round;
}

// Compare the assembled tile texts against the expected tokens. Comparing strings (not tile ids) ensures
// that swapping two identical words (e.g. "de" and "de") is still graded right.
export function gradeSentence(question, chosen) {
  const expected = question?.tokens ?? [];
  const picked = Array.isArray(chosen) ? chosen : [];
  const matches = picked.map((word, i) => word === expected[i]);
  const right = picked.length === expected.length && matches.every(Boolean);
  return { verdict: right ? "right" : "wrong", matches };
}
