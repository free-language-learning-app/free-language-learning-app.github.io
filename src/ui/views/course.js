// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Course list and course overview (ARCHITECTURE §5.7, §10). The data comes from core/courses.js; the
// language pack is downloaded (hash-checked) when its overview opens and kept by the service worker.
import { shareUrl } from "../../core/app-config.js";
import { badgeStats } from "../../core/badges.js";
import { selectComeback } from "../../core/comeback.js";
import { activeCategories, courseOverview, findCourse, listCourses } from "../../core/courses.js";
import {
  INTENSITIES,
  INTENSITY_CARDS,
  sessionSizeFor,
  streakInfo,
  weeklyGoalInfo,
  weekRecap,
} from "../../core/gamification.js";
import { greetingKind, situationalLine } from "../../core/humor.js";
import {
  activeDaysOf,
  loadAllProgress,
  loadCourseCategories,
  loadCourseLevel,
  loadDays,
  loadProgress,
  saveCourseCategories,
  saveCourseLevel,
  saveProgress,
} from "../../core/learner-store.js";
import { learningPath, pathPreview } from "../../core/learning-path.js";
import { availableLevels, levelCards, localDay, selectSession } from "../../core/leitner.js";
import { loadMnemonics } from "../../core/notes.js";
import { courseFiles, findPack } from "../../core/packs.js";
import { rankInfo, rankName } from "../../core/ranks.js";
import { stickerAlbum } from "../../core/stickers.js";
import { badgesBox } from "../badges.js";
import { el } from "../dom.js";
import { donateHint } from "../donate.js";
import { goalLine, weeklyGoalLine } from "../goal.js";
import { loadCourse } from "../packs.js";
import { cachePacks } from "../pwa.js";
import { recapBox } from "../recap.js";
import { navigate } from "../router.js";
import { stickersBox } from "../stickers.js";
import { flashcardSession } from "./flashcards.js";

// "en" → "English" in the UI language; an engine without the name shows the code
function languageName(code, locale) {
  try {
    return new Intl.DisplayNames([locale], { type: "language" }).of(code) ?? code;
  } catch {
    return code;
  }
}

const coursesOf = ({ registry, locale, appVersion }) => listCourses(registry, locale, appVersion);

// The chosen course, if it is still in the registry and usable with this app version
export function currentCourse(ctx) {
  const course = findCourse(coursesOf(ctx), ctx.settings.course);
  return course?.compatible ? course : null;
}

// One button per course; "in English" only when the course is not taught in the UI language
function courseButton(ctx, course) {
  const { t, locale, settings } = ctx;
  const chosen = settings.course?.id === course.id && settings.course?.from === course.from;
  const details = [
    course.from !== locale ? t("course.in", { language: languageName(course.from, locale) }) : null,
    course.coverage < 100 ? t("course.coverage", { percent: course.coverage }) : null,
    course.compatible ? null : t("course.needsUpdate"),
  ].filter(Boolean);
  return el(
    "li",
    {},
    el(
      "button",
      {
        type: "button",
        class: "row row-button course-row",
        disabled: !course.compatible,
        "aria-current": chosen ? "true" : null,
        // Waits for a design change (the course's own design), so the course opens once, in its design
        onclick: async () => {
          await ctx.update({ course: { id: course.id, from: course.from } });
          navigate("#/learn");
        },
      },
      el("span", { class: "course-name" }, course.name),
      details.length ? el("span", { class: "muted course-details" }, details.join(" · ")) : null,
    ),
  );
}

// The list on its own (first run inside #/learn, later #/courses); empty → the design's empty state
export function courseList(ctx, emptyState) {
  const courses = coursesOf(ctx);
  return courses.length
    ? el(
        "ul",
        { class: "list" },
        courses.map((c) => courseButton(ctx, c)),
      )
    : emptyState;
}

