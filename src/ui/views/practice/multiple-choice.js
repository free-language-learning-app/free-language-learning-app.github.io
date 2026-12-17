// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Multiple-choice round in the Practice tab (ARCHITECTURE §8, core/exercises/multiple-choice.js): the term
// in the target language, a few meanings in the learner language as buttons. Picking one is the answer.
// Choosing is easier than typing, so like the verb forms it counts towards XP and the daily goal but moves
// no Leitner box: higher boxes are earned in the typed test (D76).

import { pickPhrase } from "../../../core/design.js";
import { recordExercise } from "../../../core/learner-store.js";
import { el } from "../../dom.js";
import { goalLine } from "../../goal.js";
import { navigate } from "../../router.js";
import { playSound } from "../../sound.js";

const first = (value) => [value ?? []].flat()[0] ?? "";

// session = { questions (choiceRound), locale (target), from (learner language) }
export function choiceSession(main, ctx, session) {
  const { t, storage } = ctx;
  const { questions } = session;
  const tally = { right: 0, wrong: 0 };
  let lastDay = Promise.resolve(null);
  let index = 0;

  const counter = el("p", { class: "muted flash-counter", "aria-live": "polite" });
  const question = el("p", { class: "muted test-question" }, t("choice.question"));
  const term = el("p", { class: "flash-term", lang: session.locale });
  const options = el("div", { class: "choice-options", role: "group", "aria-label": t("choice.options") });
  const feedback = el("div", { class: "test-feedback", role: "status" });
  const actions = el("div", { class: "flash-actions" });
  const card = el("section", { class: "card flashcard", "aria-label": t("choice.title") }, question, term);

  const phrase = (kind) =>
    pickPhrase(ctx[kind] ?? [], Math.random) ?? t(kind === "cheers" ? "feedback.cheer" : "feedback.comfort");

  function show() {
    const q = questions[index];
    counter.textContent = t("verbs.progress", { done: index + 1, total: questions.length });
    term.textContent = first(q.card.term);
    options.replaceChildren(
      ...q.options.map((text) =>
        el(
          "button",
          { type: "button", class: "button secondary choice-option", lang: session.from, onclick: pick },
          el("span", { class: "choice-mark", "aria-hidden": "true" }),
          el("span", {}, text),
        ),
      ),
    );
    feedback.replaceChildren();
    actions.replaceChildren();
    options.querySelector("button")?.focus();
  }

  function pick(event) {
    const chosen = event.currentTarget;
    const q = questions[index];
    const verdict = chosen.lastChild.textContent === q.answer ? "right" : "wrong";
    tally[verdict]++;
    lastDay = recordExercise(storage, new Date(), verdict, ctx.settings.dailyGoal).catch((error) => {
      console.warn("days:", error);
      return null;
    });
    playSound(ctx.settings, verdict);
    // The right option and a wrong pick get a mark, so the result never rests on color alone
    for (const button of options.children) {
      const right = button.lastChild.textContent === q.answer;
      button.disabled = true;
      if (right || button === chosen) {
        button.dataset.verdict = right ? "right" : "wrong";
        button.firstChild.textContent = right ? "✓" : "✗";
      }
    }
    feedback.dataset.verdict = verdict;
    feedback.replaceChildren(
      el("span", { class: "test-mark", "aria-hidden": "true" }, verdict === "right" ? "✓" : "✗"),
      el(
        "span",
        {},
        verdict === "right"
          ? phrase("cheers")
          : `${phrase("comfort")} ${t("test.wrong", { answer: q.answer })}`,
      ),
    );
    const next = el(
      "button",
      { type: "button", class: "button flash-button", onclick: advance },
      t("common.next"),
    );
    actions.replaceChildren(next);
    next.focus();
  }

  function advance() {
    index++;
    if (index < questions.length) show();
    else finish();
  }

  function finish() {
    ctx.persist?.().catch(() => {});
    counter.textContent = "";
    const summary = el(
      "p",
      { class: "flash-done" },
      t("choice.summary", { right: tally.right, total: questions.length }),
    );
    card.replaceChildren(summary);
    options.remove();
    feedback.remove();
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
    actions.replaceChildren(done);
    done.focus();
  }

  main.append(counter, card, options, feedback, actions);
  show();
  return null;
}
