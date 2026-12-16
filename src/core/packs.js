// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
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

// Language packs above the file budget come split by learner language (§5.6, D53): the pack file is the
// base without translations, entry.translationFiles has one file per learner language. → that file or null
export const translationFile = (entry, lang) => entry?.translationFiles?.find((f) => f.lang === lang) ?? null;

// The files a course needs: the pack file and, for a split pack, its learner language's file
export const courseFiles = (entry, lang) => [entry, translationFile(entry, lang)].filter(Boolean);

// base pack + translation file ({ id, lang, cards: { <cardId>: { tr?, example? } } }) → the pack as if it
// had never been split, for that one learner language. The base stays untouched (it is shared in memory).
export function withTranslations(base, part) {
  if (part.id !== base.id) throw new Error(`translation file of ${part.id} does not belong to ${base.id}`);
  const { lang, cards } = part;
  return {
    ...base,
    categories: (base.categories ?? []).map((category) => ({
      ...category,
      cards: (category.cards ?? []).map((card) => {
        const own = Object.hasOwn(cards, card.id) ? cards[card.id] : null;
        if (!own) return card;
        const out = { ...card };
        if (own.tr !== undefined) out.tr = { ...card.tr, [lang]: own.tr };
        if (own.example !== undefined && card.example)
          out.example = {
            ...card.example,
            tr: { ...card.example.tr, [lang]: own.example },
          };
        return out;
      }),
    })),
  };
}
