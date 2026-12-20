// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Sentence-builder round in the Practice tab (ARCHITECTURE §8, core/exercises/sentence-builder.js):
// the card's example sentence translated into the learner language, with its target-language words as
// shuffled tiles to tap into order. Counts towards XP and the daily goal; no Leitner move (D76).

import { gradeSentence } from "../../../core/exercises/sentence-builder.js";
import { recordExercise } from "../../../core/learner-store.js";
import { el } from "../../dom.js";
import { goalLine } from "../../goal.js";
import { react } from "../../react.js";
import { navigate } from "../../router.js";
import { playSound } from "../../sound.js";
import { roundVoice } from "../../voice.js";

// session = { questions (sentenceRound), locale (target), from (learner language) }
export function sentenceSession(main, ctx, session) {
  const { t, storage } = ctx;
  const { questions } = session;
  const tally = { right: 0, wrong: 0 };
  let lastDay = Promise.resolve(null);
  let index = 0;
  let chosen = [];
  let answered = false;
  let bankButtons = [];

  const counter = el("p", { class: "muted flash-counter", "aria-live": "polite" });
  const question = el("p", { class: "muted test-question" }, t("sentence.question"));
  const prompt = el("p", { class: "flash-term sentence-prompt", lang: session.from });
  const answer = el("div", {
    class: "sentence-tray",
    role: "group",
    "aria-label": t("sentence.answer"),
    lang: session.locale,
  });
  const bank = el("div", {
    class: "sentence-bank",
    role: "group",
    "aria-label": t("sentence.bank"),
    lang: session.locale,
  });
  const feedback = el("div", { class: "test-feedback", role: "status" });
  const actions = el("div", { class: "flash-actions" });
  const card = el(
    "section",
    { class: "card flashcard", "aria-label": t("sentence.title") },
    question,
    prompt,
    answer,
  );
  const voice = roundVoice(ctx);

  let checkBtn = null;
  let clearBtn = null;

  function renderTray() {
    if (chosen.length === 0) {
      answer.replaceChildren(el("span", { class: "muted sentence-empty" }, t("sentence.empty")));
    } else {
      answer.replaceChildren(
        ...chosen.map((item, pos) =>
          el(
            "button",
            {
              type: "button",
              class: "button secondary sentence-tile sentence-picked",
              lang: session.locale,
              "aria-label": t("sentence.remove", { word: item.text }),
              onclick: () => removeAt(pos),
            },
            el("span", { class: "choice-mark", "aria-hidden": "true" }),
            el("span", {}, item.text),
          ),
        ),
      );
    }
    const q = questions[index];
    if (checkBtn) checkBtn.disabled = chosen.length !== q.tiles.length;
    if (clearBtn) clearBtn.disabled = chosen.length === 0;
  }

  function pickTile(bankIndex) {
    if (answered) return;
    const button = bankButtons[bankIndex];
    if (!button || button.disabled) return;
    const q = questions[index];
    button.disabled = true;
    button.dataset.used = "true";
    button.setAttribute("aria-hidden", "true");
    chosen.push({ bankIndex, text: q.tiles[bankIndex] });
    renderTray();
    const nextTile =
      bankButtons.find((b, i) => i > bankIndex && !b.disabled) ?? bankButtons.find((b) => !b.disabled);
    (nextTile ?? checkBtn)?.focus();
  }

  function removeAt(pos) {
    if (answered || pos < 0 || pos >= chosen.length) return;
    const [{ bankIndex }] = chosen.splice(pos, 1);
    const button = bankButtons[bankIndex];
    if (button) {
      button.disabled = false;
      delete button.dataset.used;
      button.removeAttribute("aria-hidden");
    }
    renderTray();
    button?.focus();
  }

  function clearAll() {
    if (answered || chosen.length === 0) return;
    chosen = [];
    for (const button of bankButtons) {
      button.disabled = false;
      delete button.dataset.used;
      button.removeAttribute("aria-hidden");
    }
    renderTray();
    bankButtons[0]?.focus();
  }

  function show() {
    const q = questions[index];
    chosen = [];
    answered = false;
    counter.textContent = t("verbs.progress", { done: index + 1, total: questions.length });
    prompt.textContent = q.translation;
    bankButtons = q.tiles.map((word, bankIndex) =>
      el(
        "button",
        {
          type: "button",
          class: "button secondary sentence-tile",
          lang: session.locale,
          onclick: () => pickTile(bankIndex),
        },
        word,
      ),
    );
    bank.replaceChildren(...bankButtons);
    checkBtn = el(
      "button",
      { type: "button", class: "button flash-button", disabled: true, onclick: submit },
      t("test.check"),
    );
    clearBtn = el(
      "button",
      { type: "button", class: "button secondary", disabled: true, onclick: clearAll },
      t("sentence.clear"),
    );
    actions.replaceChildren(clearBtn, checkBtn);
    feedback.replaceChildren();
    delete feedback.dataset.verdict;
    renderTray();
    bankButtons[0]?.focus();
  }

  function submit() {
    if (answered) return;
    const q = questions[index];
    if (chosen.length !== q.tiles.length) return;
    answered = true;
    const { verdict, matches } = gradeSentence(
      q,
      chosen.map((item) => item.text),
    );
    tally[verdict]++;
    lastDay = recordExercise(storage, new Date(), verdict, ctx.settings.dailyGoal).catch((error) => {
      console.warn("days:", error);
      return null;
    });
    playSound(ctx.settings, verdict);
    for (const button of bankButtons) button.disabled = true;
    // Mark each placed tile with ✓/✗ and an outline so the result never rests on color alone
    Array.from(answer.children).forEach((button, pos) => {
      const ok = Boolean(matches[pos]);
      button.disabled = true;
      button.dataset.verdict = ok ? "right" : "wrong";
      button.firstChild.textContent = ok ? "✓" : "✗";
    });
    feedback.dataset.verdict = verdict;
    feedback.replaceChildren(
      el("span", { class: "test-mark", "aria-hidden": "true" }, verdict === "right" ? "✓" : "✗"),
      el(
        "span",
        {},
        verdict === "right"
          ? `${voice("right")} ${q.sentence}`
          : `${voice("wrong")} ${t("test.wrong", { answer: q.sentence })}`,
      ),
    );
    react(ctx, card, feedback, verdict, voice.kind);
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
    document.removeEventListener("keydown", onKey);
    ctx.persist?.().catch(() => {});
    counter.textContent = "";
    const summary = el(
      "p",
      { class: "flash-done" },
      t("choice.summary", { right: tally.right, total: questions.length }),
    );
    card.replaceChildren(summary);
    bank.remove();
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

  function onKey(event) {
    if (answered || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "Backspace" && chosen.length > 0) {
      event.preventDefault();
      removeAt(chosen.length - 1);
    }
  }

  document.addEventListener("keydown", onKey);
  main.append(counter, card, bank, feedback, actions);
  show();
  return () => document.removeEventListener("keydown", onKey);
}
