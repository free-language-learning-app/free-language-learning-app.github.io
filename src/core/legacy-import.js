// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Import of the progress files of the earlier one-language apps (D35, D56): ¡Vamos! (Spanish) and
// Cheerio! (English) export { format, version: 1, niveau, woerter: [{ <target>, thema, box, … }] }.
// Their cards became the language packs es/en (scripts/build/import-legacy.mjs), so a word is found
// again by category + term, split into answers by the same rules the build used. Pure, except
// mergeLegacyProgress, which writes through the storage interface.
import { BACKUP_MAX_BYTES, BackupError } from "./backup.js";
import { addDays, INTERVALS, localDay, MAX_BOX, normalizeProgress, progressKey } from "./leitner.js";

// format → language pack and the field that holds the target-language term
export const LEGACY_FORMATS = Object.freeze({
  "vamos-fortschritt": { packId: "es", field: "spanisch" },
  "cheerio-fortschritt": { packId: "en", field: "englisch" },
});

// German theme names of the old apps → category id. scripts/lib/legacy.mjs has the full rows
// (emoji, names); a test keeps both in step.
export const LEGACY_THEME_IDS = Object.freeze({
  Restaurant: "restaurant",
  Schule: "school",
  Arbeit: "work",
  Freizeit: "free-time",
  "Auf dem Klo": "toilet",
  Einkaufen: "shopping",
  Begrüßungen: "greetings",
  Verabschiedungen: "goodbyes",
  Reisen: "travel",
  Familie: "family",
  Wetter: "weather",
  Gesundheit: "health",
  Wohnen: "home",
  Gefühle: "feelings",
  Tiere: "animals",
  Kleidung: "clothes",
  Sport: "sport",
  Natur: "nature",
  Verkehr: "traffic",
  Körper: "body",
  Kochen: "cooking",
  Stadt: "city",
  Zeit: "time",
  Technik: "technology",
  Farben: "colours",
  Kultur: "culture",
  Berufe: "jobs",
  Feste: "celebrations",
});

const LEVEL = /^[A-C][12]$/;
const MAX_WORDS = 20_000;
const isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
const count = (v) => (Number.isInteger(v) && v >= 0 && v < 1e6 ? v : 0);
const asList = (value) => (Array.isArray(value) ? value : [value]);
const RESULTS = { richtig: "right", fast: "almost", falsch: "wrong" };

// Comma lists in the old data that are one answer, not alternatives.
const NO_SPLIT = new Set(["die kleine, unbemerkte Ausgabe", "fine, thanks", "gut, danke"]);
// A part after a comma that starts like this continues the phrase (relative or other clause).
const CLAUSE = /^(?:(?:der|die|das|dem|den)\s+[a-zäöüß„"]|ohne\b|in dem\b|wenn\b|dass\b|weil\b|um\b|[„"])/;

// Splits at `sep` outside "(…)".
function splitOutside(text, sep) {
  const parts = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === "(") depth++;
    else if (c === ")") depth = Math.max(0, depth - 1);
    else if (depth === 0 && text.startsWith(sep, i)) {
      parts.push(text.slice(start, i));
      start = i + sep.length;
      i += sep.length - 1;
    }
  }
  parts.push(text.slice(start));
  return parts.map((p) => p.trim()).filter(Boolean);
}

function splitCommas(text) {
  if (NO_SPLIT.has(text)) return [text];
  const hintMatch = text.match(/\s*(\([^()]*\))$/);
  const body = hintMatch ? text.slice(0, hintMatch.index) : text;
  // whole sentences ("Sehr erfreut, Sie kennenzulernen.", "¿qué pasa, tío?") stay one answer
  if (/[.?!]$/.test(body)) return [text];
  const parts = splitOutside(body, ",");
  if (parts.length < 2 || parts.slice(1).some((p) => CLAUSE.test(p))) return [text];
  // a trailing hint belongs to every alternative, unless an earlier one has its own hint
  const hint = hintMatch?.[1];
  if (!hint) return parts;
  if (parts.slice(0, -1).some((p) => p.includes("("))) {
    parts[parts.length - 1] += ` ${hint}`;
    return parts;
  }
  return parts.map((p) => `${p} ${hint}`);
}

// "der Lehrer / die Lehrerin", "pauken, büffeln" → list of complete answers (D17); one answer stays a string.
export function splitAnswers(text) {
  const out = [];
  for (const part of splitOutside(text.trim(), " / ")) {
    for (const answer of splitCommas(part))
      for (const form of splitOutside(expandSlashArticles(answer), " / "))
        if (!out.includes(form)) out.push(form);
  }
  return out.length === 1 ? out[0] : out;
}

