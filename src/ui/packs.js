// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Download the registry and packs (ARCHITECTURE §5.7). Every pack file is checked against the SHA-256
// in the registry before it is parsed; a mismatch throws and the file is never used.
import { createPackCache } from "../core/pack-cache.js";
import { toHex, translationFile, withTranslations } from "../core/packs.js";

const base = () => new URL("packs/", document.baseURI);

export class IntegrityError extends Error {}

export async function loadRegistry() {
  // no-cache: the registry is the one pack file without a hash in its name
  const res = await fetch(new URL("index.json", base()), { cache: "no-cache" });
  if (!res.ok) throw new Error(`packs/index.json: HTTP ${res.status}`);
  return res.json();
}

// { url, sha256 } of the registry → the file's bytes, only if they match the hash. Callers asking for the
// same file at the same time share one download: at start the view loads the course pack while the
// background pack update (ui/pack-store.js) may fetch the same new version. Nothing is kept afterwards.
const inFlight = new Map(); // url → Promise<ArrayBuffer>

function fetchVerified(file) {
  const hit = inFlight.get(file.url);
  if (hit) return hit;
  const promise = download(file).finally(() => inFlight.delete(file.url));
  inFlight.set(file.url, promise);
  return promise;
}

async function download({ url, sha256 }) {
  const res = await fetch(new URL(url, base()));
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  const buffer = await res.arrayBuffer();
  const hash = toHex(await crypto.subtle.digest("SHA-256", buffer));
  if (hash !== sha256) throw new IntegrityError(`${url}: SHA-256 mismatch`);
  return buffer;
}

// A registry asset ({ url, sha256 }, e.g. the design font) → its verified ArrayBuffer
export const loadAsset = (asset) => fetchVerified(asset);

// A registry entry → the parsed pack; kept in memory, shared between views (core/pack-cache.js)
export const loadPack = createPackCache(async (entry) =>
  JSON.parse(new TextDecoder().decode(await fetchVerified(entry))),
);

// A translation file of a split language pack (D53); one learner language per pack is kept in memory
const loadPart = createPackCache(async (file) =>
  JSON.parse(new TextDecoder().decode(await fetchVerified(file))),
);
const merged = new WeakMap(); // base pack → { part, pack }

// A course (language pack entry + learner language) → the parsed pack with that language's translations.
// A pack that is not split is just loadPack; a split one loads the base and the one file the course needs.
export async function loadCourse(entry, from) {
  const file = translationFile(entry, from);
  if (!file) return loadPack(entry);
  const [base, part] = await Promise.all([
    loadPack(entry),
    loadPart({ kind: "translation", id: entry.id, url: file.url, sha256: file.sha256 }),
  ]);
  const hit = merged.get(base);
  if (hit?.part === part) return hit.pack;
  const pack = withTranslations(base, part);
  merged.set(base, { part, pack });
  return pack;
}
