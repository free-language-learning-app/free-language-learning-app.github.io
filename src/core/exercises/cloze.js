// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Cloze exercise (ARCHITECTURE §8): the example sentence of a card with the card's word blanked out; the
// learner types the missing word, helped by the meaning and the sentence translation. Pure logic, no DOM.
//
// The gap is the word exactly as it stands in the sentence (case aside), so a card only qualifies when one
// of its terms appears there as a whole word. Inflected forms (groß → großen) are not guessed: a wrong
// stem rule would blank the wrong word, and the answer must be typeable from what the learner sees.

const list = (value) => [value ?? []].flat().filter((v) => typeof v === "string" && v.trim() !== "");

// "groß (Körper)" → "groß": the brackets are a hint, not part of the word
const bare = (term) =>
  term
    .replace(/\([^)]*\)/g, " ")
    .replace(/\s+/g, " ")
    .trim();

// A letter or mark (\p{L}\p{M}) or digit next to the match means it is only part of a word
const WORD = /[\p{L}\p{M}\p{N}]/u;

function findWhole(text, word) {
  if (word === "") return -1;
  const hay = text.toLocaleLowerCase();
  const needle = word.toLocaleLowerCase();
  // Lowercasing can change the length (İ → i̇): then positions would not map back, so give up
  if (hay.length !== text.length || needle.length !== word.length) return -1;
  for (let at = hay.indexOf(needle); at !== -1; at = hay.indexOf(needle, at + 1)) {
    const before = text[at - 1] ?? "";
    const after = text[at + needle.length] ?? "";
    if (!WORD.test(before) && !WORD.test(after)) return at;
  }
  return -1;
}

// The candidates to blank, longest first (so "der Hund" wins over "Hund"); an article in front of a
// noun ("der Hund") is also tried without it, because the sentence often uses another article.
function candidates(card, articles) {
  const out = new Set();
  for (const term of list(card?.term)) {
    const word = bare(term);
    if (word === "") continue;
    out.add(word);
    const [head, ...rest] = word.split(" ");
    if (rest.length > 0 && articles.has(head.toLocaleLowerCase())) out.add(rest.join(" "));
  }
  return [...out].sort((a, b) => b.length - a.length);
}

// card → { before, answer, after } or null. answer is the sentence's own spelling of the word.
export function makeGap(card, articles = []) {
  const text = card?.example?.text;
  if (typeof text !== "string" || text.trim() === "") return null;
  const lowered = new Set(list(articles).map((a) => a.toLocaleLowerCase()));
  for (const word of candidates(card, lowered)) {
    const at = findWhole(text, word);
    if (at === -1) continue;
    return {
      before: text.slice(0, at),
      answer: text.slice(at, at + word.length),
      after: text.slice(at + word.length),
    };
  }
  return null;
}

// cards = the questions in order (e.g. selectSession). from = learner language (for the hints),
// articles = the pack's answerCheck.articles. → [{ card, before, answer, after, meaning, translation }];
// cards without a usable gap are left out.
export function clozeRound(cards, from, articles = []) {
  const round = [];
  for (const card of cards ?? []) {
    const gap = makeGap(card, articles);
    if (!gap) continue;
    const meaning = list(card.tr?.[from])[0] ?? "";
    const translation = typeof card.example?.tr?.[from] === "string" ? card.example.tr[from] : "";
    round.push({ card, ...gap, meaning, translation });
  }
  return round;
}
