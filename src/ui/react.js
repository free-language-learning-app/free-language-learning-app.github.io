// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Small reactions in a round: the card shakes on a wrong answer, the mascot hops next to a streak line
// (D84). Pure decoration on top of the text, which already says everything; the motion itself lives in
// base.css behind prefers-reduced-motion: no-preference. Calm mode (D65) leaves both out.
import { feedbackKind, freshMood, moodFor } from "../core/humor.js";
import { el } from "./dom.js";

// card: the question's card; feedback: the verdict box, already filled; kind: roundVoice's last kind
export function react(ctx, card, feedback, verdict, kind) {
  if (ctx.settings.calmMode) return;
  if (verdict === "wrong") replay(card, "react-shake");
  // The mascot is decoration next to the line, hence alt ""
  if (kind === "streak" && ctx.mascot)
    feedback.prepend(
      el("img", { src: ctx.mascot, alt: "", width: 40, height: 40, class: "mascot react-mascot" }),
    );
}

// The mascot above the flashcard (D86): it beams after "good" and droops after "again", then settles
// back; every 5th "good" in a row it throws a party, the first "good" after an "again" it grins smugly
// (D90, the same run as the streak lines of D84). Decoration only (alt "", aria-hidden): the tally and the
// sound already say the result. The pose stays without motion too; calm mode (D65) keeps the mascot but
// leaves the moods out.
const MOOD_MS = 1400;
export function coach(ctx) {
  const node = el(
    "div",
    { class: "coach", "aria-hidden": "true" },
    el("img", { src: ctx.mascot, alt: "", width: 64, height: 64, class: "mascot" }),
  );
  let timer = 0;
  // Run states before each rating, so undo puts the run back as it was
  let state = freshMood();
  const history = [];
  const calm = () => {
    clearTimeout(timer);
    timer = 0;
    delete node.dataset.mood;
  };
  // verdict: "right" | "wrong"
  const feel = (verdict) => {
    const { kind, mood } = feedbackKind(state, verdict);
    history.push(state);
    state = mood;
    if (ctx.settings.calmMode || !ctx.mascot) return;
    calm();
    void node.offsetWidth; // the same mood twice in a row plays again
    node.dataset.mood = moodFor(kind);
    timer = setTimeout(calm, MOOD_MS);
  };
  // Takes the last rating back
  const undo = () => {
    calm();
    state = history.pop() ?? freshMood();
  };
  // Explicit celebration pose (e.g. cracking a hard word); skipped in calm mode
  const celebrate = () => {
    if (ctx.settings.calmMode || !ctx.mascot) return;
    calm();
    void node.offsetWidth;
    node.dataset.mood = "party";
    timer = setTimeout(calm, MOOD_MS);
  };
  return { node, feel, calm, undo, celebrate };
}

// Restarts the animation even when the previous answer was wrong too
function replay(node, name) {
  node.classList.remove(name);
  void node.offsetWidth; // forces a style flush, so adding the class again counts as a new animation
  node.classList.add(name);
  node.addEventListener("animationend", () => node.classList.remove(name), { once: true });
}