// Course overview: topics and cards per level. Returns the cleanup for the router.
export function courseOverviewView(main, ctx, course, heading) {
  const { t, locale, registry } = ctx;
  let alive = true;
  const status = el("p", { role: "status", class: "muted" }, t("common.loading"));
  // aria-busy until the pack is in: screen readers wait for the topics instead of reading half a page
  const body = el("div", { "aria-busy": "true" });
  const done = (...children) => {
    body.replaceChildren(...children);
    body.removeAttribute("aria-busy");
  };
  main.append(
    ...[
      heading(course.name),
      course.from !== locale
        ? el("p", { class: "muted" }, t("course.in", { language: languageName(course.from, locale) }))
        : null,
      el("p", {}, el("a", { href: "#/courses" }, t("course.change"))),
      status,
      body,
    ].filter(Boolean),
  );
  const entry = findPack(registry, "language", course.id);
  let stopSession = null;
  // The learn card on top of the overview: first the level question, then due/new counts and "Start"
  // focusId: the topic checkbox that was just toggled keeps the focus across the redraw
  async function draw(pack, focusId = null) {
    const { storage } = ctx;
    const [level, chosen, progress, mnemonics, days, allProgress] = await Promise.all([
      loadCourseLevel(storage, course.id).catch(() => null),
      loadCourseCategories(storage, course.id).catch(() => null),
      loadProgress(storage, course.id).catch(() => new Map()),
      loadMnemonics(storage, course.id).catch(() => new Map()),
      loadDays(storage).catch(() => new Map()),
      loadAllProgress(storage).catch(() => []),
    ]);
    // One read of `days` serves streak, badges, today's goal and the weekly recap
    const todayKey = localDay(new Date());
    const activeDays = activeDaysOf(days);
    const today = days.get(todayKey) ?? null;
    const streak = streakInfo(activeDays, todayKey);
    const badges = badgeStats(allProgress, activeDays, todayKey, days);
    const recap = weekRecap(days, todayKey);
    const weeklyGoal = weeklyGoalInfo(days, todayKey, ctx.settings.weeklyGoal);
    const greeting = greetingKind(new Date().getHours(), activeDays, todayKey);
    if (!alive) return;
    status.textContent = "";
    const levels = availableLevels(pack, course.from);
    const info = courseOverview(pack, course.from, locale);
    // Over all topics, not only the ticked ones: a sticker once earned stays in the album
    const album = stickerAlbum(pack, course.from, progress, ctx.stickers);
    const topicNames = new Map(info.categories.map((c) => [c.id, c.name]));
    const categories = activeCategories(
      chosen,
      info.categories.map((c) => c.id),
    );
    const chooseTopics = (ids) =>
      saveCourseCategories(storage, course.id, ids, new Date())
        .catch((error) => console.warn("courses:", error))
        .then(() => alive && draw(pack, document.activeElement?.id));
    const chooseLevel = (picked) =>
      saveCourseLevel(storage, course.id, picked, new Date())
        .catch((error) => console.warn("courses:", error))
        .then(() => alive && draw(pack));
    const chooseIntensity = (picked) =>
      ctx
        .update({ intensity: picked })
        .catch((error) => console.warn("settings:", error))
        .then(() => alive && draw(pack, document.activeElement?.id));
    const top =
      level && levels.includes(level)
        ? learnCard(
            ctx,
            {
              pack,
              course,
              level,
              categories,
              progress,
              mnemonics,
              levels,
              streak,
              activeDays,
              today,
              todayKey,
              badges,
              recap,
              weeklyGoal,
              album,
              topicNames,
              greeting,
            },
            {
              start: (session) => {
                stopSession = flashcardSession(main, ctx, session, () => navigate("#/learn"));
              },
              changeLevel: () => done(levelCard(ctx, levels, level, chooseLevel)),
              chooseIntensity,
            },
          )
        : levelCard(ctx, levels, null, chooseLevel);
    // The path needs a level: before the level question it would suggest topics of the wrong level
    const path =
      level && levels.includes(level)
        ? pathCard(ctx, learningPath(pack, course.from, level, progress), info, categories, chooseTopics)
        : null;
    done(top, ...[path, ...overview(ctx, info, categories, chooseTopics)].filter(Boolean));
    if (focusId) document.getElementById(focusId)?.focus();
    else if (!level) top.querySelector("h2")?.focus();
  }
  loadCourse(entry, course.from)
    .then((pack) => {
      cachePacks(courseFiles(entry, course.from).map((f) => `packs/${f.url}`)).catch(() => {});
      if (alive) return draw(pack);
    })
    .catch((error) => {
      console.warn("course:", error);
      if (!alive) return;
      status.textContent = t("course.loadFailed");
      body.replaceChildren(
        el(
          "button",
          {
            type: "button",
            class: "button",
            onclick: () => navigate("#/learn"),
          },
          t("common.retry"),
        ),
      );
    });
  return () => {
    alive = false;
    stopSession?.();
  };
}

