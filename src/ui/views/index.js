// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// The views of the app shell (ARCHITECTURE §10). Each view is (main, ctx) → optional cleanup.
// ctx: { t, locale, registry, appVersion, config, designTexts, mascot (image url), settings, storage, persist(),
//        update(patch), checkForUpdate(),
//        install(), eraseAll() }
import { donateLinks, repositoryFile, shareUrl } from "../../core/app-config.js";
import {
  BACKUP_MAX_BYTES,
  BackupError,
  backupFileName,
  createBackup,
  parseBackup,
} from "../../core/backup.js";
import { DAILY_GOALS, INTENSITIES, INTENSITY_CARDS, WEEKLY_GOALS } from "../../core/gamification.js";
import { localized } from "../../core/i18n.js";
import { parseLegacyText } from "../../core/legacy-import.js";
import { isCompatible, packsOfKind } from "../../core/packs.js";
import { SPEECH_RATE } from "../../core/speech.js";
import { confirmSheet } from "../confirm.js";
import { el, outLink } from "../dom.js";
import { shareButton } from "../share.js";
import { courseList, courseOverviewView, currentCourse } from "./course.js";
import { hardWordsView } from "./hard-words.js";
import { packsView } from "./packs.js";
import { practiceView } from "./practice.js";
import { progressView } from "./progress.js";
import { quickRoundView } from "./quick-round.js";
import { testView } from "./test.js";

// The heading takes focus after a navigation (router), hence tabindex -1
const heading = (text) => el("h1", { tabindex: -1 }, text);
// The arrow is its own element so CSS can mirror it under dir="rtl"; screen readers skip it.
const back = (t, href = "#/more") =>
  el(
    "a",
    { href, class: "back" },
    el("span", { class: "back-arrow", "aria-hidden": "true" }, "←"),
    t("nav.back"),
  );
const emptyText = (ctx) => ctx.designTexts.empty ?? ctx.t("practice.empty");
// Empty state with the design's mascot; the image is decoration next to the text, hence alt ""
const empty = (ctx, text, extra = "") =>
  el(
    "div",
    { class: `empty-state ${extra}`.trim() },
    el("img", { src: ctx.mascot, alt: "", width: 64, height: 64, class: "mascot" }),
    el("p", { class: "empty" }, text),
  );

// With a chosen course: its overview. Without (first run, or the course is gone): the course list.
function learn(main, ctx) {
  const course = currentCourse(ctx);
  if (course) return courseOverviewView(main, ctx, course, heading);
  const { t } = ctx;
  main.append(
    heading(t("onboarding.welcome")),
    el("p", { class: "lead" }, t("app.tagline")),
    el(
      "section",
      { class: "card", "aria-labelledby": "choose-course" },
      el("h2", { id: "choose-course" }, t("onboarding.chooseCourse")),
      courseList(ctx, empty(ctx, emptyText(ctx))),
    ),
    el("p", { class: "muted" }, t("onboarding.noSignup")),
  );
}

function courses(main, ctx) {
  main.append(
    back(ctx.t, "#/learn"),
    heading(ctx.t("course.title")),
    el("div", { class: "card" }, courseList(ctx, empty(ctx, emptyText(ctx)))),
  );
}

// Without a course: the empty state; with one, the grammar exercises (views/practice.js)
const practice = (main, ctx) => practiceView(main, ctx, empty(ctx, ctx.t("practice.empty"), "card"));

const progress = (main, ctx) =>
  progressView(main, ctx, { heading, empty: (c) => empty(c, emptyText(c), "card") });

function more(main, { t, install }) {
  const item = (route, key) => el("li", {}, el("a", { href: `#/${route}`, class: "row" }, t(key)));
  // Hidden until ui/install.js knows a way (§13); on Firefox desktop it opens the offline hint
  const installRow = el(
    "li",
    { hidden: true, dataset: { install: "row" } },
    el("button", { type: "button", class: "row row-button", onclick: install }, t("install.title")),
  );
  main.append(
    heading(t("nav.more")),
    el(
      "ul",
      { class: "list card" },
      item("settings", "settings.title"),
      el(
        "li",
        {},
        el(
          "a",
          { href: "#/packs", class: "row" },
          t("packs.title"),
          // Pending pack updates (§6), filled in by syncPackBadges() in app.js
          el("span", { class: "badge", hidden: true, dataset: { packUpdates: "text" } }),
        ),
      ),
      installRow,
      item("about", "about.title"),
      item("privacy", "privacy.title"),
    ),
  );
}

