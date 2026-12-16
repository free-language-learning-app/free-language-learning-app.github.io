// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Course record and card progress in storage (ARCHITECTURE §7: stores `courses`, `progress` and `days`).
// Uses the storage interface, so tests run on storage/memory.js.
import { addExercise, normalizeDay } from "./gamification.js";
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

// One exercise on the local day of `now` (§7 store `days`). Read-then-write: two ratings in the same
// tick may count as one, which is harmless, the streak only asks whether a day has any exercise.
export async function recordExercise(storage, now) {
  const day = localDay(now);
  await storage.put("days", day, addExercise(await storage.get("days", day)));
}

// Days with at least one exercise, for streakInfo()
export async function loadActiveDays(storage) {
  const out = [];
  for (const { key, value } of await storage.getAll("days")) {
    if (normalizeDay(value).exercises > 0) out.push(key);
  }
  return out;
}
