// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Matching-pairs round in the Practice tab (ARCHITECTURE §8, core/exercises/matching-pairs.js):
// pair 5–6 target-language words with their learner-language translations. Optional personal best time
// without countdown pressure (hidden in calm mode). Counts towards XP and the daily goal; no Leitner move (D76).

import {
  checkPair,
  elapsedSeconds,
  formatDuration,
  isNewBest,
  MATCH_PAIRS,
} from "../../../core/exercises/matching-pairs.js";
import { loadMatchBest, recordExercise, saveMatchBest } from "../../../core/learner-store.js";
import { el } from "../../dom.js";
import { goalLine } from "../../goal.js";
import { react } from "../../react.js";
import { navigate } from "../../router.js";
import { playSound } from "../../sound.js";
import { roundVoice } from "../../voice.js";

const MISMATCH_MS = 550;

// session = { board, makeRound, locale (target), from (learner language), courseId }
export function matchingSession(main, ctx, session) {
  const { t, storage } = ctx;
  let alive = true;
  let board = session.board;
  let matchedCount = 0;
  let mistakes = 0;
  let startTime = null;
  let lastDay = Promise.resolve(null);
  let missedIds = new Set();
  let selectedLeft = null;
  let selectedRight = null;
  let leftButtons = new Map();
  let rightButtons = new Map();
  let mismatchTimer = null;
  let mismatchButtons = [];

  const counter = el("p", { class: "muted flash-counter", "aria-live": "polite" });
  const question = el("p", { class: "muted test-question" }, t("match.question"));
  const leftCol = el("div", {
    class: "match-col",
    role: "group",
    "aria-label": t("match.terms"),
    lang: session.locale,
  });
  const rightCol = el("div", {
    class: "match-col",
    role: "group",
    "aria-label": t("match.translations"),
    lang: session.from,
  });
  const grid = el("div", { class: "match-board" }, leftCol, rightCol);
  const card = el("section", { class: "card flashcard", "aria-label": t("match.title") }, question, grid);
  const feedback = el("div", { class: "test-feedback", role: "status" });
  const actions = el("div", { class: "flash-actions" });
  const voice = roundVoice(ctx);

  function clearMismatch() {
    if (mismatchTimer !== null) {
      clearTimeout(mismatchTimer);
      mismatchTimer = null;
    }
    for (const btn of mismatchButtons) {
      delete btn.dataset.verdict;
      if (!btn.dataset.matched) btn.firstChild.textContent = "";
    }
    mismatchButtons = [];
  }

  function clearSelection() {
    if (selectedLeft) {
      selectedLeft.button.setAttribute("aria-pressed", "false");
      selectedLeft = null;
    }
    if (selectedRight) {
      selectedRight.button.setAttribute("aria-pressed", "false");
      selectedRight = null;
    }
  }

  function nextUnmatchedButton() {
    for (const btn of leftButtons.values()) if (!btn.disabled) return btn;
    for (const btn of rightButtons.values()) if (!btn.disabled) return btn;
    return null;
  }

  function updateCounter() {
    counter.textContent = t("match.progress", { done: matchedCount, total: board.pairs.length });
  }

  function makeTile(side, item) {
    const button = el(
      "button",
      {
        type: "button",
        class: "button secondary match-tile",
        "aria-pressed": "false",
        lang: side === "left" ? session.locale : session.from,
        onclick: () => pick(side, item, button),
      },
      el("span", { class: "choice-mark", "aria-hidden": "true" }),
      el("span", { class: "match-label" }, item.text),
    );
    button.dataset.id = item.id;
    return button;
  }

  function pick(side, item, button) {
    if (button.disabled) return;
    clearMismatch();
    if (startTime === null) startTime = Date.now();

    if (side === "left") {
      if (selectedLeft?.id === item.id) {
        button.setAttribute("aria-pressed", "false");
        selectedLeft = null;
        return;
      }
      if (selectedLeft) selectedLeft.button.setAttribute("aria-pressed", "false");
      selectedLeft = { id: item.id, text: item.text, button };
      button.setAttribute("aria-pressed", "true");
    } else {
      if (selectedRight?.id === item.id) {
        button.setAttribute("aria-pressed", "false");
        selectedRight = null;
        return;
      }
      if (selectedRight) selectedRight.button.setAttribute("aria-pressed", "false");
      selectedRight = { id: item.id, text: item.text, button };
      button.setAttribute("aria-pressed", "true");
    }

    if (selectedLeft && selectedRight) evaluate();
  }

  function evaluate() {
    const left = selectedLeft;
    const right = selectedRight;
    selectedLeft = null;
    selectedRight = null;
    left.button.setAttribute("aria-pressed", "false");
    right.button.setAttribute("aria-pressed", "false");

    if (checkPair(left.id, right.id)) {
      for (const btn of [left.button, right.button]) {
        btn.disabled = true;
        btn.dataset.matched = "true";
        btn.firstChild.textContent = "✓";
      }
      matchedCount++;
      updateCounter();
      const verdict = missedIds.has(left.id) ? "almost" : "right";
      lastDay = recordExercise(storage, new Date(), verdict, ctx.settings.dailyGoal).catch((error) => {
        console.warn("days:", error);
        return null;
      });
      playSound(ctx.settings, "right");
      feedback.dataset.verdict = "right";
      feedback.replaceChildren(
        el("span", { class: "test-mark", "aria-hidden": "true" }, "✓"),
        el("span", {}, `${left.text} – ${right.text}`),
      );
      if (matchedCount >= board.pairs.length) {
        finish();
      } else {
        nextUnmatchedButton()?.focus();
      }
      return;
    }

    mistakes++;
    missedIds.add(left.id);
    missedIds.add(right.id);
    mismatchButtons = [left.button, right.button];
    for (const btn of mismatchButtons) {
      btn.dataset.verdict = "wrong";
      btn.firstChild.textContent = "✗";
    }
    playSound(ctx.settings, "wrong");
    feedback.dataset.verdict = "wrong";
    feedback.replaceChildren(
      el("span", { class: "test-mark", "aria-hidden": "true" }, "✗"),
      el("span", {}, voice("wrong")),
    );
    mismatchTimer = setTimeout(clearMismatch, MISMATCH_MS);
  }

  function startBoard(nextBoard) {
    clearMismatch();
    clearSelection();
    board = nextBoard;
    matchedCount = 0;
    mistakes = 0;
    startTime = null;
    missedIds = new Set();
    leftButtons = new Map();
    rightButtons = new Map();

    leftCol.replaceChildren(
      ...board.left.map((item) => {
        const btn = makeTile("left", item);
        leftButtons.set(item.id, btn);
        return btn;
      }),
    );
    rightCol.replaceChildren(
      ...board.right.map((item) => {
        const btn = makeTile("right", item);
        rightButtons.set(item.id, btn);
        return btn;
      }),
    );

    card.replaceChildren(question, grid);
    feedback.replaceChildren();
    delete feedback.dataset.verdict;
    if (!feedback.isConnected) card.after(feedback);
    actions.replaceChildren();
    updateCounter();
    leftButtons.values().next().value?.focus();
  }

  function finish() {
    clearMismatch();
    const seconds = elapsedSeconds(Date.now() - (startTime ?? Date.now()));
    const pairCount = board.pairs.length;
    ctx.persist?.().catch(() => {});
    counter.textContent = "";

    const summary = el(
      "p",
      { class: "flash-done" },
      mistakes === 0
        ? t("match.summaryClean", { total: pairCount })
        : t("match.summaryMistakes", { total: pairCount, mistakes }),
    );
    card.replaceChildren(summary);
    feedback.remove();

    if (!ctx.settings.calmMode) {
      const timeLine = el("p", { class: "muted" }, t("match.time", { time: formatDuration(seconds) }));
      summary.after(timeLine);
      loadMatchBest(storage, session.courseId)
        .then(async (prevBest) => {
          if (!alive || !timeLine.isConnected) return;
          if (isNewBest(seconds, prevBest, pairCount, MATCH_PAIRS)) {
            await saveMatchBest(storage, session.courseId, seconds, new Date()).catch(() => {});
            if (!alive || !timeLine.isConnected) return;
            timeLine.textContent = t("match.newBest", { time: formatDuration(seconds) });
          } else if (prevBest !== null && pairCount >= MATCH_PAIRS) {
            timeLine.textContent = t("match.timeWithBest", {
              time: formatDuration(seconds),
              best: formatDuration(prevBest),
            });
          }
        })
        .catch(() => {});
      lastDay.then((day) => {
        if (!alive || !summary.isConnected) return;
        const line = goalLine(t, day, ctx.settings.dailyGoal);
        if (line) card.append(line);
      });
      react(ctx, card, summary, mistakes === 0 ? "right" : "almost", voice.kind);
    }

    playSound(ctx.settings, "done");
    const buttons = [];
    if (session.makeRound) {
      buttons.push(
        el(
          "button",
          {
            type: "button",
            class: "button secondary",
            onclick: () => {
              const next = session.makeRound();
              if (next) startBoard(next);
              else navigate("#/practice");
            },
          },
          t("match.again"),
        ),
      );
    }
    const done = el(
      "button",
      { type: "button", class: "button flash-button", onclick: () => navigate("#/practice") },
      t("common.done"),
    );
    buttons.push(done);
    actions.replaceChildren(...buttons);
    done.focus();
  }

  function onKey(event) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "Escape" && (selectedLeft || selectedRight)) {
      event.preventDefault();
      clearSelection();
    }
  }

  document.addEventListener("keydown", onKey);
  main.append(counter, card, feedback, actions);
  startBoard(board);

  return () => {
    alive = false;
    clearMismatch();
    document.removeEventListener("keydown", onKey);
  };
}
