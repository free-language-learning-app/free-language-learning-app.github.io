// The IndexedDB database `flla` and its object stores (ARCHITECTURE §7). Keys are out-of-line strings.
// DB_VERSION only changes when stores are added or removed; data migrations use meta.dbVersion.
export const DB_NAME = "flla";
export const DB_VERSION = 1;
export const STORES = Object.freeze(["settings", "courses", "progress", "days", "rewards", "packs", "meta"]);
// The one record in `meta`: device state (dbVersion, lastBackup, persistence answer …), not learner data
export const META_KEY = "db";
