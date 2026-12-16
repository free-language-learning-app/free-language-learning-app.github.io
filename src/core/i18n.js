// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// UI language: pick the locale (ARCHITECTURE §11) and translate keys with plurals and placeholders (§5.5).
// Pure: no DOM, no navigator; the caller passes the preferred locales in.

// preferred (navigator.languages) + available UI pack ids → for each preferred locale in order: the
// exact id, else its base language ("pt-BR" → "pt"), so "de-AT, en" gives "de". Nothing → "en".
export function pickLocale(preferred = [], available = []) {
  const lower = new Map(available.map((id) => [id.toLowerCase(), id]));
  for (const want of preferred) {
    const tag = String(want).toLowerCase();
    const match = lower.get(tag) ?? lower.get(tag.split("-")[0]);
    if (match) return match;
  }
  return "en";
}

// {name} placeholders; numbers are formatted for the locale. Unknown placeholders stay visible, so a
// missing parameter shows up in testing instead of vanishing.
function fill(text, params, locale) {
  return text.replace(/\{(\w+)\}/g, (match, name) => {
    if (!Object.hasOwn(params, name)) return match;
    const value = params[name];
    return typeof value === "number" ? new Intl.NumberFormat(locale).format(value) : String(value);
  });
}

// strings of the active UI pack + strings of en (fallback) → t(key, params). A plural value is an
// object { one, other, … } chosen by params.count. Missing everywhere → the key itself.
export function createTranslator({ locale = "en", strings = {}, fallback = {} }) {
  const plural = new Intl.PluralRules(locale);
  return function t(key, params = {}) {
    let value = Object.hasOwn(strings, key) ? strings[key] : fallback[key];
    if (value === undefined) return key;
    if (typeof value === "object" && value !== null) {
      const form = typeof params.count === "number" ? plural.select(params.count) : "other";
      value = value[form] ?? value.other ?? "";
    }
    return fill(String(value), params, locale);
  };
}

// localizedText { en: "…", de: "…" } → the text in locale, else en, else the first one
export function localized(text, locale) {
  if (!text || typeof text !== "object") return "";
  return text[locale] ?? text.en ?? Object.values(text)[0] ?? "";
}
