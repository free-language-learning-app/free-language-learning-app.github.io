// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Confetti from the design (§5.4) at the end of a learning session. Pure decoration: hidden from
// screen readers, never catches a tap, and left out entirely for learners who asked for reduced motion.
import { confettiPieces } from "../core/design.js";
import { el } from "./dom.js";

const PIECES = 24;
// Longest fall (CSS) plus the largest delay, so the layer is gone once the last piece has landed
const LIFETIME_MS = 3200;

// parent: the view's main element, so a route change takes the layer with it
export function showConfetti(parent, symbols) {
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
  const pieces = confettiPieces(symbols, PIECES, Math.random);
  if (!pieces.length) return;
  const layer = el(
    "div",
    { class: "confetti", "aria-hidden": "true" },
    pieces.map((piece) => {
      const node = el("span", { class: "confetti-piece" }, piece.symbol);
      // CSSOM, not a style attribute: allowed under style-src 'self'
      node.style.setProperty("--confetti-x", `${piece.x}%`);
      node.style.setProperty("--confetti-delay", `${piece.delay}s`);
      node.style.setProperty("--confetti-drift", String(piece.drift));
      return node;
    }),
  );
  parent.append(layer);
  setTimeout(() => layer.remove(), LIFETIME_MS);
}
