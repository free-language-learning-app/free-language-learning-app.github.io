// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Lenient answer check for the typed test (ARCHITECTURE §8). Pure: the rules come from the pack of the
// language the answer is typed in (§5.2 language pack, §5.5 UI pack, `answerCheck`).
//
// verdict "right" | "almost" | "wrong"; hint null | "accents" | "article" | "typo".
// Case, extra spaces and the pack's punctuation never matter. Accents only with lenientDiacritics (then
// "right" with the hint "accents"), except the letters in keepDiacritics (año ≠ ano). A missing or
// different article is "almost", so is a typo within `typos` edits. `(…)` in an answer is a hint and
// not required.

const DEFAULT_PUNCTUATION = '.,;:!?¿¡"«»„“”';
const RANK = { right: 4, accents: 3, article: 2, typo: 1, wrong: 0 };

// A short word with one typo is often another word (si/no, the/she): typos count from this length on
const MIN_LENGTH_PER_TYPO = 4;

const list = (value) => [value ?? []].flat().filter((v) => typeof v === "string" && v.trim() !== "");

function plain(text, punctuation) {
  let out = "";
  for (const ch of text.normalize("NFC").toLowerCase()) out += punctuation.has(ch) ? " " : ch;
  return out.replace(/\s+/g, " ").trim();
}

function stripMarks(text, keep) {
  let out = "";
  for (const ch of text) out += keep.has(ch) ? ch : ch.normalize("NFD").replace(/\p{M}/gu, "");
  return out;
}

// Optimal string alignment distance: a swapped pair of letters ("teh") is one typo, not two
export function editDistance(a, b) {
  const x = [...a];
  const y = [...b];
  const d = Array.from({ length: x.length + 1 }, (_, i) => [i, ...Array(y.length).fill(0)]);
  for (let j = 1; j <= y.length; j++) d[0][j] = j;
  for (let i = 1; i <= x.length; i++) {
    for (let j = 1; j <= y.length; j++) {
      const cost = x[i - 1] === y[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && x[i - 1] === y[j - 2] && x[i - 2] === y[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }
  return d[x.length][y.length];
}

// "einladen (bezahlen)" → ["einladen (bezahlen)", "einladen"]: with and without the hint
function variants(answer) {
  const without = answer
    .replace(/\([^)]*\)/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return without && without !== answer ? [answer.replace(/[()]/g, ""), without] : [answer];
}

export function compileRules(rules = {}) {
  const typos = Number.isInteger(rules.typos) ? Math.min(Math.max(rules.typos, 0), 2) : 1;
  return {
    punctuation: new Set(typeof rules.punctuation === "string" ? rules.punctuation : DEFAULT_PUNCTUATION),
    lenient: rules.lenientDiacritics === true,
    keep: new Set(list(rules.keepDiacritics).map((c) => c.normalize("NFC").toLowerCase())),
    articles: new Set(list(rules.articles).map((a) => a.toLowerCase())),
    typos,
  };
}

// "la cuenta" → { article: "la", rest: "cuenta" }; a lone article stays the word itself
function splitArticle(text, articles) {
  const space = text.indexOf(" ");
  if (space < 0) return { article: "", rest: text };
  const first = text.slice(0, space);
  return articles.has(first) ? { article: first, rest: text.slice(space + 1) } : { article: "", rest: text };
}

const typoLimit = (expected, typos) =>
  Math.min(typos, Math.floor([...expected].length / MIN_LENGTH_PER_TYPO));

function judge(input, expected, r) {
  if (input === expected) return "right";
  const loose = (s) => (r.lenient ? stripMarks(s, r.keep) : s);
  if (r.lenient && loose(input) === loose(expected)) return "accents";
  const a = splitArticle(input, r.articles);
  const b = splitArticle(expected, r.articles);
  if (a.article !== b.article && a.rest !== "" && loose(a.rest) === loose(b.rest)) return "article";
  const limit = typoLimit(b.rest, r.typos);
  if (limit > 0 && editDistance(loose(input), loose(expected)) <= limit) return "typo";
  if (limit > 0 && a.article !== b.article && editDistance(loose(a.rest), loose(b.rest)) <= limit) {
    return "typo";
  }
  return "wrong";
}

const verdictOf = (kind) =>
  kind === "right" || kind === "accents" ? "right" : kind === "wrong" ? "wrong" : "almost";

// input: what the learner typed; accepted: the answers of the card (string or list, first = shown);
// rules: the `answerCheck` of the answer's language (raw or compiled).
// → { verdict, hint, expected }: expected is the accepted answer closest to the input (or the first).
export function checkAnswer(input, accepted, rules = {}) {
  const r = rules.punctuation instanceof Set ? rules : compileRules(rules);
  const answers = list(accepted);
  const typed = plain(String(input ?? ""), r.punctuation);
  let best = { kind: "wrong", expected: answers[0] ?? "" };
  if (typed !== "") {
    for (const answer of answers) {
      for (const variant of variants(answer)) {
        const kind = judge(typed, plain(variant, r.punctuation), r);
        if (RANK[kind] > RANK[best.kind]) best = { kind, expected: answer };
        if (kind === "right") break;
      }
      if (best.kind === "right") break;
    }
  }
  const { kind, expected } = best;
  return { verdict: verdictOf(kind), hint: kind === "right" || kind === "wrong" ? null : kind, expected };
}
