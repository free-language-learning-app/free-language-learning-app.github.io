// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Swipe recognition for flashcards (ARCHITECTURE §8): pure logic, the view passes in the pointer travel.
// A swipe counts when it is mainly along one axis and either long enough or fast enough (a flick).
// Direction is physical; swipeAction() maps it to what the card does (rating swapped in right-to-left layouts).

// Distance as a share of the card size, bounded so tiny and huge cards both feel right.
const MIN_DISTANCE = 48;
const MAX_DISTANCE = 120;
const WIDTH_SHARE = 0.25;
// A flick: shorter travel is enough when the finger moves fast (px per ms).
const FLICK_DISTANCE = 24;
const FLICK_SPEED = 0.5;
// The flick speed is the one at release, over this last stretch of time (ms): a finger that rests on
// the card before it flicks still flicks, and the whole gesture's average would never get there.
const FLICK_WINDOW = 100;
// Travel along one axis must clearly beat the other, so a diagonal move does nothing at all.
const DOMINANCE = 1.5;

// size: the card's width (horizontal swipes) or height (vertical ones) in px
export function swipeThreshold(size) {
  const share = Number.isFinite(size) && size > 0 ? size * WIDTH_SHARE : MAX_DISTANCE;
  return Math.min(MAX_DISTANCE, Math.max(MIN_DISTANCE, share));
}

// samples: [{ x, y, t }] pointer positions (px) and times (ms), oldest first, the last one at release.
// Returns the speed at release along axis ("x" or "y") in px/ms, signed (positive = rightwards/downwards).
export function releaseSpeed(samples, axis = "x") {
  if (!Array.isArray(samples) || samples.length < 2) return 0;
  const end = samples.at(-1);
  let from = samples.find((s) => end.t - s.t <= FLICK_WINDOW);
  // No earlier sample inside the window: the finger paused, then moved once; use the step before
  if (from === end) from = samples.at(-2);
  const dt = end.t - from.t;
  const d = (end[axis] ?? 0) - (from[axis] ?? 0);
  return dt > 0 ? d / dt : 0;
}

// Travel d along one axis; speed: the release speed along it, else the gesture's average is used
function along(d, ms, size, speed) {
  const a = Math.abs(d);
  if (!(a > 0)) return 0;
  const far = a >= swipeThreshold(size);
  // A flick only counts in the direction of the whole travel
  const v = Number.isFinite(speed) ? speed * Math.sign(d) : ms > 0 ? a / ms : 0;
  const flick = a >= FLICK_DISTANCE && v >= FLICK_SPEED;
  return far || flick ? Math.sign(d) : 0;
}

// dx, dy: travel in px; ms: duration; width, height: card size in px; speed, speedY (optional):
// releaseSpeed() along x and y. Returns "right", "left", "up", "down" or null.
export function swipeDirection({ dx, dy, ms, width, height, speed, speedY }) {
  const ax = Math.abs(dx);
  const ay = Math.abs(dy);
  if (ax > 0 && ax >= ay * DOMINANCE) {
    const s = along(dx, ms, width, speed);
    return s > 0 ? "right" : s < 0 ? "left" : null;
  }
  if (ay > 0 && ay >= ax * DOMINANCE) {
    const s = along(dy, ms, height, speedY);
    return s > 0 ? "down" : s < 0 ? "up" : null;
  }
  return null;
}

// What a swipe does on a card: in left-to-right layouts "Good" sits on the right, so the card goes
// towards its button; up reads the card aloud, down takes the last rating back.
// Returns "good", "again", "listen", "undo" or null.
export function swipeAction(direction, rtl) {
  if (direction === "up") return "listen";
  if (direction === "down") return "undo";
  if (direction !== "right" && direction !== "left") return null;
  return (direction === "right") !== Boolean(rtl) ? "good" : "again";
}
