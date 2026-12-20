// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Backup of the learner data as a JSON file (ARCHITECTURE §7). Export writes the learner stores; import
// checks the whole file first and only then replaces them. `packs` (installed pack versions) and `meta`
// (device state such as the persistence answer) stay out: they describe this device, not the learner.
import { normalizeProgress } from "./leitner.js";
import { normalizeNote } from "./notes.js";
import { normalizeSettings } from "./settings.js";
import { META_KEY } from "./storage/stores.js";

export const BACKUP_FORMAT = "flla-backup";
export const BACKUP_VERSION = 1;
// A few thousand cards are some 100 KB; the limit only keeps a wrong file from filling the memory
export const BACKUP_MAX_BYTES = 5 * 1024 * 1024;
export const BACKUP_STORES = Object.freeze(["settings", "courses", "progress", "days", "rewards", "notes"]);
// Remind every 30 days, once there is something worth keeping
export const REMIND_DAYS = 30;
export const REMIND_MIN_WORDS = 20;

const DAY_MS = 86_400_000;
const MAX_ENTRIES = 100_000;
const MAX_KEY = 200;
const PACK_ID = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const DAY = /^\d{4}-\d{2}-\d{2}$/;
// "<packId>/<cardId>" as progressKey() builds it
const PROGRESS_KEY = /^[a-z0-9]+(-[a-z0-9]+)*\/[^/\s]+$/;
const isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);

// code: tooLarge | notJson | notBackup | newer | invalid – the UI shows a text per code
export class BackupError extends Error {
  constructor(code, detail = "") {
    super(detail ? `backup: ${code} (${detail})` : `backup: ${code}`);
    this.name = "BackupError";
    this.code = code;
  }
}

// Per store: is the key valid, and the value to keep (null = drop the file as invalid)
const RULES = {
  settings: { key: (k) => k === "me", value: (v) => normalizeSettings(v) },
  courses: { key: (k) => PACK_ID.test(k), value: (v) => (isObject(v) ? v : null) },
  progress: { key: (k) => PROGRESS_KEY.test(k), value: (v) => normalizeProgress(v) },
  days: { key: (k) => DAY.test(k), value: (v) => (isObject(v) ? v : null) },
  rewards: { key: () => true, value: (v) => (isObject(v) ? v : null) },
  notes: { key: (k) => PROGRESS_KEY.test(k), value: (v) => normalizeNote(v) },
};

export async function createBackup(storage, { appVersion, now }) {
  const stores = {};
  for (const name of BACKUP_STORES) stores[name] = await storage.getAll(name);
  const meta = (await storage.get("meta", META_KEY)) ?? {};
  await storage.put("meta", META_KEY, { ...meta, lastBackup: now.toISOString() });
  return {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    appVersion,
    exportedAt: now.toISOString(),
    stores,
  };
}

export const backupFileName = (now) => `flla-backup-${now.toISOString().slice(0, 10)}.json`;

// Text of a chosen file → { exportedAt, stores }. Throws BackupError; nothing is written here.
export function parseBackup(text) {
  if (typeof text !== "string") throw new BackupError("notJson");
  // UTF-16 length ≤ UTF-8 bytes, so this never refuses a file within the limit
  if (text.length > BACKUP_MAX_BYTES) throw new BackupError("tooLarge");
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new BackupError("notJson");
  }
  if (!isObject(data) || data.format !== BACKUP_FORMAT) throw new BackupError("notBackup");
  if (!Number.isInteger(data.version) || data.version < 1) throw new BackupError("invalid", "version");
  if (data.version > BACKUP_VERSION) throw new BackupError("newer");
  if (!isObject(data.stores)) throw new BackupError("invalid", "stores");

  const stores = {};
  let total = 0;
  for (const name of BACKUP_STORES) {
    const entries = data.stores[name] ?? [];
    if (!Array.isArray(entries)) throw new BackupError("invalid", name);
    total += entries.length;
    if (total > MAX_ENTRIES) throw new BackupError("tooLarge");
    const seen = new Set();
    stores[name] = entries.map((entry) => {
      const { key, value } = isObject(entry) ? entry : {};
      if (typeof key !== "string" || key.length > MAX_KEY || !RULES[name].key(key) || seen.has(key))
        throw new BackupError("invalid", `${name} key`);
      seen.add(key);
      const clean = RULES[name].value(value);
      if (clean === null) throw new BackupError("invalid", `${name}/${key}`);
      return { key, value: clean };
    });
  }
  const exportedAt = typeof data.exportedAt === "string" ? data.exportedAt : null;
  return { exportedAt, stores };
}

// Replaces the learner stores with the backup from parseBackup(). The `installed` setting stays as it is
// on this device: the backup may come from another one. The pack cache is not touched; missing packs
// load on demand.
export async function restoreBackup(storage, { stores }) {
  const current = await storage.get("settings", "me");
  for (const name of BACKUP_STORES) {
    for (const { key } of await storage.getAll(name)) await storage.delete(name, key);
    for (const { key, value } of stores[name]) {
      const keep =
        name === "settings" && isObject(current) ? { ...value, installed: current.installed } : value;
      await storage.put(name, key, name === "settings" ? normalizeSettings(keep) : keep);
    }
  }
}

// Words count as learned once they left box 0
export const learnedWords = (entries) =>
  entries.filter(({ value }) => normalizeProgress(value)?.box > 0).length;

// A reminder is due when ≥ 20 words are learned and the last backup or reminder is ≥ 30 days ago
export function backupReminderDue({ lastBackup, remindedAt, learned, now }) {
  if (learned < REMIND_MIN_WORDS) return false;
  const times = [lastBackup, remindedAt].map((s) => (typeof s === "string" ? Date.parse(s) : Number.NaN));
  const last = Math.max(...times.filter(Number.isFinite), Number.NEGATIVE_INFINITY);
  return now.getTime() - last >= REMIND_DAYS * DAY_MS;
}

// At start: checks the reminder and, if due, remembers that it was shown, so it comes once per 30 days
export async function checkBackupReminder(storage, now) {
  if (!storage.persistent) return false;
  const meta = (await storage.get("meta", META_KEY)) ?? {};
  const learned = learnedWords(await storage.getAll("progress"));
  if (!backupReminderDue({ lastBackup: meta.lastBackup, remindedAt: meta.backupRemindedAt, learned, now }))
    return false;
  await storage.put("meta", META_KEY, { ...meta, backupRemindedAt: now.toISOString() });
  return true;
}
