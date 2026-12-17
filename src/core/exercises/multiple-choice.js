// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Multiple-choice exercise (ARCHITECTURE §8): the target-language term of a card, pick its meaning in the
// learner language from a few options. Distractors are meanings of other cards, preferably from the same
// category, so the choice is not given away by the topic. Pure logic, no DOM; random = () => [0, 1).

// Options per question (the answer included), unless the pool has fewer distinct meanings
export const CHOICE_OPTIONS = 4;

const meanings = (card, from) =>
  [card?.tr?.[from] ?? []].flat().filter((m) => typeof m === "string" && m !== "");
const fold = (text) => text.trim().toLocaleLowerCase();

function shuffle(list, random) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.min(i, Math.floor(random() * (i + 1)));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

// cards = the questions in order (e.g. selectSession), pool = every card the distractors may come from
// (levelCards). → [{ card, answer, options }] with answer = the first meaning, options = answer + up to
// size − 1 distractors in random order. A distractor never matches any meaning of the asked card (synonyms
// would make two options right). Questions with no distractor at all are left out.
export function choiceRound(cards, pool, from, random, size = CHOICE_OPTIONS) {
  const candidates = [];
  const seen = new Set();
  for (const card of pool ?? []) {
    const [first] = meanings(card, from);
    if (first === undefined || seen.has(fold(first))) continue;
    seen.add(fold(first));
    candidates.push({ text: first, category: card.category });
  }
  const round = [];
  for (const card of cards ?? []) {
    const own = meanings(card, from);
    if (own.length === 0) continue;
    const taken = new Set(own.map(fold));
    const free = candidates.filter((c) => !taken.has(fold(c.text)));
    // Same category first, each group in random order
    const near = shuffle(
      free.filter((c) => c.category === card.category),
      random,
    );
    const far = shuffle(
      free.filter((c) => c.category !== card.category),
      random,
    );
    const distractors = [...near, ...far].slice(0, Math.max(0, size - 1)).map((c) => c.text);
    if (distractors.length === 0) continue;
    round.push({ card, answer: own[0], options: shuffle([own[0], ...distractors], random) });
  }
  return round;
}
