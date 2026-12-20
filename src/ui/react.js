// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Small reactions in a round: the card shakes on a wrong answer, the mascot hops next to a streak line
// (D84). Pure decoration on top of the text, which already says everything; the motion itself lives in
// base.css behind prefers-reduced-motion: no-preference. Calm mode (D65) leaves both out.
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

// Restarts the animation even when the previous answer was wrong too
function replay(node, name) {
  node.classList.remove(name);
  void node.offsetWidth; // forces a style flush, so adding the class again counts as a new animation
  node.classList.add(name);
  node.addEventListener("animationend", () => node.classList.remove(name), { once: true });
}
