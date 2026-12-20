// Tests for src/core/notes.js (personal card mnemonics, ARCHITECTURE §7 store `notes`, D95).
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  loadMnemonics,
  MNEMONIC_MAX_LENGTH,
  normalizeMnemonic,
  normalizeNote,
  saveMnemonic,
} from "../../src/core/notes.js";
import { createMemoryStorage } from "../../src/core/storage/memory.js";

test("normalizeMnemonic trims, strips control chars and caps length", () => {
  assert.equal(normalizeMnemonic("  wie Aqua  "), "wie Aqua");
  assert.equal(normalizeMnemonic("a\nb\tc\r\nd\u0000\u0007e"), "a b c  de");
  assert.equal(normalizeMnemonic("   \n\t  "), "");
  assert.equal(normalizeMnemonic(null), "");
  assert.equal(normalizeMnemonic(42), "");
  const long = "x".repeat(MNEMONIC_MAX_LENGTH + 50);
  assert.equal(normalizeMnemonic(long).length, MNEMONIC_MAX_LENGTH);
});

test("normalizeNote validates object shape and drops empty mnemonics", () => {
  assert.deepEqual(normalizeNote({ mnemonic: "  eselsbrücke ", extra: 1 }), { mnemonic: "eselsbrücke" });
  assert.equal(normalizeNote({ mnemonic: "   " }), null);
  assert.equal(normalizeNote({}), null);
  assert.equal(normalizeNote(null), null);
  assert.equal(normalizeNote(["a"]), null);
});

test("saveMnemonic and loadMnemonics persist per pack and delete when cleared", async () => {
  const s = createMemoryStorage();
  assert.equal(await saveMnemonic(s, "es", "agua", "  Wie Aqua  "), "Wie Aqua");
  assert.equal(await saveMnemonic(s, "es", "casa", "Kasse zu Hause"), "Kasse zu Hause");
  assert.equal(await saveMnemonic(s, "fr", "eau", "Oh! Wasser"), "Oh! Wasser");

  const es = await loadMnemonics(s, "es");
  assert.deepEqual(
    [...es.entries()],
    [
      ["agua", "Wie Aqua"],
      ["casa", "Kasse zu Hause"],
    ],
  );
  const fr = await loadMnemonics(s, "fr");
  assert.deepEqual([...fr.entries()], [["eau", "Oh! Wasser"]]);

  // Clearing removes the record from storage
  assert.equal(await saveMnemonic(s, "es", "agua", "   "), "");
  assert.equal(await s.get("notes", "es/agua"), undefined);
  assert.deepEqual([...(await loadMnemonics(s, "es")).entries()], [["casa", "Kasse zu Hause"]]);
});
