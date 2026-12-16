// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Courses (ARCHITECTURE §5.7, §10): a course is a language pack learned from one learner language
// ("Spanish from German"). The list comes from the registry; the overview from the compiled pack. Pure.
import { localized } from "./i18n.js";
import { isCompatible, packsOfKind } from "./packs.js";

// Learner languages of a registry entry with at least one translated card, best coverage first
export function learnerLanguages(entry) {
  return Object.entries(entry?.coverage ?? {})
    .filter(([, percent]) => percent > 0)
    .sort(([a, pa], [b, pb]) => pb - pa || a.localeCompare(b))
    .map(([lang]) => lang);
}

// registry + UI locale → [{ id, from, name, coverage, compatible }], one per pack and learner language.
// Courses taught in the UI language come first, then the others; within each group by name in the UI
// language. A pack never teaches its own language (de from de).
export function listCourses(registry, locale, appVersion) {
  const courses = [];
  for (const entry of packsOfKind(registry, "language")) {
    for (const from of learnerLanguages(entry)) {
      if (from === entry.id) continue;
      courses.push({
        id: entry.id,
        from,
        name: localized(entry.name, locale),
        coverage: entry.coverage[from],
        compatible: isCompatible(entry, appVersion),
      });
    }
  }
  const own = (c) => (c.from === locale ? 0 : 1);
  return courses.sort(
    (a, b) => own(a) - own(b) || a.name.localeCompare(b.name, locale) || a.from.localeCompare(b.from),
  );
}

// The saved course ({ id, from }) → its entry in listCourses, or null if the pack or language is gone
export function findCourse(courses, course) {
  if (!course) return null;
  return courses.find((c) => c.id === course.id && c.from === course.from) ?? null;
}

// The saved course → id of the design its language pack names (registry entry `design`), or null
// (no course, pack gone, no design named): the caller falls back to the default design.
export function courseDesign(registry, course) {
  if (!course) return null;
  const entry = packsOfKind(registry, "language").find((e) => e.id === course.id);
  return typeof entry?.design === "string" ? entry.design : null;
}

// Settings → id of the design to show: the learner's own choice (settings.design) while the registry still
// has it, else the course's design, else "default". The caller still falls back if loading fails.
export function activeDesign(registry, { design = null, course = null } = {}) {
  if (typeof design === "string" && packsOfKind(registry, "design").some((e) => e.id === design))
    return design;
  return courseDesign(registry, course) ?? "default";
}

const hasTranslation = (card, from) => {
  const tr = card?.tr?.[from];
  return Array.isArray(tr) ? tr.length > 0 : typeof tr === "string" && tr !== "";
};

// Compiled language pack + learner language → { levels, categories: [{ id, name, emoji, cards, levels }] }.
// Only cards translated into `from` count (coverage < 100 %); categories without such cards are left
// out. levels counts cards per CEFR level in the pack's order.
export function courseOverview(pack, from, locale) {
  const order = pack?.levels ?? [];
  const total = Object.fromEntries(order.map((l) => [l, 0]));
  const categories = [];
  for (const category of pack?.categories ?? []) {
    const cards = (category.cards ?? []).filter((card) => hasTranslation(card, from));
    if (!cards.length) continue;
    const levels = {};
    for (const card of cards) {
      levels[card.level] = (levels[card.level] ?? 0) + 1;
      if (Object.hasOwn(total, card.level)) total[card.level]++;
    }
    categories.push({
      id: category.id,
      name: localized(category.name, locale),
      emoji: category.emoji ?? "",
      cards: cards.length,
      levels,
    });
  }
  return { levels: total, categories };
}

// Saved topic choice + ids of the course's topics (courseOverview) → the ids to learn, or null = all.
// Topics a pack update removed are dropped; if none is left, or all are picked, the course learns all,
// so a stale choice never leaves the learner with an empty session.
export function activeCategories(chosen, available) {
  if (!Array.isArray(chosen)) return null;
  const known = new Set(chosen);
  const ids = available.filter((id) => known.has(id));
  return ids.length && ids.length < available.length ? ids : null;
}
