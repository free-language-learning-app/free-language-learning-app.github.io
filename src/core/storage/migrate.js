// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Data migrations for the learner stores (ARCHITECTURE §7). meta.db.dbVersion says which shape the stored
// data has; DB_VERSION (stores.js) only covers the object stores themselves. Each step works through the
// storage interface, so the same code runs on IndexedDB and on the memory fallback and is tested in node.
//
// The storage interface has no transaction across stores, and a tab can close mid-way. So a step must be
// idempotent (running it twice gives the same data), and dbVersion is written after every step: an
// interrupted run resumes at the step that did not finish.
import { META_KEY } from "./stores.js";

// Append only, never change a step that has shipped: browsers out there sit at every earlier version.
// version n turns data of version n-1 into version n. Data from before this list has no dbVersion (0).
export const MIGRATIONS = Object.freeze([
  // 1: the baseline. Data written before dbVersion existed already has this shape.
  { version: 1, migrate: async () => {} },
]);

export const CURRENT_DB_VERSION = MIGRATIONS.length;

// Reads dbVersion, runs the missing steps in order and returns { from, to, newer }. newer: the data was
// written by a newer app version; nothing is changed, the caller decides how careful to be.
export async function migrateStorage(storage, migrations = MIGRATIONS) {
  migrations.forEach((step, i) => {
    if (step.version !== i + 1) throw new Error(`migration ${i}: version ${step.version}, expected ${i + 1}`);
  });
  const target = migrations.length;
  const stored = (await storage.get("meta", META_KEY))?.dbVersion;
  // A missing or broken value means data from before dbVersion; all steps are idempotent, so this is safe
  const from = Number.isInteger(stored) && stored >= 0 ? stored : 0;
  if (from > target) return { from, to: from, newer: true };
  for (const step of migrations.slice(from)) {
    await step.migrate(storage);
    // Re-read meta: a step may have changed it, and other fields (lastBackup …) must survive
    const meta = (await storage.get("meta", META_KEY)) ?? {};
    await storage.put("meta", META_KEY, { ...meta, dbVersion: step.version });
  }
  return { from, to: target, newer: false };
}
