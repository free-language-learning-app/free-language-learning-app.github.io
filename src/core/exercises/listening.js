// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Listening exercise (ARCHITECTURE §8): a device voice reads a card's word, the learner types what they
// heard. Pure logic, no DOM; the speaking itself is ui/speech.js.
//
// The word is read as its first form without the bracket hint ("groß (Körper)" → "groß"): a voice would
// read the hint aloud, and the learner could not tell it from the word. Every form of the card counts as
// right, because they sound alike or are equally good answers to what was heard.

const list = (value) => [value ?? []].flat().filter((v) => typeof v === "string" && v.trim() !== "");

const bare = (term) =>
  term
    .replace(/\([^)]*\)/g, " ")
    .replace(/\s+/g, " ")
    .trim();

// The text a voice reads for the card, or "" when there is nothing to read
export function listenText(card) {
  return (
    list(card?.term)
      .map(bare)
      .find((word) => word !== "") ?? ""
  );
}

// cards = the questions in order (e.g. selectSession), from = learner language (meaning shown after the
// answer). → [{ card, say, answers, meaning }]; cards with nothing to read are left out.
export function listeningRound(cards, from) {
  const round = [];
  for (const card of cards ?? []) {
    const say = listenText(card);
    if (say === "") continue;
    const answers = list(card.term)
      .map(bare)
      .filter((word) => word !== "");
    round.push({ card, say, answers, meaning: list(card.tr?.[from])[0] ?? "" });
  }
  return round;
}
