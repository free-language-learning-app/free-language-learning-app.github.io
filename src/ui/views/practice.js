// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Practice tab, route #/practice (ARCHITECTURE §8, §10): multiple choice and cloze over the cards of the course
// level (practice/multiple-choice.js, practice/cloze.js) and the "verb forms" exercise from the grammar tables of the chosen course
// (§5.2, core/grammar.js). Verb forms: pick a table, then type the form for verb + person; the check is
// core/answer-check.js with the rules of the target language. Grammar tables have no card ids, so a round
// counts towards XP and the daily goal but moves no Leitner box.

import { checkAnswer, compileRules } from "../../core/answer-check.js";
import { activeCategories, courseOverview } from "../../core/courses.js";
import { pickPhrase } from "../../core/design.js";
import { clozeRound, makeGap } from "../../core/exercises/cloze.js";
import { choiceRound } from "../../core/exercises/multiple-choice.js";
import { grammarTables, verbFormCount, verbFormRound } from "../../core/grammar.js";
import { localized } from "../../core/i18n.js";
import {
  loadCourseCategories,
  loadCourseLevel,
  loadProgress,
  recordExercise,
} from "../../core/learner-store.js";
import { availableLevels, levelCards, selectSession } from "../../core/leitner.js";
import { findPack } from "../../core/packs.js";
import { el } from "../dom.js";
import { goalLine } from "../goal.js";
import { loadCourse } from "../packs.js";
import { navigate } from "../router.js";
import { playSound } from "../sound.js";
import { currentCourse } from "./course.js";
import { clozeSession } from "./practice/cloze.js";
import { choiceSession } from "./practice/multiple-choice.js";

const shown = (value) => [value ?? []].flat()[0] ?? "";
const MARK = { right: "✓", almost: "≈", wrong: "✗" };

export function practiceView(main, ctx, emptyState) {
  const { t, registry, storage } = ctx;
  const title = el("h1", { tabindex: -1 }, t("practice.title"));
  const course = currentCourse(ctx);
  if (!course) {
    main.append(title, emptyState);
    return null;
  }
  let alive = true;
  let stop = null;
  const status = el("p", { role: "status", class: "muted" }, t("common.loading"));
  main.append(title, status);

  Promise.all([
    loadCourse(findPack(registry, "language", course.id), course.from),
    loadCourseLevel(storage, course.id).catch(() => null),
    loadProgress(storage, course.id).catch(() => new Map()),
    loadCourseCategories(storage, course.id).catch(() => null),
  ])
    .then(([pack, level, progress, chosen]) => {
      if (!alive) return;
      status.remove();
      const locale = pack.locale ?? course.id;
      const begin = (run) => {
        main.replaceChildren(title);
        stop = run();
      };
      const rules = compileRules(pack.answerCheck);
      const articles = pack.answerCheck?.articles ?? [];
      const keyboard = pack.keyboard ?? [];
      const cardsNow = () => {
        if (!level || !availableLevels(pack, course.from).includes(level)) return [];
        const topics = courseOverview(pack, course.from, ctx.locale).categories.map((c) => c.id);
        return levelCards(pack, course.from, level, activeCategories(chosen, topics));
      };
      // Multiple choice: the cards a test would ask now (due first), distractors from all level cards
      const round = () => {
        const cards = cardsNow();
        return choiceRound(selectSession(cards, progress, new Date()).cards, cards, course.from, Math.random);
      };
      // Cloze: only cards whose example sentence holds the word, due ones first
      const gaps = () => {
        const cards = cardsNow().filter((card) => makeGap(card, articles));
        return clozeRound(selectSession(cards, progress, new Date()).cards, course.from, articles);
      };
      if (round().length > 0)
        main.append(
          entryCard(ctx, "choice", () =>
            begin(() => choiceSession(main, ctx, { questions: round(), locale, from: course.from })),
          ),
        );
      if (gaps().length > 0)
        main.append(
          entryCard(ctx, "cloze", () =>
            begin(() =>
              clozeSession(main, ctx, { questions: gaps(), locale, from: course.from, keyboard, rules }),
            ),
          ),
        );
      const tables = grammarTables(pack, level).filter((table) => verbFormCount(table) > 0);
      if (tables.length === 0) {
        main.append(el("p", { class: "card empty" }, t("practice.noGrammar")));
        return;
      }
      const start = (table) =>
        begin(() =>
          verbFormSession(main, ctx, {
            table,
            from: course.from,
            locale,
            keyboard,
            rules,
          }),
        );
      main.append(tableList(ctx, tables, start));
    })
    .catch((error) => {
      console.warn("practice:", error);
      if (!alive) return;
      status.textContent = t("course.loadFailed");
      main.append(
        el(
          "button",
          { type: "button", class: "button", onclick: () => navigate("#/practice") },
          t("common.retry"),
        ),
      );
    });
  return () => {
    alive = false;
    stop?.();
  };
}

