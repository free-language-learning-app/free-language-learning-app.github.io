// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Crack hard words (5-card round, Phase 6), route #/hard: targeted mini-round for the learner's 5
// toughest words with progressive scaffolding (listen + example/mnemonic → cloze/hinted → free typing).
// Three right answers in a row mark a word as "cracked" with a mascot celebration and lift its Leitner
// box once via rateTest (D76).

import { checkAnswer, compileRules } from "../../core/answer-check.js";
import {
  answerHardStep,
  CRACK_STREAK,
  createHardRound,
  currentStep,
} from "../../core/exercises/hard-words.js";
import { loadProgress, recordExercise, saveProgress } from "../../core/learner-store.js";
import { rateTest } from "../../core/leitner.js";
import { loadMnemonics } from "../../core/notes.js";
import { findPack } from "../../core/packs.js";
import { speechText } from "../../core/speech.js";
import { trackCelebrations } from "../celebrate.js";
import { showConfetti } from "../confetti.js";
import { el } from "../dom.js";
import { goalLine } from "../goal.js";
import { loadCourse } from "../packs.js";
import { coach, react } from "../react.js";
import { navigate } from "../router.js";
import { playSound } from "../sound.js";
import { speak, stopSpeaking, voiceFor, watchVoices } from "../speech.js";
import { roundVoice } from "../voice.js";
import { currentCourse } from "./course.js";

const first = (value) => [value ?? []].flat()[0] ?? "";
const shown = (value) => [value ?? []].flat().join(", ");
const MARK = { right: "✓", almost: "≈", wrong: "✗" };

const STAGE_LABEL = {
  scaffold: "hard.stageScaffold",
  cloze: "hard.stageCloze",
  hinted: "hard.stageHinted",
  typed: "hard.stageTyped",
};

export function hardWordsView(main, ctx) {
  const { t, registry, storage } = ctx;
  const course = currentCourse(ctx);
  if (!course) {
    location.replace("#/progress");
    return null;
  }
  let alive = true;
  let stop = null;
  const status = el("p", { role: "status", class: "muted" }, t("common.loading"));
  main.append(
    el(
      "a",
      { href: "#/progress", class: "back" },
      el("span", { class: "back-arrow", "aria-hidden": "true" }, "←"),
      t("nav.back"),
    ),
    el("h1", { tabindex: -1 }, t("hard.title")),
    status,
  );

  const entry = findPack(registry, "language", course.id);
  Promise.all([
    loadCourse(entry, course.from),
    loadProgress(storage, course.id).catch(() => new Map()),
    loadMnemonics(storage, course.id).catch(() => new Map()),
  ])
    .then(([pack, progress, mnemonics]) => {
      if (!alive) return;
      const locale = pack.locale ?? course.id;
      const round = createHardRound({
        pack,
        progress,
        from: course.from,
        random: Math.random,
        articles: pack.answerCheck?.articles ?? [],
        mnemonics,
      });
      if (round.entries.length === 0) {
        status.textContent = t("hard.empty");
        main.append(el("a", { href: "#/progress", class: "button" }, t("hard.backProgress")));
        return;
      }
      status.remove();
      stop = hardSession(main, ctx, {
        packId: course.id,
        locale,
        from: course.from,
        keyboard: pack.keyboard ?? [],
        rules: compileRules(pack.answerCheck),
        round,
        progress,
        pack,
      });
    })
    .catch((error) => {
      console.warn("hard:", error);
      if (!alive) return;
      status.textContent = t("course.loadFailed");
      main.append(
        el(
          "button",
          { type: "button", class: "button", onclick: () => navigate("#/hard") },
          t("common.retry"),
        ),
      );
    });

  return () => {
    alive = false;
    stop?.();
  };
}