// Days in a row and held freezes; nothing before the first learned day, and no warning when today is
// still open (§9: motivate, never guilt-trip)
// The course rank (D68): name and the words to the next one; nothing met yet = no line
function rankLine({ t, designTexts }, progress) {
  const { rank, toNext } = rankInfo(progress);
  if (!rank) return null;
  const name = rankName(t, designTexts, rank);
  const parts = [t("progress.rank", { name })];
  if (toNext) parts.push(t("progress.rankNext", { count: toNext, next: rankName(t, designTexts, rank + 1) }));
  return el("p", { class: "streak" }, parts.join(" · "));
}

// Late at night, early in the morning or back after a long break (D84): a line of the design in the UI
// language (texts.<locale>.night …), else the UI pack's greet.<kind>
function greetingLine({ t, designTexts }, kind) {
  if (!kind) return null;
  const line = situationalLine({ [kind]: designTexts[kind] }, kind, Math.random) ?? t(`greet.${kind}`);
  return el("p", { class: "muted greeting" }, line);
}

function streakLine(t, streak) {
  if (!streak?.days) return null;
  const parts = [t("progress.streak", { count: streak.days })];
  if (streak.freezes) parts.push(t("progress.freezes", { count: streak.freezes }));
  return el("p", { class: "streak" }, parts.join(" · "));
}

// "What's your level?": one button per level with cards, the design's funny name next to it
function levelCard(ctx, levels, current, onPick) {
  const { t, designTexts } = ctx;
  return el(
    "section",
    { class: "card", "aria-labelledby": "choose-level" },
    el("h2", { id: "choose-level", tabindex: -1 }, t("onboarding.chooseLevel")),
    el("p", { class: "muted" }, t("onboarding.levelHint")),
    el(
      "ul",
      { class: "list" },
      levels.map((level) =>
        el(
          "li",
          {},
          el(
            "button",
            {
              type: "button",
              class: "row row-button course-row",
              "aria-current": level === current ? "true" : null,
              onclick: () => onPick(level),
            },
            el("span", { class: "course-name" }, `${level} · ${t(`level.${level.toLowerCase()}`)}`),
            designTexts.levels?.[level]
              ? el("span", { class: "muted course-details" }, designTexts.levels[level])
              : null,
          ),
        ),
      ),
    ),
  );
}

// Gentle comeback banner (D93): replaces the intimidating due count after ≥ 5 inactive days and
// spreads the remaining backlog over the following days when the learner starts.
function comebackBox(t, comeback, onStart) {
  const button = el(
    "button",
    {
      type: "button",
      class: "button comeback-button",
      onclick: async () => {
        button.disabled = true;
        try {
          await onStart();
        } catch (error) {
          console.warn("comeback:", error);
          button.disabled = false;
        }
      },
    },
    t("learn.comebackStart", { count: comeback.cards.length }),
  );
  return el(
    "div",
    { class: "comeback-box" },
    el("p", { class: "comeback-title" }, t("learn.comebackTitle")),
    el("p", { class: "comeback-body" }, t("learn.comebackBody", { count: comeback.cards.length })),
    comeback.remaining > 0
      ? el("p", { class: "muted comeback-spread" }, t("learn.comebackSpread", { count: comeback.spreadDays }))
      : null,
    button,
  );
}

const INTENSITY_KEYS = {
  light: "settings.intensityLight",
  normal: "settings.intensityNormal",
  ambitious: "settings.intensityAmbitious",
};

// Quick daily-intensity switch on the learn card (D96): 5 / 15 / 30 cards per round
function intensitySwitch({ t, settings }, onPick) {
  return el(
    "div",
    { class: "intensity-switch", role: "group", "aria-label": t("learn.intensity") },
    INTENSITIES.map((level) => {
      const name = t(INTENSITY_KEYS[level]);
      const count = INTENSITY_CARDS[level];
      const active = settings.intensity === level;
      return el(
        "button",
        {
          type: "button",
          id: `intensity-${level}`,
          class: "intensity-button",
          "aria-pressed": active ? "true" : "false",
          "aria-label": t("learn.intensityAria", { name, count }),
          onclick: () => !active && onPick(level),
        },
        t("learn.intensityLabel", { name, count }),
      );
    }),
  );
}

