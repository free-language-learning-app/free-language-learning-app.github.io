// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Cloze round in the Practice tab (ARCHITECTURE §8, core/exercises/cloze.js): the card's example sentence
// with its word blanked out, the meaning and the sentence translation as help; the learner types the word.
// Like multiple choice it counts towards XP and the daily goal but moves no Leitner box (D76): the sentence
// gives away a lot, so it is practice, not proof.

import { checkAnswer } from "../../../core/answer-check.js";
import { pickPhrase } from "../../../core/design.js";
import { recordExercise } from "../../../core/learner-store.js";
import { el } from "../../dom.js";
import { goalLine } from "../../goal.js";
import { navigate } from "../../router.js";
import { playSound } from "../../sound.js";

const MARK = { right: "✓", almost: "≈", wrong: "✗" };

// session = { questions (clozeRound), locale (target), from (learner language), keyboard, rules }
export function clozeSession(main, ctx, session) {
  const { t, storage } = ctx;
  const { questions } = session;
  const tally = { right: 0, almost: 0, wrong: 0 };
  let lastDay = Promise.resolve(null);
  let index = 0;
  let answered = false;

  const counter = el("p", { class: "muted flash-counter", "aria-live": "polite" });
  const question = el("p", { class: "muted test-question" }, t("cloze.question"));
  const sentence = el("p", { class: "flash-term cloze-sentence", lang: session.locale });
  const help = el("p", { class: "muted cloze-help", lang: session.from });
  const input = el("input", {
    id: "cloze-answer",
    class: "test-input",
    type: "text",
    lang: session.locale,
    autocomplete: "off",
    autocapitalize: "off",
    spellcheck: "false",
    enterkeyhint: "done",
  });
  const keys = el("div", { class: "test-keys" });
  const feedback = el("div", { class: "test-feedback", role: "status" });
  const actions = el("div", { class: "flash-actions" });
  const form = el(
    "form",
    { class: "stack", onsubmit: submit },
    el("div", { class: "field" }, el("label", { for: "cloze-answer" }, t("cloze.answer")), input, keys),
    feedback,
    actions,
  );
  const card = el(
    "section",
    { class: "card flashcard", "aria-label": t("cloze.title") },
    question,
    sentence,
    help,
  );

  const phrase = (kind) =>
    pickPhrase(ctx[kind] ?? [], Math.random) ?? t(kind === "cheers" ? "feedback.cheer" : "feedback.comfort");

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

  function insert(letter) {
    const start = input.selectionStart ?? input.value.length;
    const end = input.selectionEnd ?? start;
    input.setRangeText(letter, start, end, "end");
    input.focus();
  }

  function show() {
    const q = questions[index];
    answered = false;
    counter.textContent = t("verbs.progress", { done: index + 1, total: questions.length });
    sentence.replaceChildren(q.before, gap(null), q.after);
    help.replaceChildren(
      ...[q.meaning && t("cloze.meaning", { meaning: q.meaning }), q.translation]
        .filter(Boolean)
        .map((line) => el("span", { class: "cloze-line" }, line)),
    );
    input.value = "";
    input.readOnly = false;
    keys.replaceChildren(
      ...session.keyboard.map((letter) =>
        el(
          "button",
          {
            type: "button",
            class: "button secondary test-key",
            lang: session.locale,
            onclick: () => insert(letter),
          },
          letter,
        ),
      ),
    );
    feedback.replaceChildren();
    actions.replaceChildren(el("button", { type: "submit", class: "button flash-button" }, t("test.check")));
    input.focus();
  }

  function verdictText({ verdict, hint: why, expected }) {
    if (verdict === "right")
      return why === "accents" ? t("test.rightAccents", { answer: expected }) : phrase("cheers");
    if (verdict === "almost") return t("test.almostTypo", { answer: expected });
    return `${phrase("comfort")} ${t("test.wrong", { answer: expected })}`;
  }

  function judge() {
    const q = questions[index];
    const outcome = checkAnswer(input.value, q.answer, session.rules);
    const { verdict } = outcome;
    answered = true;
    tally[verdict]++;
    lastDay = recordExercise(storage, new Date(), verdict, ctx.settings.dailyGoal).catch((error) => {
      console.warn("days:", error);
      return null;
    });
    playSound(ctx.settings, verdict);
    sentence.replaceChildren(q.before, gap(q.answer), q.after);
    input.readOnly = true;
    keys.replaceChildren();
    feedback.dataset.verdict = verdict;
    feedback.replaceChildren(
      el("span", { class: "test-mark", "aria-hidden": "true" }, MARK[verdict]),
      el("span", {}, verdictText(outcome)),
    );
    const next = el("button", { type: "submit", class: "button flash-button" }, t("common.next"));
    actions.replaceChildren(next);
    next.focus();
  }

  function submit(event) {
    event.preventDefault();
    if (answered) {
      index++;
      if (index < questions.length) show();
      else finish();
    } else if (input.value.trim() !== "") judge();
    else input.focus();
  }

  function finish() {
    ctx.persist?.().catch(() => {});
    counter.textContent = "";
    const summary = el("p", { class: "flash-done" }, t("test.summary", tally));
    card.replaceChildren(summary);
    if (!ctx.settings.calmMode)
      lastDay.then((day) => {
        const line = goalLine(t, day, ctx.settings.dailyGoal);
        if (line) summary.after(line);
      });
    playSound(ctx.settings, "done");
    const done = el(
      "button",
      { type: "button", class: "button flash-button", onclick: () => navigate("#/practice") },
      t("common.done"),
    );
    form.replaceChildren(el("div", { class: "flash-actions" }, done));
    done.focus();
  }

  main.append(counter, card, form);
  show();
  return null;
}
