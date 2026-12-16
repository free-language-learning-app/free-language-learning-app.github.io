// The update toast (ARCHITECTURE §6): one polite status region outside #app, so a re-render of the
// shell (new UI language) keeps it. It stays until the learner reloads.
import { el } from "./dom.js";

export function showUpdateToast({ t, onReload }) {
  document.getElementById("update-toast")?.remove();
  document.body.append(
    el(
      "div",
      { id: "update-toast", class: "toast", role: "status" },
      el("span", {}, t("status.updateReady")),
      el("button", { type: "button", class: "button", onclick: onReload }, t("status.reload")),
    ),
  );
}
