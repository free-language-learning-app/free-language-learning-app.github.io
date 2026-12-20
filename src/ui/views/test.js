// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Typed test (ARCHITECTURE §8), route #/test for the chosen course and level. Boxes 0–1 ask for the
// meaning (target → learner language), box 2+ for the word itself (learner → target language). The check
// is core/answer-check.js with the rules of the language typed in; the boxes move by core/leitner.js.
// A rating is saved as soon as it is shown, so leaving the view loses nothing.

import { checkAnswer, compileRules } from "../../core/answer-check.js";
import { activeCategories, courseOverview } from "../../core/courses.js";
import { isPerfectTest, sessionSizeFor } from "../../core/gamification.js";
import {
  loadCourseCategories,
  loadCourseLevel,
  loadProgress,
  recordExercise,
  recordPerfectTest,
  recordResultChange,
  saveProgress,
} from "../../core/learner-store.js";
import { availableLevels, levelCards, rateTest, selectSession, testDirection } from "../../core/leitner.js";
import { findPack } from "../../core/packs.js";
import { speechText } from "../../core/speech.js";
import { trackCelebrations } from "../celebrate.js";
import { showConfetti } from "../confetti.js";
import { el } from "../dom.js";
import { goalLine } from "../goal.js";
import { loadCourse, loadPack } from "../packs.js";
import { react } from "../react.js";
import { navigate } from "../router.js";
import { playSound } from "../sound.js";
import { speak, stopSpeaking, voiceFor, watchVoices } from "../speech.js";
import { roundVoice } from "../voice.js";
import { currentCourse } from "./course.js";

const shown = (value) => [value ?? []].flat().join(", ");
const MARK = { right: "✓", almost: "≈", wrong: "✗" };

// Rules for answers typed in the learner language: its UI pack (§5.5); none → the defaults
async function learnerRules(registry, from) {
  const entry = findPack(registry, "ui", from);
  if (!entry) return {};
  try {
    return (await loadPack(entry)).answerCheck ?? {};
  } catch {
    return {};
  }
}

export function testView(main, ctx) {
  const { t, registry, storage } = ctx;
  const course = currentCourse(ctx);
  if (!course) {
    location.replace("#/learn");
    return null;
  }
  let alive = true;
  let stop = null;
  const status = el("p", { role: "status", class: "muted" }, t("common.loading"));
  main.append(el("h1", { tabindex: -1 }, t("test.title")), status);

  const entry = findPack(registry, "language", course.id);
  Promise.all([
    loadCourse(entry, course.from),
    loadCourseLevel(storage, course.id).catch(() => null),
    loadProgress(storage, course.id).catch(() => new Map()),
    learnerRules(registry, course.from),
    loadCourseCategories(storage, course.id).catch(() => null),
  ])
    .then(([pack, level, progress, rules, chosen]) => {
      if (!alive) return;
      if (!level || !availableLevels(pack, course.from).includes(level)) return navigate("#/learn");
      const topics = courseOverview(pack, course.from, ctx.locale).categories.map((c) => c.id);
      const cards = levelCards(pack, course.from, level, activeCategories(chosen, topics));
      const picked = selectSession(cards, progress, new Date(), sessionSizeFor(ctx.settings.intensity));
      if (picked.cards.length === 0) {
        status.textContent = t("learn.allDone");
        main.append(el("a", { href: "#/learn", class: "button" }, t("common.done")));
        return;
      }
      status.remove();
      stop = testSession(main, ctx, {
        packId: course.id,
        locale: pack.locale ?? course.id,
        from: course.from,
        keyboard: pack.keyboard ?? [],
        rules: { target: compileRules(pack.answerCheck), learner: compileRules(rules) },
        cards: picked.cards,
        progress,
        pack,
      });
    })
    .catch((error) => {
      console.warn("test:", error);
      if (!alive) return;
      status.textContent = t("course.loadFailed");
      main.append(
        el(
          "button",
          { type: "button", class: "button", onclick: () => navigate("#/test") },
          t("common.retry"),
        ),
      );
    });
  return () => {
    alive = false;
    stop?.();
  };
}