// "der/die Fremde" → "der Fremde / die Fremde" (word lists write both genders with a bare slash).
export function expandSlashArticles(text) {
  const m = text.match(/^((?:der|die|das)(?:\/(?:der|die|das))+) (.+)$/);
  return m
    ? m[1]
        .split("/")
        .map((article) => `${article} ${m[2]}`)
        .join(" / ")
    : text;
}

// Parsed JSON → { packId, level, words } or null when it is no export of the old apps.
// Throws BackupError("newer" | "invalid") for an export with an unknown version or a broken word list.
export function parseLegacyExport(data) {
  if (!isObject(data) || !Object.hasOwn(LEGACY_FORMATS, data.format)) return null;
  const app = LEGACY_FORMATS[data.format];
  if (!Number.isInteger(data.version) || data.version < 1) throw new BackupError("invalid", "version");
  if (data.version > 1) throw new BackupError("newer");
  if (!Array.isArray(data.woerter)) throw new BackupError("invalid", "woerter");
  if (data.woerter.length > MAX_WORDS) throw new BackupError("tooLarge");
  const words = [];
  for (const word of data.woerter) {
    const term = word?.[app.field];
    if (typeof term !== "string" || !term || term.length > 200 || typeof word.thema !== "string") continue;
    words.push({
      theme: word.thema,
      term,
      box: Number.isInteger(word.box) ? Math.min(Math.max(word.box, 0), MAX_BOX) : 0,
      seen: count(word.gezeigt),
      right: count(word.richtig),
      wrong: count(word.falsch),
      lastResult: RESULTS[word.letztesErgebnis] ?? null,
      practiced: typeof word.geuebt === "string" ? word.geuebt : null,
    });
  }
  const level = typeof data.niveau === "string" && LEVEL.test(data.niveau) ? data.niveau : null;
  return { packId: app.packId, level, words };
}

// Text of a chosen file → parseLegacyExport, or null when it is no JSON of the old apps
export function parseLegacyText(text) {
  if (typeof text !== "string" || text.length > BACKUP_MAX_BYTES) return null;
  try {
    return parseLegacyExport(JSON.parse(text));
  } catch (error) {
    if (error instanceof BackupError) throw error;
    return null;
  }
}

// Due day as the old app had it: last practice + the box interval; never practiced or unknown → today
function dueDay(practiced, box, now) {
  const at = practiced ? new Date(practiced) : null;
  if (!at || Number.isNaN(at.getTime())) return localDay(now);
  return addDays(localDay(at), INTERVALS[box]);
}

// Parsed export + compiled language pack → { progress: Map cardId → state, matched, total }.
// Two old words on one card (the build merged them) keep the higher box.
export function matchLegacyWords({ words }, pack, now) {
  const index = new Map();
  for (const category of pack?.categories ?? []) {
    for (const card of category.cards ?? []) {
      for (const form of asList(card.term)) {
        const key = `${category.id}|${String(form).toLowerCase()}`;
        if (!index.has(key)) index.set(key, card.id);
      }
    }
  }
  const progress = new Map();
  let matched = 0;
  for (const word of words) {
    const categoryId = Object.hasOwn(LEGACY_THEME_IDS, word.theme) ? LEGACY_THEME_IDS[word.theme] : null;
    const cardId = categoryId
      ? asList(splitAnswers(word.term))
          .map((form) => index.get(`${categoryId}|${form.toLowerCase()}`))
          .find(Boolean)
      : undefined;
    if (!cardId) continue;
    matched++;
    const { box, seen, right, wrong, lastResult, practiced } = word;
    const state = normalizeProgress({
      box,
      due: dueDay(practiced, box, now),
      seen,
      right,
      wrong,
      lastResult,
    });
    const before = progress.get(cardId);
    if (!before || before.box < state.box) progress.set(cardId, state);
  }
  return { progress, matched, total: words.length };
}

// Adds the matched progress to the course; a card already further along here keeps its state.
// The course gets the old app's level if it has none yet. Returns the number of cards written.
export async function mergeLegacyProgress(storage, { packId, level, progress }, now) {
  let written = 0;
  for (const [cardId, state] of progress) {
    const key = progressKey(packId, cardId);
    const current = normalizeProgress(await storage.get("progress", key));
    if (current && current.box >= state.box) continue;
    await storage.put("progress", key, state);
    written++;
  }
  const course = (await storage.get("courses", packId)) ?? {};
  if (level && !(typeof course.level === "string" && LEVEL.test(course.level))) {
    const createdAt = typeof course.createdAt === "string" ? course.createdAt : now.toISOString();
    await storage.put("courses", packId, { ...course, level, createdAt });
  }
  return written;
}
