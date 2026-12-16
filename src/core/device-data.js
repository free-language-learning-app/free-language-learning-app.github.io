// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Learner data on this device (ARCHITECTURE §7): ask once for persistent storage, and delete everything.
// Browser objects (StorageManager, CacheStorage) are passed in, so this stays testable without a DOM.
import { PACK_CACHE } from "./pack-store.js";
import { META_KEY } from "./storage/stores.js";

// Caches that can hold learner data: the packs a learner loaded show which languages they learn.
// The shell cache only holds app code; deleting it would break offline use until the next app update.
export const LEARNER_CACHES = Object.freeze([PACK_CACHE]);

// Ask the browser not to evict our data (Safari deletes it after 7 days without a visit). Firefox shows
// a prompt, so we ask only once and remember the answer in meta.db. Returns
// "granted" | "denied" | "asked" (asked before, not again) | "unsupported" | "unavailable" (no real storage).
export async function requestPersistence(storage, storageManager, now) {
  if (!storage.persistent) return "unavailable";
  if (typeof storageManager?.persist !== "function") return "unsupported";
  if (await storageManager.persisted?.()) return "granted";
  const meta = (await storage.get("meta", META_KEY)) ?? {};
  if (meta.persistAskedAt) return "asked";
  const granted = await storageManager.persist();
  await storage.put("meta", META_KEY, { ...meta, persistAskedAt: now.toISOString(), persisted: granted });
  return granted ? "granted" : "denied";
}

// "Delete everything" in Settings: all stores, then the caches with learner data. Each part runs even
// if another fails, so as much as possible is gone; the first error is thrown afterwards.
export async function eraseLearnerData(storage, cacheStorage) {
  const results = await Promise.allSettled([
    storage.clear(),
    ...LEARNER_CACHES.map((name) => cacheStorage?.delete(name)),
  ]);
  const failed = results.find((r) => r.status === "rejected");
  if (failed) throw failed.reason;
}
