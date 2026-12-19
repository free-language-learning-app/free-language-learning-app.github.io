// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Cloze round in the Practice tab (ARCHITECTURE §8, core/exercises/cloze.js): the card's example sentence
// with its word blanked out, the meaning and the sentence translation as help; the learner types the word.
// The round itself (input, grading, summary) is practice/typed-round.js. No Leitner move (D76): the
// sentence gives away a lot, so it is practice, not proof.

import { el } from "../../dom.js";
import { typedRound } from "./typed-round.js";

// session = { questions (clozeRound), locale (target), from (learner language), keyboard, rules }
export function clozeSession(main, ctx, session) {
  const { t } = ctx;
  const question = el("p", { class: "muted test-question" }, t("cloze.question"));
  const sentence = el("p", { class: "flash-term cloze-sentence", lang: session.locale });
  const help = el("p", { class: "muted cloze-help", lang: session.from });

  // The gap shows as a line; screen readers hear "gap" instead of a row of underscores
  const gap = (filled) =>
    filled
      ? el("mark", { class: "cloze-gap" }, filled)
      : el(
          "span",
          { class: "cloze-gap" },
          el("span", { "aria-hidden": "true" }, "_____"),
          el("span", { class: "visually-hidden", lang: ctx.locale }, t("cloze.gap")),
        );

  return typedRound(main, ctx, session, {
    id: "cloze-answer",
    label: t("cloze.answer"),
    title: t("cloze.title"),
    parts: [question, sentence, help],
    show(q) {
      sentence.replaceChildren(q.before, gap(null), q.after);
      help.replaceChildren(
        ...[q.meaning && t("cloze.meaning", { meaning: q.meaning }), q.translation]
          .filter(Boolean)
          .map((line) => el("span", { class: "cloze-line" }, line)),
      );
    },
    accepted: (q) => q.answer,
    reveal: (q) => sentence.replaceChildren(q.before, gap(q.answer), q.after),
  });
}
