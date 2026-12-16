// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Swipe recognition for flashcards (ARCHITECTURE §8): pure logic, the view passes in the pointer travel.
// A swipe counts when it is mainly horizontal and either long enough or fast enough (a flick).
// Direction is physical; the caller maps it to "good"/"again" (swapped in right-to-left layouts).

// Distance as a share of the card width, bounded so tiny and huge cards both feel right.
const MIN_DISTANCE = 48;
const MAX_DISTANCE = 120;
const WIDTH_SHARE = 0.25;
// A flick: shorter travel is enough when the finger moves fast (px per ms).
const FLICK_DISTANCE = 24;
const FLICK_SPEED = 0.5;
// The flick speed is the one at release, over this last stretch of time (ms): a finger that rests on
// the card before it flicks still flicks, and the whole gesture's average would never get there.
const FLICK_WINDOW = 100;
// Horizontal travel must clearly beat vertical travel, so scrolling never rates a card.
const DOMINANCE = 1.5;

export function swipeThreshold(width) {
  const share = Number.isFinite(width) && width > 0 ? width * WIDTH_SHARE : MAX_DISTANCE;
  return Math.min(MAX_DISTANCE, Math.max(MIN_DISTANCE, share));
}

// samples: [{ x, t }] pointer positions (px) and times (ms), oldest first, the last one at release.
// Returns the horizontal speed at release in px/ms, signed (positive = rightwards).
export function releaseSpeed(samples) {
  if (!Array.isArray(samples) || samples.length < 2) return 0;
  const end = samples.at(-1);
  let from = samples.find((s) => end.t - s.t <= FLICK_WINDOW);
  // No earlier sample inside the window: the finger paused, then moved once; use the step before
  if (from === end) from = samples.at(-2);
  const dt = end.t - from.t;
  return dt > 0 ? (end.x - from.x) / dt : 0;
}

// dx, dy: travel in px; ms: duration; width: card width in px; speed (optional): releaseSpeed(),
// else the average over the whole gesture. Returns "right", "left" or null.
export function swipeDirection({ dx, dy, ms, width, speed }) {
  const ax = Math.abs(dx);
  const ay = Math.abs(dy);
  if (!(ax > 0) || ax < ay * DOMINANCE) return null;
  const far = ax >= swipeThreshold(width);
  // A flick only counts in the direction of the whole travel
  const along = Number.isFinite(speed) ? speed * Math.sign(dx) : ms > 0 ? ax / ms : 0;
  const flick = ax >= FLICK_DISTANCE && along >= FLICK_SPEED;
  if (!far && !flick) return null;
  return dx > 0 ? "right" : "left";
}

// Maps a physical swipe to a rating: in left-to-right layouts "Good" sits on the right.
export function swipeRating(direction, rtl) {
  if (direction !== "right" && direction !== "left") return null;
  return (direction === "right") !== Boolean(rtl);
}
