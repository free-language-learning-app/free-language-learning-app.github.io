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

export async function loadPack(entry) {
  if (loaded.has(entry.url)) return loaded.get(entry.url);
  const res = await fetch(new URL(entry.url, base()));
  if (!res.ok) throw new Error(`${entry.url}: HTTP ${res.status}`);
  const buffer = await res.arrayBuffer();
  const hash = toHex(await crypto.subtle.digest("SHA-256", buffer));
  if (hash !== entry.sha256) throw new IntegrityError(`${entry.url}: SHA-256 mismatch`);
  const pack = JSON.parse(new TextDecoder().decode(buffer));
  loaded.set(entry.url, pack);
  return pack;
}
