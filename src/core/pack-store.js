// Installed packs (ARCHITECTURE §5.7 pack manager, §6 pack updates): what Cache Storage `flla-packs` holds,
// compared with the registry. Pure: the list of cached paths and the app version are passed in.
// Paths are relative to packs/, like the registry urls: "ui/en-1a2b3c4d.json", "designs/es/mascot-1a2b3c4d.svg".
import { isCompatible } from "./packs.js";

// Must match PACK_CACHE in sw.js (a worker script, it cannot import this module)
export const PACK_CACHE = "flla-packs";

const PACK_JSON = /^([a-z]+\/[a-z0-9]+(?:-[a-z0-9]+)*)-[0-9a-f]{8}\.json$/;
const PACK_ASSET = /^([a-z]+\/[a-z0-9]+(?:-[a-z0-9]+)*)\/[a-z0-9-]+-[0-9a-f]{8}\.[a-z0-9]+$/;

// "designs/es-1a2b3c4d.json" and "designs/es/mascot-…svg" → "designs/es": one key per pack, every version.
// Keys are kind folder + id because ids are only unique per kind (§5.6). null for anything else.
export function packKey(path) {
  return PACK_JSON.exec(path)?.[1] ?? PACK_ASSET.exec(path)?.[1] ?? null;
}

const isPackJson = (path) => PACK_JSON.test(path);

// The files of the registry's version of a pack: { url, sha256, bytes }, the pack file first
export const packFiles = (entry) =>
  [entry, ...(entry.assets ?? [])].map(({ url, sha256, bytes }) => ({ url, sha256, bytes }));

export const packBytes = (entry) => packFiles(entry).reduce((sum, f) => sum + (f.bytes ?? 0), 0);

// state per installed pack:
//   current  – the registry's version is stored
//   update   – an older version is stored, the new one fits this app
//   needsApp – an older version is stored, the new one needs a newer app (§6: it stays as it is)
//   gone     – the registry no longer lists the pack; its files are only waiting to be removed
// A pack counts as installed when one of its pack files is stored; assets alone (a cached mascot) do not.
export function inventory(registry, cachedPaths, appVersion) {
  const cached = new Set(cachedPaths);
  const byKey = new Map();
  for (const path of cached) {
    const key = packKey(path);
    if (!key) continue;
    const pack = byKey.get(key) ?? { key, paths: [], installed: false };
    pack.paths.push(path);
    if (isPackJson(path)) pack.installed = true;
    byKey.set(key, pack);
  }
  const entries = new Map((registry?.packs ?? []).map((entry) => [packKey(entry.url), entry]));
  const rows = [];
  for (const pack of byKey.values()) {
    if (!pack.installed) continue;
    const entry = entries.get(pack.key) ?? null;
    const state = !entry
      ? "gone"
      : cached.has(entry.url)
        ? "current"
        : isCompatible(entry, appVersion)
          ? "update"
          : "needsApp";
    rows.push({ key: pack.key, entry, state, paths: pack.paths.sort() });
  }
  return rows.sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));
}

// Stored files nobody needs any more: older versions of a pack whose current version is stored, and
// every file of a pack the registry dropped. An old version whose update is still missing, or needs a
// newer app, stays: it is all the learner has offline. Asset-only leftovers of a current pack go too.
export function stalePaths(registry, cachedPaths, appVersion) {
  const entries = new Map((registry?.packs ?? []).map((entry) => [packKey(entry.url), entry]));
  const cached = new Set(cachedPaths);
  return [...cached]
    .filter((path) => {
      const key = packKey(path);
      if (!key) return false;
      const entry = entries.get(key);
      if (!entry) return true;
      if (!cached.has(entry.url) || !isCompatible(entry, appVersion)) return false;
      return !packFiles(entry).some((f) => f.url === path);
    })
    .sort();
}

// Files to download so every installed pack is current: only updates that fit this app
export function updateFiles(rows, cachedPaths) {
  const cached = new Set(cachedPaths);
  return rows
    .filter((row) => row.state === "update")
    .flatMap((row) => packFiles(row.entry))
    .filter((f) => !cached.has(f.url));
}

// Files to download for "download everything for offline": every pack that fits this app
export function offlineFiles(registry, cachedPaths, appVersion) {
  const cached = new Set(cachedPaths);
  return (registry?.packs ?? [])
    .filter((entry) => isCompatible(entry, appVersion))
    .flatMap(packFiles)
    .filter((f) => !cached.has(f.url));
}