function hardSession(main, ctx, session) {
  const { t, locale: uiLocale, storage } = ctx;
  let round = session.round;
  let lastDay = Promise.resolve(null);
  const celebrate = trackCelebrations(ctx, session.pack, session.from, session.progress);
  const voice = roundVoice(ctx);
  const mascot = coach(ctx);
  let stopItem = null;

  const counter = el("p", { class: "muted flash-counter", "aria-live": "polite" });
  const card = el("section", { class: "card flashcard", "aria-label": t("hard.title") });
  const body = el("div", { class: "stack" });

  function advance() {
    stopItem?.();
    stopItem = null;
    stopSpeaking();
    if (currentStep(round)) show();
    else finish();
  }

  function recordStep(entry, verdict) {
    lastDay = recordExercise(storage, new Date(), verdict, ctx.settings.dailyGoal).catch((error) => {
      console.warn("days:", error);
      return null;
    });
    const res = answerHardStep(round, verdict);
    round = res.round;
    if (res.cracked) {
      const nextState = rateTest(session.progress.get(entry.id), "right", new Date());
      session.progress.set(entry.id, nextState);
      saveProgress(storage, session.packId, entry.id, nextState).catch((error) =>
        console.warn("progress:", error),
      );
      mascot.celebrate();
      playSound(ctx.settings, "done");
    } else {
      if (verdict !== "almost") mascot.feel(verdict);
      playSound(ctx.settings, verdict);
    }
    return res;
  }

  function stepHeader(step) {
    const pips = el(
      "span",
      { class: "hard-pips", "aria-hidden": "true" },
      Array.from({ length: CRACK_STREAK }, (_, i) =>
        el("span", { class: i < step.entry.streak ? "hard-pip hard-pip-done" : "hard-pip" }),
      ),
    );
    return el(
      "p",
      { class: "quick-kind hard-stage" },
      el(
        "span",
        { class: "badge" },
        t("hard.step", {
          step: step.stepNumber,
          total: step.totalSteps,
          stage: t(STAGE_LABEL[step.stage]),
        }),
      ),
      pips,
    );
  }

  function verdictMessage(res, outcome) {
    if (res.cracked) return t("hard.cracked", { term: first(res.entry.card.term) });
    if (outcome.verdict === "right") {
      return outcome.hint === "accents"
        ? t("test.rightAccents", { answer: outcome.expected })
        : voice("right");
    }
    if (outcome.verdict === "almost") {
      return t(outcome.hint === "article" ? "test.almostArticle" : "test.almostTypo", {
        answer: outcome.expected,
      });
    }
    const base = `${voice("wrong")} ${t("test.wrong", { answer: outcome.expected })}`;
    return res.entry.streak === 0 && round.attempts > 0 ? `${base} ${t("hard.streakReset")}` : base;
  }

  function makeListenButton(termText, { autoPlay = false, showInitially = true } = {}) {
    const say = () => speak(ctx.settings, session.locale, termText);
    const button = el(
      "button",
      {
        type: "button",
        class: "button secondary flash-listen",
        hidden: true,
        onclick: say,
      },
      el("span", { "aria-hidden": "true" }, "🔊"),
      el("span", {}, t("learn.listen")),
    );
    let revealed = showInitially;
    const update = () => {
      button.hidden = !(revealed && Boolean(voiceFor(ctx.settings, session.locale)) && Boolean(termText));
    };
    stopItem = watchVoices(update);
    update();
    if (autoPlay && !button.hidden && navigator.userActivation?.hasBeenActive !== false) say();
    return {
      button,
      reveal() {
        revealed = true;
        update();
      },
    };
  }

  function showScaffold(step, header) {
    const { entry } = step;
    const termText = speechText(entry.card.term);
    const { button: listen } = makeListenButton(termText, { autoPlay: true, showInitially: true });
    const mnemonic = entry.mnemonic
      ? el(
          "p",
          { class: "muted hard-mnemonic", lang: session.from },
          t("hard.mnemonic", { text: entry.mnemonic }),
        )
      : null;
    const example = entry.example
      ? el("p", { class: "hard-example", lang: session.locale }, entry.example)
      : null;
    const exampleTr = entry.translation
      ? el("p", { class: "muted", lang: session.from, hidden: Boolean(entry.choice) }, entry.translation)
      : null;

    if (!entry.choice) {
      card.replaceChildren(
        header,
        el("p", { class: "muted test-question" }, t("hard.scaffoldConfirm")),
        el("p", { class: "flash-term", lang: session.locale }, shown(entry.card.term)),
        el("p", { class: "flash-meaning", lang: session.from }, shown(entry.card.tr?.[session.from])),
        listen,
        ...[mnemonic, example, exampleTr].filter(Boolean),
      );
      const go = el(
        "button",
        {
          type: "button",
          class: "button flash-button",
          onclick: () => {
            recordStep(entry, "right");
            advance();
          },
        },
        t("hard.gotIt"),
      );
      body.replaceChildren(el("div", { class: "flash-actions" }, go));
      go.focus();
      return;
    }

    const options = el(
      "div",
      { class: "choice-options", role: "group", "aria-label": t("choice.options") },
      entry.choice.options.map((text) =>
        el(
          "button",
          { type: "button", class: "button secondary choice-option", lang: session.from, onclick: pick },
          el("span", { class: "choice-mark", "aria-hidden": "true" }),
          el("span", {}, text),
        ),
      ),
    );
    const feedback = el("div", { class: "test-feedback", role: "status" });
    const actions = el("div", { class: "flash-actions" });

    function pick(event) {
      const chosen = event.currentTarget;
      const verdict = chosen.lastChild.textContent === entry.choice.answer ? "right" : "wrong";
      const res = recordStep(entry, verdict);
      if (exampleTr) exampleTr.hidden = false;
      for (const button of options.children) {
        const right = button.lastChild.textContent === entry.choice.answer;
        button.disabled = true;
        if (right || button === chosen) {
          button.dataset.verdict = right ? "right" : "wrong";
          button.firstChild.textContent = right ? "✓" : "✗";
        }
      }
      feedback.dataset.verdict = verdict;
      feedback.replaceChildren(
        el("span", { class: "test-mark", "aria-hidden": "true" }, MARK[verdict]),
        el("span", {}, verdictMessage(res, { verdict, expected: entry.choice.answer })),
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

    card.replaceChildren(
      header,
      el("p", { class: "muted test-question" }, t("hard.scaffoldPrompt")),
      el("p", { class: "flash-term", lang: session.locale }, first(entry.card.term)),
      listen,
      ...[mnemonic, example, exampleTr].filter(Boolean),
    );
    body.replaceChildren(options, feedback, actions);
    options.querySelector("button")?.focus();
  }

  function showTypedStep(step, { header, parts, label, check, onJudge }) {
    let answered = false;
    const input = el("input", {
      id: "hard-answer",
      class: "test-input",
      type: "text",
      lang: session.locale,
      autocomplete: "off",
      autocapitalize: "off",
      spellcheck: "false",
      enterkeyhint: "done",
    });
    const keys = el(
      "div",
      { class: "test-keys" },
      session.keyboard.map((letter) =>
        el(
          "button",
          {
            type: "button",
            class: "button secondary test-key",
            lang: session.locale,
            onclick: () => {
              const start = input.selectionStart ?? input.value.length;
              const end = input.selectionEnd ?? start;
              input.setRangeText(letter, start, end, "end");
              input.focus();
            },
          },
          letter,
        ),
      ),
    );
    const feedback = el("div", { class: "test-feedback", role: "status" });
    const actions = el(
      "div",
      { class: "flash-actions" },
      el("button", { type: "submit", class: "button flash-button" }, t("test.check")),
    );

    function submit(event) {
      event.preventDefault();
      if (answered) {
        advance();
        return;
      }
      if (input.value.trim() === "") {
        input.focus();
        return;
      }
      answered = true;
      const outcome = check(input.value);
      const res = recordStep(step.entry, outcome.verdict);
      input.readOnly = true;
      keys.replaceChildren();
      feedback.dataset.verdict = outcome.verdict;
      if (res.cracked) feedback.dataset.cracked = "true";
      feedback.replaceChildren(
        el("span", { class: "test-mark", "aria-hidden": "true" }, res.cracked ? "🎉" : MARK[outcome.verdict]),
        el("span", {}, verdictMessage(res, outcome)),
      );
      onJudge?.(outcome, res);
      react(ctx, card, feedback, outcome.verdict, res.cracked ? "streak" : voice.kind);
      const next = el("button", { type: "submit", class: "button flash-button" }, t("common.next"));
      actions.replaceChildren(next);
      next.focus();
    }

    const form = el(
      "form",
      { class: "stack", onsubmit: submit },
      el("div", { class: "field" }, el("label", { for: "hard-answer" }, label), input, keys),
      feedback,
      actions,
    );
    card.replaceChildren(header, ...parts);
    body.replaceChildren(form);
    input.focus();
  }

  function showCloze(step, header) {
    const { entry } = step;
    const gap = (filled) =>
      filled
        ? el("mark", { class: "cloze-gap" }, filled)
        : el(
            "span",
            { class: "cloze-gap" },
            el("span", { "aria-hidden": "true" }, "_____"),
            el("span", { class: "visually-hidden", lang: uiLocale }, t("cloze.gap")),
          );
    const sentence = el(
      "p",
      { class: "flash-term cloze-sentence", lang: session.locale },
      entry.gap.before,
      gap(null),
      entry.gap.after,
    );
    const help = el(
      "p",
      { class: "muted cloze-help", lang: session.from },
      ...[entry.meaning && t("cloze.meaning", { meaning: entry.meaning }), entry.translation]
        .filter(Boolean)
        .map((line) => el("span", { class: "cloze-line" }, line)),
    );
    showTypedStep(step, {
      header,
      parts: [el("p", { class: "muted test-question" }, t("cloze.question")), sentence, help],
      label: t("cloze.answer"),
      check: (value) => checkAnswer(value, entry.gap.answer, session.rules),
      onJudge() {
        sentence.replaceChildren(entry.gap.before, gap(entry.gap.answer), entry.gap.after);
      },
    });
  }

  function showHinted(step, header) {
    const { entry } = step;
    const { button: listen } = makeListenButton(speechText(entry.card.term), { showInitially: true });
    const mnemonic = entry.mnemonic
      ? el(
          "p",
          { class: "muted hard-mnemonic", lang: session.from },
          t("hard.mnemonic", { text: entry.mnemonic }),
        )
      : null;
    showTypedStep(step, {
      header,
      parts: [
        el("p", { class: "muted test-question" }, t("hard.hintedPrompt")),
        el("p", { class: "flash-term", lang: session.from }, shown(entry.card.tr?.[session.from])),
        entry.hint ? el("p", { class: "hard-hint", lang: session.locale }, entry.hint) : null,
        mnemonic,
        listen,
      ].filter(Boolean),
      label: t("test.answer"),
      check: (value) => checkAnswer(value, entry.card.term, session.rules),
    });
  }

  function showTyped(step, header) {
    const { entry } = step;
    const { button: listen, reveal } = makeListenButton(speechText(entry.card.term), {
      showInitially: false,
    });
    showTypedStep(step, {
      header,
      parts: [
        el("p", { class: "muted test-question" }, t("test.production")),
        el("p", { class: "flash-term", lang: session.from }, shown(entry.card.tr?.[session.from])),
        listen,
      ],
      label: t("test.answer"),
      check: (value) => checkAnswer(value, entry.card.term, session.rules),
      onJudge() {
        reveal();
      },
    });
  }

  function show() {
    const step = currentStep(round);
    if (!step) return finish();
    counter.textContent = t("hard.progress", {
      cracked: round.crackedCount,
      total: round.entries.length,
    });
    const header = stepHeader(step);
    if (step.stage === "scaffold") showScaffold(step, header);
    else if (step.stage === "cloze") showCloze(step, header);
    else if (step.stage === "hinted") showHinted(step, header);
    else showTyped(step, header);
  }

  function finish() {
    ctx.persist?.().catch(() => {});
    counter.textContent = "";
    const summary = el("p", { class: "flash-done" }, t("hard.done", { count: round.crackedCount }));
    card.replaceChildren(summary);
    if (!ctx.settings.calmMode) {
      mascot.celebrate();
      lastDay.then((day) => {
        const line = goalLine(t, day, ctx.settings.dailyGoal);
        if (line) summary.after(line);
      });
      celebrate.end(lastDay).then((box) => box && card.after(box));
      showConfetti(main, ctx.confetti);
    }
    playSound(ctx.settings, "done");
    const back = el(
      "button",
      { type: "button", class: "button flash-button", onclick: () => navigate("#/progress") },
      t("hard.backProgress"),
    );
    body.replaceChildren(el("div", { class: "flash-actions" }, back));
    back.focus();
  }

  main.append(counter, mascot.node, card, body);
  show();
  return () => {
    stopItem?.();
    mascot.calm();
    stopSpeaking();
  };
}