// Due and new cards of the chosen level, "Start" (when there is something to learn) and "Change level"
function learnCard(
  ctx,
  {
    pack,
    course,
    level,
    categories,
    progress,
    mnemonics,
    streak,
    activeDays,
    today,
    todayKey,
    badges,
    recap,
    weeklyGoal,
    album,
    topicNames,
    greeting,
  },
  { start, changeLevel, chooseIntensity },
) {
  const { t } = ctx;
  // Closing the donation hint hands focus to the card heading, not to the page top
  const title = el("h2", { id: "learn-now", tabindex: "-1" }, t("learn.title"));
  const now = new Date();
  const cards = levelCards(pack, course.from, level, categories);
  const session = selectSession(cards, progress, now, sessionSizeFor(ctx.settings.intensity));
  const comeback = selectComeback(cards, progress, activeDays, now);
  const empty = session.due + session.fresh === 0;
  // Avoid repeating "Welcome back!" when the comeback box already greets the returning learner
  const shownGreeting = comeback && greeting === "back" ? null : greeting;
  return el(
    "section",
    { class: "card", "aria-labelledby": "learn-now" },
    title,
    el(
      "p",
      { class: "muted" },
      `${level} · ${t(`level.${level.toLowerCase()}`)} · `,
      el("button", { type: "button", class: "link-button", onclick: changeLevel }, t("learn.changeLevel")),
    ),
    // Calm mode (D65) keeps the learn card to level and cards; progress per topic stays in the overview
    ...(ctx.settings.calmMode
      ? []
      : [
          greetingLine(ctx, shownGreeting),
          rankLine(ctx, progress),
          streakLine(t, streak),
          goalLine(t, today, ctx.settings.dailyGoal),
          weeklyGoalLine(t, weeklyGoal),
          badgesBox(t, badges),
          stickersBox(t, album, topicNames),
          recapBox(t, ctx.locale, recap, shareUrl(ctx.config, location.href)),
          donateHint(ctx, streak, todayKey, title),
        ]),
    empty
      ? el("p", {}, t("learn.allDone"))
      : comeback
        ? comebackBox(t, comeback, async () => {
            await Promise.all(
              comeback.updates.map(({ id, state }) => {
                progress.set(id, state);
                return saveProgress(ctx.storage, course.id, id, state);
              }),
            );
            start({
              packId: course.id,
              locale: pack.locale ?? course.id,
              from: course.from,
              cards: comeback.cards,
              progress,
              mnemonics,
              pack,
            });
          })
        : el(
            "p",
            {},
            [t("learn.due", { count: session.due }), t("learn.new", { count: session.fresh })].join(" · "),
          ),
    empty ? null : intensitySwitch(ctx, chooseIntensity),
    empty
      ? null
      : el(
          "div",
          { class: "quick-cta" },
          el(
            "a",
            { href: "#/quick", class: comeback ? "button secondary quick-button" : "button quick-button" },
            t("quick.start"),
          ),
        ),
    empty
      ? null
      : el(
          "div",
          { class: "flash-actions" },
          el(
            "button",
            {
              type: "button",
              class: "button secondary flash-button",
              onclick: () =>
                start({
                  packId: course.id,
                  locale: pack.locale ?? course.id,
                  from: course.from,
                  cards: session.cards,
                  progress,
                  mnemonics,
                  pack,
                }),
            },
            t("learn.flashcards"),
          ),
          el("a", { href: "#/test", class: "button secondary flash-button" }, t("test.start")),
        ),
  );
}

