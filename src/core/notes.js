// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Personal card notes (ARCHITECTURE §7 store `notes`, D95): keyed by `<packId>/<cardId>`, independent
// of Leitner `progress` so undoing a rating or writing a mnemonic before the first review never loses it.
import { progressKey } from "./leitner.js";

export const MNEMONIC_MAX_LENGTH = 280;

// Strip ASCII control characters (except spaces/tabs) and normalize whitespace to a single clean line.
export function normalizeMnemonic(value) {
  if (typeof value !== "string") return "";
  let cleaned = "";
  for (const ch of value) {
    const code = ch.charCodeAt(0);
    if (code === 0x09 || code === 0x0a || code === 0x0d) cleaned += " ";
    else if (code >= 0x20 && code !== 0x7f) cleaned += ch;
  }
  return cleaned.trim().slice(0, MNEMONIC_MAX_LENGTH).trim();
}

// Stored note record → `{ mnemonic }` or null when invalid/empty.
export function normalizeNote(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const mnemonic = normalizeMnemonic(raw.mnemonic);
  return mnemonic ? { mnemonic } : null;
}

// All personal mnemonics of one pack → Map cardId → mnemonic string.
export async function loadMnemonics(storage, packId) {
  const prefix = progressKey(packId, "");
  const out = new Map();
  for (const { key, value } of await storage.getAll("notes")) {
    if (typeof key !== "string" || !key.startsWith(prefix)) continue;
    const note = normalizeNote(value);
    if (note) out.set(key.slice(prefix.length), note.mnemonic);
  }
  return out;
}

// Save or remove (when empty after normalization) a card's personal mnemonic; returns the saved string.
export async function saveMnemonic(storage, packId, cardId, text) {
  const key = progressKey(packId, cardId);
  const mnemonic = normalizeMnemonic(text);
  if (!mnemonic) {
    await storage.delete("notes", key);
    return "";
  }
  await storage.put("notes", key, { mnemonic });
  return mnemonic;
}
