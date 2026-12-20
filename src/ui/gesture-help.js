// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// The flashcard gestures, shown rather than told (§8): each row has a small card that moves the way
// the finger should (CSS; a still arrow under prefers-reduced-motion), and one line of text.
// In right-to-left layouts "Good" and "Again" swap sides, as the swipes do (core/swipe.js).
import { el } from "./dom.js";

// move: the CSS demo (gesture-demo--<move>); arrow: the still picture without motion
const demo = (move, arrow) =>
  el(
    "span",
    { class: `gesture-demo gesture-demo--${move}`, "aria-hidden": "true" },
    el("span", { class: "gesture-card" }),
    el("span", { class: "gesture-arrow" }, arrow),
  );

export function gestureHelp(t) {
  const rtl = document.documentElement.dir === "rtl";
  const good = rtl ? "left" : "right";
  const again = rtl ? "right" : "left";
  const arrows = { left: "←", right: "→" };
  const dirName = (side) => t(side === "right" ? "learn.dirRight" : "learn.dirLeft");
  const rows = [
    ["tap", "●", "", t("learn.gestureTap")],
    [good, arrows[good], "✓", t("learn.gestureGood", { dir: dirName(good) })],
    [again, arrows[again], "↻", t("learn.gestureAgain", { dir: dirName(again) })],
    ["up", "↑", "🔊", t("learn.gestureUp")],
    ["down", "↓", "↶", t("learn.gestureDown")],
  ];
  const dialog = el(
    "dialog",
    {
      class: "sheet gesture-help",
      "aria-labelledby": "gesture-title",
      onclose: () => dialog.remove(),
    },
    el("h2", { id: "gesture-title" }, t("learn.gesturesTitle")),
    el(
      "ul",
      { class: "gesture-list" },
      rows.map(([move, arrow, symbol, text]) =>
        el(
          "li",
          { class: "gesture-row" },
          demo(move, arrow),
          // The same symbol as at the card's edge (flashcards.js), so the two are recognized as one
          el(
            "span",
            {
              class: `flash-edge gesture-symbol${symbol ? "" : " gesture-symbol--blank"}`,
              "aria-hidden": "true",
            },
            symbol,
          ),
          el("span", {}, text),
        ),
      ),
    ),
    el("p", { class: "muted gesture-keys" }, t("learn.gestureKeys")),
    el(
      "div",
      { class: "sheet-actions" },
      el(
        "button",
        { type: "button", class: "button", autofocus: true, onclick: () => dialog.close() },
        t("common.close"),
      ),
    ),
  );
  document.body.append(dialog);
  dialog.showModal();
}
