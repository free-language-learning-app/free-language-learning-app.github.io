// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// IndexedDB storage (ARCHITECTURE §7). The IDBFactory is passed in, so core/ stays free of globals;
// the app passes globalThis.indexedDB. Interface: get, put, delete, getAll, clear, close (as memory.js).
import { DB_NAME, DB_VERSION, STORES } from "./stores.js";

const done = (request) =>
  new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

export async function openIdbStorage(factory, { name = DB_NAME } = {}) {
  if (!factory?.open) throw new Error("IndexedDB not available");
  const request = factory.open(name, DB_VERSION);
  request.onupgradeneeded = () => {
    const db = request.result;
    for (const store of STORES) if (!db.objectStoreNames.contains(store)) db.createObjectStore(store);
  };
  // Another tab with an older version open: it must let go, otherwise our open waits forever
  request.onblocked = () => console.warn("storage: database upgrade blocked by another tab");
  const db = await done(request);
  // A newer app version in another tab wants to upgrade: close, so it is not blocked by us
  db.onversionchange = () => db.close();

  const run = (store, mode, fn) => {
    const tx = db.transaction(store, mode);
    const result = done(fn(tx.objectStore(store)));
    // Writes count only once the transaction is committed, not when the request succeeds
    const committed = new Promise((resolve, reject) => {
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error ?? new Error("transaction aborted"));
    });
    return mode === "readonly" ? result : Promise.all([result, committed]).then(([value]) => value);
  };

  return {
    persistent: true,
    get: (store, key) => run(store, "readonly", (s) => s.get(key)),
    put: async (store, key, value) => {
      await run(store, "readwrite", (s) => s.put(value, key));
    },
    delete: async (store, key) => {
      await run(store, "readwrite", (s) => s.delete(key));
    },
    getAll: async (store) => {
      // One transaction for both reads, so keys and values belong together
      const s = db.transaction(store, "readonly").objectStore(store);
      const [keys, values] = await Promise.all([done(s.getAllKeys()), done(s.getAll())]);
      return keys.map((key, i) => ({ key, value: values[i] }));
    },
    clear: async () => {
      const tx = db.transaction(STORES, "readwrite");
      for (const store of STORES) tx.objectStore(store).clear();
      await new Promise((resolve, reject) => {
        tx.oncomplete = resolve;
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error ?? new Error("transaction aborted"));
      });
    },
    close: () => db.close(),
  };
}
