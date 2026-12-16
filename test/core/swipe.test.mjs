// Tests for src/core/swipe.js (ARCHITECTURE §8 flashcard swipe).
import assert from "node:assert/strict";
import { test } from "node:test";
import { swipeDirection, swipeRating, swipeThreshold } from "../../src/core/swipe.js";

test("threshold is a quarter of the width, bounded", () => {
  assert.equal(swipeThreshold(400), 100);
  assert.equal(swipeThreshold(100), 48);
  assert.equal(swipeThreshold(2000), 120);
  assert.equal(swipeThreshold(0), 120);
  assert.equal(swipeThreshold(Number.NaN), 120);
});

test("a long horizontal move is a swipe", () => {
  assert.equal(swipeDirection({ dx: 110, dy: 10, ms: 800, width: 400 }), "right");
  assert.equal(swipeDirection({ dx: -110, dy: -10, ms: 800, width: 400 }), "left");
});

test("a short slow move is not a swipe", () => {
  assert.equal(swipeDirection({ dx: 60, dy: 0, ms: 800, width: 400 }), null);
});

test("a fast flick counts even when short", () => {
  assert.equal(swipeDirection({ dx: 40, dy: 5, ms: 60, width: 400 }), "right");
  assert.equal(swipeDirection({ dx: 10, dy: 0, ms: 5, width: 400 }), null);
});

test("mostly vertical moves never rate a card", () => {
  assert.equal(swipeDirection({ dx: 150, dy: 120, ms: 200, width: 400 }), null);
  assert.equal(swipeDirection({ dx: 0, dy: 300, ms: 100, width: 400 }), null);
});

test("a tap is not a swipe", () => {
  assert.equal(swipeDirection({ dx: 0, dy: 0, ms: 0, width: 400 }), null);
});

test("rating follows the layout direction", () => {
  assert.equal(swipeRating("right", false), true);
  assert.equal(swipeRating("left", false), false);
  assert.equal(swipeRating("right", true), false);
  assert.equal(swipeRating("left", true), true);
  assert.equal(swipeRating(null, false), null);
});
