// Download the registry and packs (ARCHITECTURE §5.7). Every pack file is checked against the SHA-256
// in the registry before it is parsed; a mismatch throws and the file is never used.
import { toHex } from "../core/packs.js";

const base = () => new URL("packs/", document.baseURI);
const loaded = new Map(); // url → parsed pack; pack URLs are content-hashed, so they never go stale

export class IntegrityError extends Error {}

export async function loadRegistry() {
  // no-cache: the registry is the one pack file without a hash in its name
  const res = await fetch(new URL("index.json", base()), { cache: "no-cache" });
  if (!res.ok) throw new Error(`packs/index.json: HTTP ${res.status}`);
  return res.json();
}

// { url, sha256 } of the registry → the file's bytes, only if they match the hash
async function fetchVerified({ url, sha256 }) {
  const res = await fetch(new URL(url, base()));
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  const buffer = await res.arrayBuffer();
  const hash = toHex(await crypto.subtle.digest("SHA-256", buffer));
  if (hash !== sha256) throw new IntegrityError(`${url}: SHA-256 mismatch`);
  return buffer;
}

// A registry asset ({ url, sha256 }, e.g. the design font) → its verified ArrayBuffer
export const loadAsset = (asset) => fetchVerified(asset);

export async function loadPack(entry) {
  if (loaded.has(entry.url)) return loaded.get(entry.url);
  const buffer = await fetchVerified(entry);
  const pack = JSON.parse(new TextDecoder().decode(buffer));
  loaded.set(entry.url, pack);
  return pack;
}
