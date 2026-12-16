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
// Horizontal travel must clearly beat vertical travel, so scrolling never rates a card.
const DOMINANCE = 1.5;

export function swipeThreshold(width) {
  const share = Number.isFinite(width) && width > 0 ? width * WIDTH_SHARE : MAX_DISTANCE;
  return Math.min(MAX_DISTANCE, Math.max(MIN_DISTANCE, share));
}

// dx, dy: travel in px; ms: duration; width: card width in px.
// Returns "right", "left" or null.
export function swipeDirection({ dx, dy, ms, width }) {
  const ax = Math.abs(dx);
  const ay = Math.abs(dy);
  if (!(ax > 0) || ax < ay * DOMINANCE) return null;
  const far = ax >= swipeThreshold(width);
  const flick = ms > 0 && ax >= FLICK_DISTANCE && ax / ms >= FLICK_SPEED;
  if (!far && !flick) return null;
  return dx > 0 ? "right" : "left";
}

// Maps a physical swipe to a rating: in left-to-right layouts "Good" sits on the right.
export function swipeRating(direction, rtl) {
  if (direction !== "right" && direction !== "left") return null;
  return (direction === "right") !== Boolean(rtl);
}