function settings(main, ctx) {
  const { t, registry, settings: current } = ctx;
  const themes = [
    ["system", "settings.themeSystem"],
    ["light", "settings.themeLight"],
    ["dark", "settings.themeDark"],
  ];
  const theme = el(
    "fieldset",
    { class: "field" },
    el("legend", {}, t("settings.theme")),
    themes.map(([value, key]) =>
      el(
        "label",
        { class: "choice" },
        el("input", {
          type: "radio",
          name: "theme",
          value,
          checked: current.theme === value,
          onchange: () => ctx.update({ theme: value }),
        }),
        el("span", {}, t(key)),
      ),
    ),
  );
  // Each UI language is listed by its own name ("Deutsch", "English"), so it can be found in any UI
  const select = el(
    "select",
    { id: "ui-language", onchange: (e) => ctx.update({ uiLocale: e.target.value }) },
    packsOfKind(registry, "ui").map((p) =>
      el("option", { value: p.id, lang: p.id, selected: p.id === ctx.locale }, localized(p.name, p.id)),
    ),
  );
  main.append(
    back(t),
    heading(t("settings.title")),
    el(
      "div",
      { class: "card stack" },
      el("div", { class: "field" }, el("label", { for: "ui-language" }, t("settings.uiLanguage")), select),
      theme,
      designField(ctx),
      goalField(ctx),
      weeklyGoalField(ctx),
      intensityField(ctx),
      calmField(ctx),
      soundsField(ctx),
      speechField(ctx),
    ),
    backupSection(ctx),
    eraseSection(ctx),
  );
}

// The empty value follows the course (settings.design null); a saved design that is gone shows as that too
function designField({ t, locale, registry, appVersion, settings: current, update }) {
  const designs = packsOfKind(registry, "design").filter((p) => isCompatible(p, appVersion));
  const chosen = designs.some((p) => p.id === current.design) ? current.design : "";
  const select = el(
    "select",
    { id: "design", onchange: (e) => update({ design: e.target.value || null }) },
    el("option", { value: "", selected: chosen === "" }, t("settings.designCourse")),
    designs.map((p) => el("option", { value: p.id, selected: p.id === chosen }, localized(p.name, locale))),
  );
  return el("div", { class: "field" }, el("label", { for: "design" }, t("settings.design")), select);
}

// XP per day; the learn card and the end of a session measure against it (§9)
function goalField({ t, settings: current, update }) {
  const select = el(
    "select",
    { id: "daily-goal", onchange: (e) => update({ dailyGoal: Number(e.target.value) }) },
    DAILY_GOALS.map((xp) =>
      el(
        "option",
        { value: String(xp), selected: xp === current.dailyGoal },
        t("settings.dailyGoalOption", { name: t(`settings.goal${xp}`), xp }),
      ),
    ),
  );
  return el("div", { class: "field" }, el("label", { for: "daily-goal" }, t("settings.dailyGoal")), select);
}

const INTENSITY_KEYS = {
  light: "settings.intensityLight",
  normal: "settings.intensityNormal",
  ambitious: "settings.intensityAmbitious",
};

// Optional weekly study-days goal alongside the daily streak (§9, D96)
function weeklyGoalField({ t, settings: current, update }) {
  const select = el(
    "select",
    {
      id: "weekly-goal",
      "aria-describedby": "weekly-goal-hint",
      onchange: (e) => update({ weeklyGoal: e.target.value ? Number(e.target.value) : null }),
    },
    el("option", { value: "", selected: current.weeklyGoal === null }, t("settings.weeklyGoalOff")),
    WEEKLY_GOALS.map((count) =>
      el(
        "option",
        { value: String(count), selected: count === current.weeklyGoal },
        t("settings.weeklyGoalOption", { count }),
      ),
    ),
  );
  return el(
    "div",
    { class: "field" },
    el("label", { for: "weekly-goal" }, t("settings.weeklyGoal")),
    select,
    el("p", { class: "muted", id: "weekly-goal-hint" }, t("settings.weeklyGoalHint")),
  );
}

