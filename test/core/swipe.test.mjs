// Tests for src/core/swipe.js (ARCHITECTURE §8 flashcard swipe).
import assert from "node:assert/strict";
import { test } from "node:test";
import { releaseSpeed, swipeDirection, swipeRating, swipeThreshold } from "../../src/core/swipe.js";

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

test("release speed is measured over the last 100 ms", () => {
  // Rests 400 ms, then 40 px in 50 ms
  const samples = [
    { x: 0, t: 0 },
    { x: 0, t: 400 },
    { x: 20, t: 425 },
    { x: 40, t: 450 },
  ];
  assert.equal(releaseSpeed(samples), 40 / 50);
  assert.equal(
    releaseSpeed([
      { x: 0, t: 0 },
      { x: -30, t: 300 },
    ]),
    -0.1,
  );
  assert.equal(releaseSpeed([{ x: 5, t: 0 }]), 0);
  assert.equal(releaseSpeed(undefined), 0);
});

test("a flick after a rest still counts", () => {
  const samples = [
    { x: 0, t: 0 },
    { x: 0, t: 400 },
    { x: -20, t: 425 },
    { x: -40, t: 450 },
  ];
  const speed = releaseSpeed(samples);
  assert.equal(swipeDirection({ dx: -40, dy: 0, ms: 450, width: 400 }), null);
  assert.equal(swipeDirection({ dx: -40, dy: 0, ms: 450, width: 400, speed }), "left");
});

test("a flick against the travel is not a swipe", () => {
  // Dragged right, then flicked back: the release speed points left
  assert.equal(swipeDirection({ dx: 30, dy: 0, ms: 300, width: 400, speed: -1 }), null);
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
