// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Cache Storage side of the pack manager (ARCHITECTURE §5.7, §6). The page reads and writes `flla-packs`
// itself, so downloads and removals work even before the service worker controls the page. What to
// download or remove is decided in core/pack-store.js.
import {
  inventory,
  PACK_CACHE,
  stalePaths,
  updateCount,
  updatedEntries,
  updateFiles,
} from "../core/pack-store.js";
import { loadAsset } from "./packs.js";

const base = () => new URL("packs/", document.baseURI);
const TYPES = { json: "application/json", svg: "image/svg+xml", woff2: "font/woff2" };

const open = () => (globalThis.caches ? caches.open(PACK_CACHE) : null);

// Stored pack files as paths relative to packs/ ("ui/en-1a2b3c4d.json"); [] without Cache Storage
export async function cachedPaths() {
  const cache = await open();
  if (!cache) return [];
  const prefix = base().href;
  return (await cache.keys())
    .map((r) => r.url)
    .filter((u) => u.startsWith(prefix))
    .map((u) => u.slice(prefix.length));
}

export async function removePaths(paths) {
  const cache = await open();
  if (cache) await Promise.all(paths.map((path) => cache.delete(new URL(path, base()))));
}

// Downloads one file after another (a phone on mobile data should not open ten at once). Every file is
// checked against its SHA-256 before it is stored; onProgress(done, total) after each one. A file stored
// since the list was made (the course pack the view just loaded at start) is not fetched again.
export async function downloadFiles(files, onProgress = () => {}) {
  const cache = await open();
  if (!cache) throw new Error("Cache Storage unavailable");
  let done = 0;
  for (const file of files) {
    if (await cache.match(new URL(file.url, base()))) {
      onProgress(++done, files.length);
      continue;
    }
    const buffer = await loadAsset(file);
    const type = TYPES[file.url.split(".").pop()] ?? "application/octet-stream";
    await cache.put(new URL(file.url, base()), new Response(buffer, { headers: { "content-type": type } }));
    onProgress(++done, files.length);
  }
}

// The background pack update at start (§6): bring installed packs up to date (only versions this app
// can use), then drop what nobody needs. → { entries, needsApp }: the registry entries of the updated
// packs (for the notes in the toast) and how many need a newer app. Offline it simply fails; the
// installed versions stay and the next start tries again.
export async function updatePacks(registry, appVersion) {
  const paths = await cachedPaths();
  const rows = inventory(registry, paths, appVersion);
  const files = updateFiles(rows, paths);
  await downloadFiles(files);
  await removePaths(stalePaths(registry, await cachedPaths(), appVersion));
  return {
    entries: updatedEntries(rows),
    needsApp: rows.filter((r) => r.state === "needsApp").length,
  };
}

// Installed packs with an update this app can use, without downloading anything (autoUpdatePacks off).
// inUse: keys from core packsInUse(); at start their new versions are on their way already.
export async function pendingUpdates(registry, appVersion, inUse) {
  return updateCount(inventory(registry, await cachedPaths(), appVersion), inUse);
}