// Daily pace: cards per flashcard/test round (D96); also reachable as a quick switch on the learn card
function intensityField({ t, settings: current, update }) {
  const select = el(
    "select",
    { id: "daily-intensity", onchange: (e) => update({ intensity: e.target.value }) },
    INTENSITIES.map((level) =>
      el(
        "option",
        { value: level, selected: level === current.intensity },
        t("settings.intensityOption", { name: t(INTENSITY_KEYS[level]), count: INTENSITY_CARDS[level] }),
      ),
    ),
  );
  return el(
    "div",
    { class: "field" },
    el("label", { for: "daily-intensity" }, t("settings.intensity")),
    select,
  );
}

// Calm mode (§9, D65): hides streak, XP, badges, recap and confetti; the hint says the data stays
function calmField({ t, settings: current, update }) {
  return el(
    "div",
    { class: "field" },
    el(
      "label",
      { class: "choice" },
      el("input", {
        type: "checkbox",
        id: "calm-mode",
        checked: current.calmMode,
        "aria-describedby": "calm-mode-hint",
        onchange: (e) => update({ calmMode: e.target.checked }),
      }),
      el("span", {}, t("settings.calmMode")),
    ),
    el("p", { class: "muted", id: "calm-mode-hint" }, t("settings.calmModeHint")),
  );
}

// Sounds (§9): opt-in, off by default; core/sounds.js keeps them silent in calm mode
function soundsField({ t, settings: current, update }) {
  return el(
    "div",
    { class: "field" },
    el(
      "label",
      { class: "choice" },
      el("input", {
        type: "checkbox",
        id: "sounds",
        checked: current.sounds,
        "aria-describedby": "sounds-hint",
        onchange: (e) => update({ sounds: e.target.checked }),
      }),
      el("span", {}, t("settings.sounds")),
    ),
    el("p", { class: "muted", id: "sounds-hint" }, t("settings.soundsHint")),
  );
}

// Speech output (§8): speed for the card voice; online voices are opt-in, the hint says why (§16).
// The slider saves on release (change): saving re-renders the view, which would end a drag.
function speechField({ t, locale, settings: current, update }) {
  const percent = (rate) => new Intl.NumberFormat(locale, { style: "percent" }).format(rate);
  const value = el("output", { for: "speech-rate" }, percent(current.speechRate));
  const slider = el("input", {
    type: "range",
    id: "speech-rate",
    min: String(SPEECH_RATE.min),
    max: String(SPEECH_RATE.max),
    step: String(SPEECH_RATE.step),
    value: String(current.speechRate),
    "aria-describedby": "speech-hint",
    oninput: (e) => (value.textContent = percent(Number(e.target.value))),
    // The slider's float steps (0.7000000000000001) are rounded to one decimal before saving
    onchange: (e) => update({ speechRate: Math.round(Number(e.target.value) * 10) / 10 }),
  });
  return [
    el(
      "div",
      { class: "field" },
      el("label", { for: "speech-rate" }, t("settings.speechRate"), " ", value),
      slider,
      el("p", { class: "muted", id: "speech-hint" }, t("settings.speechHint")),
    ),
    el(
      "div",
      { class: "field" },
      el(
        "label",
        { class: "choice" },
        el("input", {
          type: "checkbox",
          id: "online-voices",
          checked: current.onlineVoices,
          "aria-describedby": "online-voices-hint",
          onchange: (e) => update({ onlineVoices: e.target.checked }),
        }),
        el("span", {}, t("settings.onlineVoices")),
      ),
      el("p", { class: "muted", id: "online-voices-hint" }, t("settings.onlineVoicesHint")),
    ),
  ];
}