// Entry to a round over the course cards (multiple choice, cloze); kind = the key prefix and heading id
function entryCard(ctx, kind, start) {
  const { t } = ctx;
  return el(
    "section",
    { class: "card", "aria-labelledby": kind },
    el("h2", { id: kind }, t(`${kind}.title`)),
    el("p", { class: "muted" }, t(`${kind}.intro`)),
    el("button", { type: "button", class: "button", onclick: start }, t(`${kind}.start`)),
  );
}

// One button per table: its name, level and number of forms
function tableList(ctx, tables, start) {
  const { t, locale } = ctx;
  return el(
    "section",
    { class: "card", "aria-labelledby": "verb-forms" },
    el("h2", { id: "verb-forms" }, t("verbs.title")),
    el("p", { class: "muted" }, t("verbs.intro")),
    el(
      "ul",
      { class: "list" },
      tables.map((table) =>
        el(
          "li",
          {},
          el(
            "button",
            { type: "button", class: "row row-button", onclick: () => start(table) },
            el("span", { class: "topic-name" }, localized(table.name, locale)),
            el(
              "span",
              { class: "muted count" },
              [table.level, t("verbs.forms", { count: verbFormCount(table) })].filter(Boolean).join(" · "),
            ),
          ),
        ),
      ),
    ),
  );
}

function verbFormSession(main, ctx, session) {
  const { t, storage, locale } = ctx;
  const questions = verbFormRound(session.table, Math.random);
  const tally = { right: 0, almost: 0, wrong: 0 };
  let lastDay = Promise.resolve(null);
  let index = 0;
  let answered = false;

  const counter = el("p", { class: "muted flash-counter", "aria-live": "polite" });
  const verb = el("p", { class: "muted test-question", lang: session.locale });
  const hint = el("span", { class: "muted" });
  const person = el("p", { class: "flash-term", lang: session.locale });
  const input = el("input", {
    id: "verb-answer",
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
    el("div", { class: "field" }, el("label", { for: "verb-answer" }, t("verbs.answer")), input, keys),
    feedback,
    actions,
  );
  const note = session.table.note ? el("p", { class: "muted" }, localized(session.table.note, locale)) : null;
  const card = el(
    "section",
    { class: "card flashcard", "aria-label": localized(session.table.name, locale) },
    verb,
    person,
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
    const meaning = shown(q.tr?.[session.from]);
    hint.textContent = meaning ? ` (${meaning})` : "";
    hint.lang = session.from;
    verb.replaceChildren(q.verb, hint);
    person.textContent = q.person;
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

  const phrase = (kind) =>
    pickPhrase(ctx[kind] ?? [], Math.random) ?? t(kind === "cheers" ? "feedback.cheer" : "feedback.comfort");

  function verdictText({ verdict, hint: why, expected }) {
    if (verdict === "right")
      return why === "accents" ? t("test.rightAccents", { answer: expected }) : phrase("cheers");
    if (verdict === "almost") return t("test.almostTypo", { answer: expected });
    return `${phrase("comfort")} ${t("test.wrong", { answer: expected })}`;
  }

  function judge() {
    const outcome = checkAnswer(input.value, questions[index].forms, session.rules);
    const { verdict } = outcome;
    answered = true;
    tally[verdict]++;
    lastDay = recordExercise(storage, new Date(), verdict, ctx.settings.dailyGoal).catch((error) => {
      console.warn("days:", error);
      return null;
    });
    playSound(ctx.settings, verdict);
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
    const again = el(
      "button",
      { type: "button", class: "button flash-button", onclick: () => navigate("#/practice") },
      t("common.done"),
    );
    form.replaceChildren(el("div", { class: "flash-actions" }, again));
    again.focus();
  }

  main.append(...[note, counter, card, form].filter(Boolean));
  show();
  return null;
}
