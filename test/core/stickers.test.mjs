// Tests for src/core/stickers.js (ARCHITECTURE §9, D69).
import assert from "node:assert/strict";
import { test } from "node:test";
import { albumByTopic, FALLBACK_STICKER, stickerAlbum } from "../../src/core/stickers.js";

const card = (id, level, extra = {}) => ({ id, level, tr: { de: id }, ...extra });
const pack = {
  levels: ["A1", "A2", "B1"],
  categories: [
    { id: "food", emoji: "🍎", cards: [card("f2", "A2"), card("f1", "A1"), card("f3", "A1")] },
    {
      id: "travel",
      cards: [
        card("t1", "A1"),
        card("t2", "B1", { tr: { en: "only english" } }),
        card("t3", "A2", { retired: { replacedBy: "t1" } }),
      ],
    },
  ],
};
const known = (...ids) => new Map(ids.map((id) => [id, { box: 1, seen: 1, right: 1 }]));

test("one slot per topic and level, in pack order; untranslated and retired cards don't count", () => {
  const album = stickerAlbum(pack, "de", new Map());
  assert.deepEqual(
    album.map(({ category, level, total }) => [category, level, total]),
    [
      ["food", "A1", 2],
      ["food", "A2", 1],
      ["travel", "A1", 1],
    ],
  );
  assert.ok(album.every((s) => !s.earned && s.known === 0));
});

test("a slot is earned once every card in it was known at least once", () => {
  const progress = known("f1", "t1");
  progress.set("f3", { box: 0, seen: 3, right: 0, wrong: 3 });
  const album = stickerAlbum(pack, "de", progress);
  assert.deepEqual(
    album.map((s) => [s.known, s.earned]),
    [
      [1, false],
      [0, false],
      [1, true],
    ],
  );
  // Known once, forgotten later (box back to 0): the sticker stays
  progress.set("f3", { box: 0, seen: 5, right: 1, wrong: 4 });
  assert.equal(stickerAlbum(pack, "de", progress)[0].earned, true);
});

test("design stickers are dealt by slot, else the topic emoji, else the fallback", () => {
  assert.deepEqual(
    stickerAlbum(pack, "de", null).map((s) => s.sticker),
    ["🍎", "🍎", FALLBACK_STICKER],
  );
  assert.deepEqual(
    stickerAlbum(pack, "de", null, ["☀️", "💃"]).map((s) => s.sticker),
    ["☀️", "💃", "☀️"],
  );
  assert.deepEqual(
    stickerAlbum(pack, "de", null, ["", 3]).map((s) => s.sticker),
    ["🍎", "🍎", FALLBACK_STICKER],
  );
});

test("an empty or missing pack is an empty album", () => {
  assert.deepEqual(stickerAlbum(null, "de", new Map()), []);
  assert.deepEqual(stickerAlbum({ levels: [], categories: [] }, "de", new Map()), []);
});

test("albumByTopic groups slots by topic in album order and marks started topics", () => {
  const album = stickerAlbum(pack, "de", new Map([["f2", { right: 1 }]]));
  const topics = albumByTopic(album);
  assert.deepEqual(
    topics.map((t) => [t.category, t.emoji, t.slots.map((s) => s.level), t.started]),
    [
      ["food", "🍎", ["A1", "A2"], true],
      ["travel", topics[1].emoji, topics[1].slots.map((s) => s.level), false],
    ],
  );
  assert.deepEqual(albumByTopic(null), []);
});