// Export downloads a JSON file; import checks the whole file, asks, then app.js restores and reloads
const IMPORT_ERRORS = {
  tooLarge: "settings.importTooLarge",
  notJson: "settings.importNotBackup",
  notBackup: "settings.importNotBackup",
  newer: "settings.importNewer",
  invalid: "settings.importInvalid",
};

function backupSection({ t, storage, appVersion, restoreBackup, importLegacy }) {
  const status = el("p", { role: "status", class: "muted" });
  const exportButton = el(
    "button",
    {
      type: "button",
      class: "button",
      onclick: async () => {
        status.textContent = "";
        const now = new Date();
        const backup = await createBackup(storage, { appVersion, now });
        const url = URL.createObjectURL(new Blob([JSON.stringify(backup)], { type: "application/json" }));
        el("a", { href: url, download: backupFileName(now) }).click();
        // Revoked later: some browsers start the download only after the click handler returns
        setTimeout(() => URL.revokeObjectURL(url), 10_000);
        status.textContent = t("settings.exportDone");
      },
    },
    t("settings.exportData"),
  );
  const file = el("input", {
    type: "file",
    id: "backup-file",
    accept: "application/json,.json",
    class: "visually-hidden",
    // The visible button opens it; the input itself stays out of the tab order
    tabindex: "-1",
    "aria-hidden": "true",
    onchange: async () => {
      const chosen = file.files?.[0];
      file.value = "";
      if (!chosen) return;
      status.textContent = "";
      let backup;
      let legacy;
      try {
        if (chosen.size > BACKUP_MAX_BYTES) throw new BackupError("tooLarge");
        const text = await chosen.text();
        // A progress file of ¡Vamos!/Cheerio! (D56) is merged, our own backup replaces (D49)
        legacy = parseLegacyText(text);
        if (!legacy) backup = parseBackup(text);
      } catch (error) {
        status.textContent = t(IMPORT_ERRORS[error?.code] ?? "settings.importInvalid");
        return;
      }
      if (legacy) return takeOver(legacy);
      const sure = await confirmSheet({
        t,
        title: t("settings.importData"),
        text: t("settings.importConfirm"),
        action: t("settings.importAction"),
      });
      if (!sure) return importButton.focus();
      try {
        await restoreBackup(backup);
      } catch {
        status.textContent = t("settings.importFailed");
      }
    },
  });
  async function takeOver(legacy) {
    const course = importLegacy.courseName(legacy.packId);
    if (!course) {
      status.textContent = t("settings.legacyNoCourse");
      return;
    }
    const sure = await confirmSheet({
      t,
      title: t("settings.importData"),
      text: t("settings.legacyConfirm", { course }),
      action: t("settings.legacyAction"),
    });
    importButton.focus();
    if (!sure) return;
    try {
      const { matched, total } = await importLegacy.run(legacy);
      status.textContent = t("settings.legacyDone", { matched, total, course });
    } catch {
      status.textContent = t("settings.importFailed");
    }
  }
  const importButton = el(
    "button",
    { type: "button", class: "button secondary", onclick: () => file.click() },
    t("settings.importData"),
  );
  return el(
    "section",
    { class: "card stack", "aria-labelledby": "backup-title" },
    el("h2", { id: "backup-title" }, t("settings.backupTitle")),
    el("p", {}, t("settings.backupHint")),
    el("div", { class: "backup-actions" }, exportButton, importButton, file),
    status,
    el("p", { class: "muted" }, t("settings.backupLegacy")),
  );
}

// Asks first; on success the app reloads (app.js), so only a failure is shown here
function eraseSection({ t, eraseAll }) {
  const status = el("p", { role: "status", class: "muted" });
  const button = el(
    "button",
    {
      type: "button",
      class: "button secondary",
      onclick: async () => {
        const sure = await confirmSheet({
          t,
          title: t("settings.resetData"),
          text: t("settings.resetConfirm"),
          action: t("settings.resetAction"),
        });
        if (!sure) return button.focus();
        button.disabled = true;
        status.textContent = "";
        try {
          await eraseAll();
        } catch {
          status.textContent = t("settings.resetFailed");
          button.disabled = false;
        }
      },
    },
    t("settings.resetData"),
  );
  return el(
    "div",
    { class: "card stack" },
    el("p", {}, t("settings.resetHint")),
    el("div", {}, button, status),
  );
}

