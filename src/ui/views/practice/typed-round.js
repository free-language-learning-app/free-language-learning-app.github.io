// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// The shared course of a typed round in the Practice tab (verb forms, cloze, listening): counter, a card
// with the question, an input with the pack's extra letters, grading with core/answer-check.js, the
// verdict, "Next" and the summary at the end. Each exercise only fills in its question and what it shows
// once answered, so the rounds cannot drift apart in feel, XP or accessibility.
// Like multiple choice the rounds count towards XP and the daily goal but move no Leitner box (D76).

import { checkAnswer } from "../../../core/answer-check.js";
import { pickPhrase } from "../../../core/design.js";
import { recordExercise } from "../../../core/learner-store.js";
import { el } from "../../dom.js";
import { goalLine } from "../../goal.js";
import { navigate } from "../../router.js";
import { playSound } from "../../sound.js";

const MARK = { right: "✓", almost: "≈", wrong: "✗" };

// session = { questions, locale (target), keyboard, rules }
// spec = {
//   id: the input's id, label: its label, title: the card's accessible name,
//   parts: the elements inside the card (the question), before: elements above the counter (optional),
//   show(q): fills the parts for question q, accepted(q): the answers that count,
//   reveal(q, outcome): optional, runs after grading, cleanup(): optional, runs when the view goes
// }
// → cleanup function for the view
export function typedRound(main, ctx, session, spec) {
  const { t, storage } = ctx;
  const { questions } = session;
  const tally = { right: 0, almost: 0, wrong: 0 };
  let lastDay = Promise.resolve(null);
  let index = 0;
  let answered = false;

  const counter = el("p", { class: "muted flash-counter", "aria-live": "polite" });
  const input = el("input", {
    id: spec.id,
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
    el("div", { class: "field" }, el("label", { for: spec.id }, spec.label), input, keys),
    feedback,
    actions,
  );
  const card = el("section", { class: "card flashcard", "aria-label": spec.title }, ...spec.parts);

  const phrase = (kind) =>
    pickPhrase(ctx[kind] ?? [], Math.random) ?? t(kind === "cheers" ? "feedback.cheer" : "feedback.comfort");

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
    spec.show(q);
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
    const outcome = checkAnswer(input.value, spec.accepted(q), session.rules);
    const { verdict } = outcome;
    answered = true;
    tally[verdict]++;
    lastDay = recordExercise(storage, new Date(), verdict, ctx.settings.dailyGoal).catch((error) => {
      console.warn("days:", error);
      return null;
    });
    playSound(ctx.settings, verdict);
    spec.reveal?.(q, outcome);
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

  main.append(...(spec.before ?? []), counter, card, form);
  show();
  return () => spec.cleanup?.();
}
