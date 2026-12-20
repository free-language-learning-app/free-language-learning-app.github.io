// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Practice tab, route #/practice (ARCHITECTURE §8, §10): multiple choice, cloze and listening over the
// cards of the course level (practice/multiple-choice.js, cloze.js, listening.js) and the "verb forms"
// exercise from the grammar tables of the chosen course (§5.2, core/grammar.js). Verb forms: pick a table, then type the form for verb + person; the check is
// core/answer-check.js with the rules of the target language. Grammar tables have no card ids, so a round
// counts towards XP and the daily goal but moves no Leitner box.

import { compileRules } from "../../core/answer-check.js";
import { activeCategories, courseOverview } from "../../core/courses.js";
import { clozeRound, makeGap } from "../../core/exercises/cloze.js";
import { selectHardWords } from "../../core/exercises/hard-words.js";
import { listeningRound } from "../../core/exercises/listening.js";
import { matchingRound } from "../../core/exercises/matching-pairs.js";
import { choiceRound } from "../../core/exercises/multiple-choice.js";
import { canBuildSentence, sentenceRound } from "../../core/exercises/sentence-builder.js";
import { grammarTables, verbFormCount, verbFormRound } from "../../core/grammar.js";
import { localized } from "../../core/i18n.js";
import { loadCourseCategories, loadCourseLevel, loadProgress } from "../../core/learner-store.js";
import { availableLevels, levelCards, selectSession } from "../../core/leitner.js";
import { findPack } from "../../core/packs.js";
import { el } from "../dom.js";
import { loadCourse } from "../packs.js";
import { navigate } from "../router.js";
import { voiceFor, watchVoices } from "../speech.js";
import { currentCourse } from "./course.js";
import { clozeSession } from "./practice/cloze.js";
import { listeningSession } from "./practice/listening.js";
import { matchingSession } from "./practice/matching-pairs.js";
import { choiceSession } from "./practice/multiple-choice.js";
import { sentenceSession } from "./practice/sentence-builder.js";
import { typedRound } from "./practice/typed-round.js";

const shown = (value) => [value ?? []].flat()[0] ?? "";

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
  let stopWatching = null;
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
        stopWatching?.();
        stopWatching = null;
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
      // Sentence builder: cards with a 3–12 word example and translation, due ones first
      const sentences = () => {
        const cards = cardsNow().filter((card) => canBuildSentence(card, course.from));
        return sentenceRound(selectSession(cards, progress, new Date()).cards, course.from, Math.random);
      };
      // Matching pairs: 5–6 distinct word pairs, due ones first and filled up from the active level pool
      const matching = () => {
        const cards = cardsNow();
        const due = selectSession(cards, progress, new Date()).cards;
        return matchingRound([...due, ...cards], course.from, Math.random);
      };
      if (cardsNow().length > 0) main.append(entryCard(ctx, "quick", () => navigate("#/quick")));
      if (selectHardWords(pack, progress, course.from).length > 0)
        main.append(entryCard(ctx, "hard", () => navigate("#/hard")));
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
      if (sentences().length > 0)
        main.append(
          entryCard(ctx, "sentence", () =>
            begin(() => sentenceSession(main, ctx, { questions: sentences(), locale, from: course.from })),
          ),
        );
      if (matching())
        main.append(
          entryCard(ctx, "match", () =>
            begin(() =>
              matchingSession(main, ctx, {
                board: matching(),
                makeRound: matching,
                locale,
                from: course.from,
                courseId: course.id,
              }),
            ),
          ),
        );
      // Listening: needs a voice for the pack locale, which many browsers announce only after a moment
      const heard = () => {
        const cards = cardsNow();
        return listeningRound(selectSession(cards, progress, new Date()).cards, course.from);
      };
      if (heard().length > 0) {
        const entry = entryCard(ctx, "listen", () =>
          begin(() =>
            listeningSession(main, ctx, { questions: heard(), locale, from: course.from, keyboard, rules }),
          ),
        );
        const update = () => {
          entry.hidden = !voiceFor(ctx.settings, locale);
        };
        update();
        stopWatching = watchVoices(update);
        main.append(entry);
      }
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
    stopWatching?.();
    stop?.();
  };
}

// Entry to a round over the course cards (multiple choice, cloze, listening); kind = the key prefix and heading id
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
  const { t, locale } = ctx;
  const verb = el("p", { class: "muted test-question", lang: session.locale });
  const hint = el("span", { class: "muted" });
  const person = el("p", { class: "flash-term", lang: session.locale });
  // The table's note sits under the counter like the other rounds' prompts, not above the round
  const note = session.table.note
    ? el("p", { class: "muted test-question verb-note" }, localized(session.table.note, locale))
    : null;
  return typedRound(
    main,
    ctx,
    { ...session, questions: verbFormRound(session.table, Math.random) },
    {
      id: "verb-answer",
      label: t("verbs.answer"),
      title: localized(session.table.name, locale),
      parts: [note, verb, person].filter(Boolean),
      show(q) {
        const meaning = shown(q.tr?.[session.from]);
        hint.textContent = meaning ? ` (${meaning})` : "";
        hint.lang = session.from;
        verb.replaceChildren(q.verb, hint);
        person.textContent = q.person;
      },
      accepted: (q) => q.forms,
    },
  );
}
