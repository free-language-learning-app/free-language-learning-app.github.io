// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Course record and card progress in storage (ARCHITECTURE §7: stores `courses`, `progress` and `days`).
// Uses the storage interface, so tests run on storage/memory.js.
import { addExercise, addPerfectTest, changeResult, normalizeDay, removeExercise } from "./gamification.js";
import { localDay, normalizeProgress, progressKey } from "./leitner.js";

const LEVEL = /^[A-C][12]$/;
const CATEGORY = /^[a-z0-9]+(-[a-z0-9]+)*$/; // defs.schema.yaml slug

// `courses` is keyed by the target language (pack id); the level is the one asked on the first visit
export async function loadCourseLevel(storage, packId) {
  const record = await storage.get("courses", packId);
  return typeof record?.level === "string" && LEVEL.test(record.level) ? record.level : null;
}

export async function saveCourseLevel(storage, packId, level, now) {
  if (!LEVEL.test(level)) throw new RangeError(`level: ${level}`);
  const record = (await storage.get("courses", packId)) ?? {};
  const createdAt = typeof record.createdAt === "string" ? record.createdAt : now.toISOString();
  await storage.put("courses", packId, { ...record, level, createdAt });
}

// Topics the learner picked for this course (§7 `courses.categories`): ids, or null = all topics
export async function loadCourseCategories(storage, packId) {
  const record = await storage.get("courses", packId);
  const ids = record?.categories;
  if (!Array.isArray(ids)) return null;
  const valid = ids.filter((id) => typeof id === "string" && CATEGORY.test(id));
  return valid.length ? valid : null;
}

// ids (non-empty) or null = all topics. createdAt is set here too, so the record is never half-made.
export async function saveCourseCategories(storage, packId, ids, now) {
  if (ids !== null && (!Array.isArray(ids) || !ids.length || !ids.every((id) => CATEGORY.test(id))))
    throw new RangeError(`categories: ${ids}`);
  const { categories: _old, ...record } = (await storage.get("courses", packId)) ?? {};
  const createdAt = typeof record.createdAt === "string" ? record.createdAt : now.toISOString();
  await storage.put(
    "courses",
    packId,
    ids ? { ...record, categories: [...ids], createdAt } : { ...record, createdAt },
  );
}

// Personal best duration in whole seconds for a full matching-pairs board in this course, or null
export async function loadMatchBest(storage, packId) {
  const record = await storage.get("courses", packId);
  const sec = record?.matchBestSec;
  return Number.isInteger(sec) && sec >= 1 ? sec : null;
}

export async function saveMatchBest(storage, packId, seconds, now) {
  if (!Number.isInteger(seconds) || seconds < 1) throw new RangeError(`matchBestSec: ${seconds}`);
  const record = (await storage.get("courses", packId)) ?? {};
  const createdAt = typeof record.createdAt === "string" ? record.createdAt : now.toISOString();
  await storage.put("courses", packId, { ...record, matchBestSec: seconds, createdAt });
}

// All progress of one pack → Map cardId → state. One getAll beats one get per card for a few thousand.
export async function loadProgress(storage, packId) {
  const prefix = progressKey(packId, "");
  const out = new Map();
  for (const { key, value } of await storage.getAll("progress")) {
    if (typeof key !== "string" || !key.startsWith(prefix)) continue;
    const state = normalizeProgress(value);
    if (state) out.set(key.slice(prefix.length), state);
  }
  return out;
}

export const saveProgress = (storage, packId, cardId, state) =>
  storage.put("progress", progressKey(packId, cardId), state);

// Back to the state before a rating; null = the card had none, so its record goes (undo)
export const restoreProgress = (storage, packId, cardId, state) =>
  state
    ? saveProgress(storage, packId, cardId, state)
    : storage.delete("progress", progressKey(packId, cardId));

// Progress of every course → [{ packId, state }], for badges across courses (keys are `packId/cardId`)
export async function loadAllProgress(storage) {
  const out = [];
  for (const { key, value } of await storage.getAll("progress")) {
    const cut = typeof key === "string" ? key.indexOf("/") : -1;
    const state = cut > 0 ? normalizeProgress(value) : null;
    if (state) out.push({ packId: key.slice(0, cut), state });
  }
  return out;
}

// Writes to `days` are read-then-write; ratings come faster than IndexedDB answers, so they run one after
// the other per storage, or XP of a quick second rating would be lost
const dayQueue = new WeakMap();
function updateDay(storage, now, change) {
  const day = localDay(now);
  const run = (dayQueue.get(storage) ?? Promise.resolve())
    .catch(() => {})
    .then(async () => {
      const next = change(await storage.get("days", day));
      await storage.put("days", day, next);
      return next;
    });
  dayQueue.set(storage, run);
  return run;
}

// One exercise with its result on the local day of `now` (§7 store `days`); returns the new day record.
// goal: the learner's settings.dailyGoal, isNew: the card was rated for the first time
export const recordExercise = (storage, now, result = null, goal, isNew = false) =>
  updateDay(storage, now, (raw) => addExercise(raw, result, goal, isNew, now.getHours()));

// Takes back one recordExercise() of the same day; `now` is the time of that exercise
export const undoExercise = (storage, now, result, isNew = false) =>
  updateDay(storage, now, (raw) => removeExercise(raw, result, isNew, now.getHours()));

// A test round without a single miss (isPerfectTest), for the badge of the same name
export const recordPerfectTest = (storage, now) => updateDay(storage, now, addPerfectTest);

// A corrected verdict in the typed test: only the XP change
export const recordResultChange = (storage, now, from, to, goal) =>
  updateDay(storage, now, (raw) => changeResult(raw, from, to, goal));

// Today's record (normalized), for the daily goal on the learn card
export const loadDay = async (storage, now) => normalizeDay(await storage.get("days", localDay(now)));

// All day records (normalized) as Map day → record, for weekRecap()
export async function loadDays(storage) {
  const out = new Map();
  for (const { key, value } of await storage.getAll("days")) out.set(key, normalizeDay(value));
  return out;
}

// Days with at least one exercise, for streakInfo()
export const activeDaysOf = (days) => [...days].filter(([, r]) => r.exercises > 0).map(([day]) => day);

export const loadActiveDays = async (storage) => activeDaysOf(await loadDays(storage));