function testSession(main, ctx, session) {
  const { t, storage } = ctx;
  const tally = { right: 0, almost: 0, wrong: 0 };
  // The newest write to `days`: the summary shows the daily goal once it is saved
  let lastDay = Promise.resolve(null);
  // Rank, stickers and goal before the first answer, for the celebration at the end (D70)
  const celebrate = trackCelebrations(ctx, session.pack, session.from, session.progress);
  let index = 0;
  let current = null; // { card, before, result, direction }

  const counter = el("p", { class: "muted flash-counter", "aria-live": "polite" });
  const question = el("p", { class: "muted test-question" });
  const prompt = el("p", { class: "flash-term" });
  const input = el("input", {
    id: "test-answer",
    class: "test-input",
    type: "text",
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
    el("div", { class: "field" }, el("label", { for: "test-answer" }, t("test.answer")), input, keys),
    feedback,
    actions,
  );
  // Reads the target-language word (§8). Hidden without a device voice for the pack locale (§3), and in
  // production until the answer is checked: hearing the word first would give it away.
  const listen = el(
    "button",
    {
      type: "button",
      class: "button secondary flash-listen",
      hidden: true,
      onclick: () => speak(ctx.settings, session.locale, speechText(current?.card.term)),
    },
    el("span", { "aria-hidden": "true" }, "🔊"),
    el("span", {}, t("learn.listen")),
  );
  const card = el(
    "section",
    { class: "card flashcard", "aria-label": t("test.title") },
    question,
    prompt,
    listen,
  );

  // The voice list can arrive late or change (ui/speech.js)
  function updateListen() {
    const open = current && (current.direction !== "production" || current.result);
    listen.hidden = !(open && voiceFor(ctx.settings, session.locale) && speechText(current.card.term));
  }
  const stopWatching = watchVoices(updateListen);

  // A special letter goes in at the cursor; focus stays in the field for typing on
  function insert(letter) {
    const start = input.selectionStart ?? input.value.length;
    const end = input.selectionEnd ?? start;
    input.setRangeText(letter, start, end, "end");
    input.focus();
  }

  function show() {
    const cardData = session.cards[index];
    const before = session.progress.get(cardData.id);
    const direction = testDirection(before);
    current = { card: cardData, before, result: null, direction };
    const production = direction === "production";
    counter.textContent = t("learn.progress", { done: index + 1, total: session.cards.length });
    question.textContent = t(production ? "test.production" : "test.recognition");
    prompt.textContent = production ? shown(cardData.tr?.[session.from]) : shown(cardData.term);
    prompt.lang = production ? session.from : session.locale;
    input.lang = production ? session.locale : session.from;
    input.value = "";
    input.readOnly = false;
    keys.replaceChildren(
      ...(production ? session.keyboard : []).map((letter) =>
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
    stopSpeaking();
    updateListen();
    actions.replaceChildren(el("button", { type: "submit", class: "button flash-button" }, t("test.check")));
    input.focus();
  }

  function record(result) {
    const { card: cardData, before } = current;
    // "I was right" changes a verdict, it is no second exercise: only the XP difference counts
    const write = current.result
      ? recordResultChange(storage, new Date(), current.result, result, ctx.settings.dailyGoal)
      : recordExercise(storage, new Date(), result, ctx.settings.dailyGoal, !before?.seen);
    lastDay = write.catch((error) => {
      console.warn("days:", error);
      return null;
    });
    if (current.result) tally[current.result]--;
    current.result = result;
    tally[result]++;
    const state = rateTest(before, result, new Date());
    session.progress.set(cardData.id, state);
    // A failed write costs this one rating after a restart; the test goes on
    saveProgress(storage, session.packId, cardData.id, state).catch((error) =>
      console.warn("progress:", error),
    );
  }

  // A plain right answer gets a cheer (or a streak / comeback line, D84), a wrong one a comfort line
  // before the answer (D58); "almost" and the accents hint keep their plain text, the hint is the point
  const voice = roundVoice(ctx);

  function verdictText({ verdict, hint, expected }) {
    const line = voice(verdict);
    if (verdict === "right") return hint === "accents" ? t("test.rightAccents", { answer: expected }) : line;
    if (verdict === "almost")
      return t(hint === "article" ? "test.almostArticle" : "test.almostTypo", { answer: expected });
    return `${line} ${t("test.wrong", { answer: expected })}`;
  }

  function judge() {
    const { card: cardData, direction } = current;
    const production = direction === "production";
    const accepted = production ? cardData.term : cardData.tr?.[session.from];
    const outcome = checkAnswer(
      input.value,
      accepted,
      production ? session.rules.target : session.rules.learner,
    );
    record(outcome.verdict);
    updateListen();
    playSound(ctx.settings, outcome.verdict);
    input.readOnly = true;
    keys.replaceChildren();
    feedback.dataset.verdict = outcome.verdict;
    feedback.replaceChildren(
      el("span", { class: "test-mark", "aria-hidden": "true" }, MARK[outcome.verdict]),
      el("span", {}, verdictText(outcome)),
    );
    react(ctx, card, feedback, outcome.verdict, voice.kind);
    const next = el("button", { type: "submit", class: "button flash-button" }, t("common.next"));
    const override =
      outcome.verdict === "right"
        ? null
        : el(
            "button",
            {
              type: "button",
              class: "button secondary flash-button",
              onclick: () => {
                record("right");
                feedback.dataset.verdict = "right";
                feedback.replaceChildren(
                  el("span", { class: "test-mark", "aria-hidden": "true" }, MARK.right),
                  el("span", {}, t("test.overridden")),
                );
                override.remove();
                next.focus();
              },
            },
            t("test.iWasRight"),
          );
    actions.replaceChildren(...[override, next].filter(Boolean));
    next.focus();
  }

  // Enter checks the answer, the next Enter goes on; an empty field is not checked
  function submit(event) {
    event.preventDefault();
    if (current.result) {
      index++;
      if (index < session.cards.length) show();
      else finish();
    } else if (input.value.trim() !== "") judge();
    else input.focus();
  }

  function finish() {
    ctx.persist?.().catch(() => {});
    counter.textContent = "";
    // Counted in calm mode too, only the display of badges is hidden there (D65, D67)
    if (isPerfectTest(tally)) recordPerfectTest(storage, new Date()).catch(() => {});
    stopWatching();
    const summary = el("p", { class: "flash-done" }, t("test.summary", tally));
    card.replaceChildren(summary);
    // Calm mode (D65): no goal line, no confetti; the session itself was recorded as usual
    if (!ctx.settings.calmMode) {
      lastDay.then((day) => {
        const line = goalLine(t, day, ctx.settings.dailyGoal);
        if (line) summary.after(line);
      });
      celebrate.end(lastDay).then((box) => box && card.after(box));
      showConfetti(main, ctx.confetti);
    }
    playSound(ctx.settings, "done");
    const done = el(
      "button",
      { type: "button", class: "button flash-button", onclick: () => navigate("#/learn") },
      t("common.done"),
    );
    form.replaceChildren(el("div", { class: "flash-actions" }, done));
    done.focus();
  }

  main.append(counter, card, form);
  show();
  return () => {
    stopWatching();
    stopSpeaking();
  };
}
