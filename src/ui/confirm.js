// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// A modal question with Cancel and one action, as a <dialog> sheet (same look as the install sheet).
// Resolves true only when the action was chosen; Escape and Cancel resolve false.
import { el } from "./dom.js";

export function confirmSheet({ t, title, text, action }) {
  return new Promise((resolve) => {
    let answer = false;
    const dialog = el(
      "dialog",
      {
        class: "sheet",
        "aria-labelledby": "confirm-title",
        "aria-describedby": "confirm-text",
        onclose: () => {
          dialog.remove();
          resolve(answer);
        },
      },
      el("h2", { id: "confirm-title" }, title),
      el("p", { id: "confirm-text" }, text),
      el(
        "div",
        { class: "sheet-actions" },
        // Cancel comes first and gets the focus: a stray Enter must not delete anything
        el(
          "button",
          { type: "button", class: "button secondary", autofocus: true, onclick: () => dialog.close() },
          t("common.cancel"),
        ),
        el(
          "button",
          {
            type: "button",
            class: "button",
            onclick: () => {
              answer = true;
              dialog.close();
            },
          },
          action,
        ),
      ),
    );
    document.body.append(dialog);
    dialog.showModal();
  });
}