// Learning path (D88): where to start or go on, and the steps after it. The button narrows the topic
// choice to the suggested step, so the learn card above starts a session of just that topic; the
// choice stays a plain topic choice the learner can widen in the list below.
function pathCard({ t }, path, { categories: topics }, picked, onPick) {
  if (!path.steps.length) return null;
  const byId = new Map(topics.map((c) => [c.id, c]));
  const name = (id) => byId.get(id)?.name ?? id;
  const steps = pathPreview(path);
  const next = path.steps.find((s) => s.id === path.next);
  const only = picked?.length === 1 ? picked[0] : null;
  const status = (step) =>
    step.state === "started"
      ? t("path.stepStarted", { known: step.known, total: step.total })
      : t("course.cards", { count: step.total });
  let action = null;
  if (next && only === next.id) action = el("p", {}, t("path.current", { topic: name(next.id) }));
  else if (next)
    action = el(
      "div",
      { class: "flash-actions" },
      el(
        "button",
        {
          type: "button",
          class: "button",
          id: "path-go",
          onclick: () => {
            onPick([next.id]);
            // The session starts in the learn card above: bring the learner there
            document.getElementById("learn-now")?.scrollIntoView({ block: "start" });
          },
        },
        t(next.state === "started" ? "path.goOn" : "path.start", { topic: name(next.id) }),
      ),
    );
  return el(
    "section",
    { class: "card path", "aria-labelledby": "learn-path" },
    el("h2", { id: "learn-path" }, t("path.title")),
    el("p", { class: "muted" }, t("path.done", { count: path.done, total: path.steps.length })),
    next ? el("p", { class: "muted" }, t("path.hint")) : null,
    next
      ? el(
          "ol",
          { class: "list path-steps" },
          steps.map((step, i) =>
            el(
              "li",
              { class: `row topic path-step${i === 0 ? " path-next" : ""}` },
              el(
                "span",
                { class: "topic-choice" },
                byId.get(step.id)?.emoji
                  ? el("span", { class: "topic-emoji", "aria-hidden": "true" }, byId.get(step.id).emoji)
                  : null,
                el("span", { class: "topic-name" }, name(step.id)),
              ),
              el("span", { class: "muted count" }, status(step)),
            ),
          ),
        )
      : el("p", {}, t("path.finished")),
    action,
  );
}

// Topics as checkboxes (null = all ticked) and cards per level. The last ticked topic can't be
// unticked: an empty choice would mean an empty session. All ticked is saved as null (all topics).
function overview({ t }, { levels, categories }, picked, onPick) {
  const count = (n) => el("span", { class: "muted count" }, t("course.cards", { count: n }));
  const used = Object.entries(levels).filter(([, n]) => n > 0);
  const ticked = new Set(picked ?? categories.map((c) => c.id));
  const toggle = (id, on) => {
    const ids = categories.map((c) => c.id).filter((c) => (c === id ? on : ticked.has(c)));
    onPick(ids.length === categories.length ? null : ids);
  };
  return [
    el(
      "section",
      { class: "card", "aria-labelledby": "course-topics" },
      el("h2", { id: "course-topics" }, t("course.topics")),
      categories.length > 1 ? el("p", { class: "muted" }, t("course.topicsHint")) : null,
      el(
        "ul",
        { class: "list" },
        categories.map((c) =>
          el(
            "li",
            { class: "row topic" },
            el(
              "label",
              { class: "choice topic-choice" },
              el("input", {
                type: "checkbox",
                id: `topic-${c.id}`,
                checked: ticked.has(c.id),
                disabled: categories.length < 2 || (ticked.size === 1 && ticked.has(c.id)),
                onchange: (e) => toggle(c.id, e.target.checked),
              }),
              c.emoji ? el("span", { class: "topic-emoji", "aria-hidden": "true" }, c.emoji) : null,
              el("span", { class: "topic-name" }, c.name),
            ),
            count(c.cards),
          ),
        ),
      ),
      picked
        ? el(
            "button",
            { type: "button", class: "link-button", onclick: () => onPick(null) },
            t("course.allTopics"),
          )
        : null,
    ),
    used.length
      ? el(
          "section",
          { class: "card", "aria-labelledby": "course-levels" },
          el("h2", { id: "course-levels" }, t("course.levels")),
          el(
            "ul",
            { class: "list" },
            used.map(([level, n]) =>
              el(
                "li",
                { class: "row topic" },
                el("span", { class: "topic-name" }, `${level} · ${t(`level.${level.toLowerCase()}`)}`),
                count(n),
              ),
            ),
          ),
        )
      : null,
  ];
}
