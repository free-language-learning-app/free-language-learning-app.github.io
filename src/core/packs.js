// Registry helpers (ARCHITECTURE §5.6, §5.7): find packs, check compatibility, verify downloads. Pure.

// "1.10.0" vs "1.9.3" → positive, 0 or negative. Pre-release and build parts are ignored.
export function compareVersions(a, b) {
  const pa = String(a).split(/[-+]/)[0].split(".").map(Number);
  const pb = String(b).split(/[-+]/)[0].split(".").map(Number);
  for (let i = 0; i < 3; i++) {
    const diff = (pa[i] || 0) - (pb[i] || 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

// A pack needs the app to be at least its minApp (§5.7: otherwise "update the app")
export const isCompatible = (entry, appVersion) => compareVersions(appVersion, entry.minApp) >= 0;

export const packsOfKind = (registry, kind) => (registry?.packs ?? []).filter((p) => p.kind === kind);

export const findPack = (registry, kind, id) => packsOfKind(registry, kind).find((p) => p.id === id) ?? null;

// ArrayBuffer digest → lowercase hex, to compare with the registry's sha256
export function toHex(buffer) {
  return [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
