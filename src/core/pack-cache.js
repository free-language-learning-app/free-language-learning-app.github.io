// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// In-memory pack cache (ARCHITECTURE §5.7). Pure: the loader is passed in.
// - Calls made at the same time share one load, so a view switch never downloads and hashes a pack twice.
// - One version per pack (kind + id): pack URLs are content-hashed, so a new URL means the old one is
//   stale, and keeping it would only hold a large language pack in memory for nothing.
// - A failed load is forgotten, so "retry" really loads again.

export function createPackCache(load) {
  const byPack = new Map(); // "kind:id" → { url, promise }

  return function get(entry) {
    const key = `${entry.kind}:${entry.id}`;
    const hit = byPack.get(key);
    if (hit?.url === entry.url) return hit.promise;
    const promise = Promise.resolve()
      .then(() => load(entry))
      .catch((error) => {
        if (byPack.get(key)?.promise === promise) byPack.delete(key);
        throw error;
      });
    byPack.set(key, { url: entry.url, promise });
    return promise;
  };
}
