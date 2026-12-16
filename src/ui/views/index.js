// The views of the app shell (ARCHITECTURE §10). Each view is (main, ctx) → optional cleanup.
// ctx: { t, locale, registry, appVersion, config, designTexts, mascot (image url), settings, storage, persist(),
//        update(patch), checkForUpdate(),
//        install(), eraseAll() }
// Practice and progress get their real content with the learning methods (phase 2).
import { localized } from "../../core/i18n.js";
import { isCompatible, packsOfKind } from "../../core/packs.js";
import { confirmSheet } from "../confirm.js";
import { el } from "../dom.js";
import { courseList, courseOverviewView, currentCourse } from "./course.js";
import { packsView } from "./packs.js";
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

function practice(main, ctx) {
  main.append(heading(ctx.t("practice.title")), empty(ctx, ctx.t("practice.empty"), "card"));
}

function progress(main, ctx) {
  main.append(heading(ctx.t("progress.title")), empty(ctx, emptyText(ctx), "card"));
}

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
      item("packs", "packs.title"),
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
    ),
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
      config.repository
        ? el("p", {}, el("a", { href: config.repository, rel: "noopener noreferrer" }, t("about.source")))
        : null,
    ),
  );
}

function privacy(main, { t }) {
  main.append(back(t), heading(t("privacy.title")), el("p", { class: "card" }, t("privacy.summary")));
}

export const routes = {
  learn,
  courses,
  test: testView,
  practice,
  progress,
  more,
  settings,
  packs: packsView,
  about,
  privacy,
};