function about(main, { t, appVersion, config, checkForUpdate }) {
  // The result is announced politely; "ready" also shows the update toast (app.js)
  const status = el("p", { role: "status", class: "muted" });
  const check = el(
    "button",
    {
      type: "button",
      class: "button",
      onclick: async () => {
        check.disabled = true;
        status.textContent = t("about.checking");
        const result = await checkForUpdate();
        status.textContent =
          result === "ready"
            ? t("status.updateReady")
            : result === "none"
              ? t("about.upToDate")
              : t("about.updateFailed");
        check.disabled = false;
      },
    },
    t("about.checkUpdates"),
  );
  main.append(
    back(t),
    heading(t("about.title")),
    el(
      "div",
      { class: "card stack" },
      el("p", { class: "lead" }, t("app.tagline")),
      el("p", {}, t("about.version", { version: appVersion })),
      el("div", {}, check, status),
      el("p", {}, t("about.license")),
      config.repository ? el("p", {}, outLink(config.repository, t("about.source"))) : null,
      el("p", {}, el("a", { href: "#/privacy" }, t("privacy.title"))),
    ),
    shareSection(t, config),
    donateSection(t, config),
  );
}

// Reach R3: passing the app on is the only advertising it has; without a shareable link it is left out
function shareSection(t, config) {
  const button = shareButton(t, shareUrl(config, location.href));
  if (!button) return null;
  return el(
    "section",
    { class: "card stack", "aria-labelledby": "share" },
    el("h2", { id: "share" }, t("share.title")),
    el("p", {}, t("share.intro")),
    button,
  );
}

// §14: a plain link per entry in app.config.json (no SDK, no pixel); without one the section is left out
function donateSection(t, config) {
  const links = donateLinks(config);
  if (links.length === 0) return null;
  return el(
    "section",
    { class: "card stack", "aria-labelledby": "donate" },
    el("h2", { id: "donate" }, t("donate.title")),
    el("p", {}, t("donate.text")),
    links.map(({ id, url }) =>
      el("p", {}, outLink(url, id === "paypal" ? t("donate.paypal") : t("donate.link", { name: id }))),
    ),
    el("p", { class: "muted" }, t("donate.note")),
  );
}

// What is stored, where, what leaves the device and how to delete it (§12); the long form is PRIVACY.md
function privacy(main, { t, config }) {
  const section = (id, title, ...body) =>
    el("section", { class: "card stack", "aria-labelledby": id }, el("h2", { id }, t(title)), ...body);
  const list = (...keys) =>
    el(
      "ul",
      {},
      keys.map((key) => el("li", {}, t(key))),
    );
  const full = repositoryFile(config, "PRIVACY.md");
  main.append(
    back(t),
    heading(t("privacy.title")),
    el("p", { class: "lead" }, t("privacy.summary")),
    section(
      "privacy-stored",
      "privacy.storedTitle",
      el("p", {}, t("privacy.storedIntro")),
      list("privacy.storedSettings", "privacy.storedProgress", "privacy.storedPacks", "privacy.storedBackup"),
    ),
    section(
      "privacy-sent",
      "privacy.sentTitle",
      list("privacy.sentNothing", "privacy.sentUpdates", "privacy.sentLinks"),
    ),
    section(
      "privacy-delete",
      "privacy.deleteTitle",
      el("p", {}, t("privacy.deleteApp"), " ", el("a", { href: "#/settings" }, t("settings.title"))),
      el("p", {}, t("privacy.deleteBrowser")),
    ),
    full ? el("p", {}, outLink(full, t("privacy.full"))) : null,
  );
}

export const routes = {
  learn,
  courses,
  hard: hardWordsView,
  quick: quickRoundView,
  test: testView,
  practice,
  progress,
  more,
  settings,
  packs: packsView,
  about,
  privacy,
};
