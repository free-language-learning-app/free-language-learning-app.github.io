// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// In-memory storage with the same interface as idb.js (ARCHITECTURE §7). Used by tests and as the
// fallback when IndexedDB cannot be opened (some private modes): the app still works, it just forgets.
import { STORES } from "./stores.js";

export function createMemoryStorage(stores = STORES) {
  const data = new Map(stores.map((name) => [name, new Map()]));
  const storeOf = (name) => {
    const store = data.get(name);
    if (!store) throw new Error(`unknown store: ${name}`);
    return store;
  };
  // structuredClone: callers must not change stored data through a reference, as with IndexedDB
  return {
    persistent: false,
    async get(store, key) {
      const value = storeOf(store).get(key);
      return value === undefined ? undefined : structuredClone(value);
    },
    async put(store, key, value) {
      storeOf(store).set(key, structuredClone(value));
    },
    async delete(store, key) {
      storeOf(store).delete(key);
    },
    async getAll(store) {
      return [...storeOf(store).entries()].map(([key, value]) => ({ key, value: structuredClone(value) }));
    },
    async clear() {
      for (const store of data.values()) store.clear();
    },
    close() {},
  };
}
