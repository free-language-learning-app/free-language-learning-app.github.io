// Course list and course overview (ARCHITECTURE §5.7, §10). The data comes from core/courses.js; the
// language pack is downloaded (hash-checked) when its overview opens and kept by the service worker.
import { courseOverview, findCourse, listCourses } from "../../core/courses.js";
import { findPack } from "../../core/packs.js";
import { el } from "../dom.js";
import { loadPack } from "../packs.js";
import { cachePacks } from "../pwa.js";
import { navigate } from "../router.js";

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
        onclick: () => {
          ctx.update({ course: { id: course.id, from: course.from } });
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
  loadPack(entry)
    .then((pack) => {
      cachePacks([`packs/${entry.url}`]).catch(() => {});
      if (!alive) return;
      status.textContent = "";
      done(...overview(ctx, courseOverview(pack, course.from, locale)).filter(Boolean));
    })
    .catch((error) => {
      console.warn("course:", error);
      if (!alive) return;
      status.textContent = t("course.loadFailed");
      body.replaceChildren(
        el(
          "button",
          { type: "button", class: "button", onclick: () => navigate("#/learn") },
          t("common.retry"),
        ),
      );
    });
  return () => {
    alive = false;
  };
}

function overview({ t }, { levels, categories }) {
  const count = (n) => el("span", { class: "muted count" }, t("course.cards", { count: n }));
  const used = Object.entries(levels).filter(([, n]) => n > 0);
  return [
    el(
      "section",
      { class: "card", "aria-labelledby": "course-topics" },
      el("h2", { id: "course-topics" }, t("course.topics")),
      el(
        "ul",
        { class: "list" },
        categories.map((c) =>
          el(
            "li",
            { class: "row topic" },
            c.emoji ? el("span", { class: "topic-emoji", "aria-hidden": "true" }, c.emoji) : null,
            el("span", { class: "topic-name" }, c.name),
            count(c.cards),
          ),
        ),
      ),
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
