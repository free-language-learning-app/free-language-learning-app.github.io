// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Installed packs (ARCHITECTURE §5.7 pack manager, §6 pack updates): what Cache Storage `flla-packs` holds,
// compared with the registry. Pure: the list of cached paths and the app version are passed in.
// Paths are relative to packs/, like the registry urls: "ui/en-1a2b3c4d.json", "designs/es/mascot-1a2b3c4d.svg".
import { activeDesign } from "./courses.js";
import { localized } from "./i18n.js";
import { findPack, isCompatible } from "./packs.js";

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

// The files of the registry's version of a pack: { url, sha256, bytes }, the pack file first. A split
// language pack (D53) brings every learner language's file: installed means usable offline for any course.
export const packFiles = (entry) =>
  [entry, ...(entry.assets ?? []), ...(entry.translationFiles ?? [])].map(({ url, sha256, bytes }) => ({
    url,
    sha256,
    bytes,
  }));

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

// Keys of the packs the app shows right now (UI language + en fallback, design, course). The app loads
// them from the registry at start, so they are never left behind; removing them would only make the app
// download them again.
export function packsInUse(registry, locale, settings) {
  const entries = [
    findPack(registry, "ui", "en"),
    findPack(registry, "ui", locale),
    findPack(registry, "design", activeDesign(registry, settings)) ?? findPack(registry, "design", "default"),
    settings.course ? findPack(registry, "language", settings.course.id) : null,
  ];
  return new Set(entries.filter(Boolean).map((e) => packKey(e.url)));
}

// How many installed packs wait for an update this app can use: the badge when autoUpdatePacks is off
// (§6). skip: keys not to count, the packs in use at start, whose new version the app is loading anyway.
export const updateCount = (rows, skip = new Set()) =>
  rows.filter((row) => row.state === "update" && !skip.has(row.key)).length;

// Registry entries of the packs an update brings a new version for: those still waiting ("update") and
// those whose new version is stored already while an older pack file is still there. The second case is
// the course pack: the view at start loads the new version itself, before the background update runs.
export function updatedEntries(rows) {
  return rows
    .filter(
      (row) =>
        row.state === "update" ||
        (row.state === "current" && row.paths.some((path) => isPackJson(path) && path !== row.entry.url)),
    )
    .map((row) => row.entry);
}

// The update notes for the toast (§6): { name, version, changes } in the UI language, only for entries
// that bring a registry `changes` text. A silent update (no text) needs no toast.
export const updateNotes = (entries, locale) =>
  entries
    .filter((entry) => entry.changes)
    .map((entry) => ({
      name: localized(entry.name, locale),
      version: entry.version,
      changes: localized(entry.changes, locale),
    }));
