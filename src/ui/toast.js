// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Toasts (ARCHITECTURE §6): polite status regions in one stack outside #app, so a re-render of the shell
// (new UI language) keeps them and two toasts never cover each other. The app update toast stays until
// the learner reloads; the pack update notes until they are closed.
import { el } from "./dom.js";

function stack() {
  let node = document.getElementById("toasts");
  if (!node) {
    node = el("div", { id: "toasts", class: "toasts" });
    document.body.append(node);
  }
  return node;
}

// Replaces the toast with the same id in place, so its position in the stack stays
function place(toast) {
  const old = document.getElementById(toast.id);
  if (old) old.replaceWith(toast);
  else stack().append(toast);
}

export function showUpdateToast({ t, onReload }) {
  place(
    el(
      "div",
      { id: "update-toast", class: "toast", role: "status" },
      el("span", {}, t("status.updateReady")),
      el("button", { type: "button", class: "button", onclick: onReload }, t("status.reload")),
    ),
  );
}

// notes: [{ name, version, changes }] from core/pack-store.js updateNotes(), already in the UI language
export function showPackToast({ t, notes, onClose }) {
  place(
    el(
      "div",
      { id: "pack-toast", class: "toast", role: "status" },
      el(
        "div",
        { class: "toast-text" },
        el("strong", {}, t("status.packsUpdated", { count: notes.length })),
        el(
          "ul",
          { class: "toast-notes" },
          notes.map((note) =>
            el(
              "li",
              { class: "toast-note" },
              el(
                "span",
                { class: "pack-name" },
                `${note.name} · ${t("packs.version", { version: note.version })}`,
              ),
              el("span", {}, note.changes),
            ),
          ),
        ),
      ),
      el("button", { type: "button", class: "button secondary", onclick: onClose }, t("status.close")),
    ),
  );
}

export const hidePackToast = () => document.getElementById("pack-toast")?.remove();

// Backup reminder (ARCHITECTURE §7): once per 30 days after 20 learned words; core decides when
export function showBackupToast({ t, onOpen }) {
  const close = () => document.getElementById("backup-toast")?.remove();
  place(
    el(
      "div",
      { id: "backup-toast", class: "toast", role: "status" },
      el("span", {}, t("status.backupDue")),
      el(
        "button",
        {
          type: "button",
          class: "button",
          onclick: () => {
            close();
            onOpen();
          },
        },
        t("status.backupOpen"),
      ),
      el("button", { type: "button", class: "button secondary", onclick: close }, t("status.close")),
    ),
  );
}
