// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// "Recommend the app" (Reach R3): the system share sheet where there is one (phones), else the link goes
// to the clipboard. Both stay on the device until the learner picks a target; nothing is counted or sent.
import { el } from "./dom.js";

// url: core/app-config.js shareUrl(); null (file://, no homepage) → no button
export function shareButton(t, url) {
  if (!url) return null;
  const status = el("span", { role: "status", class: "muted share-status" });
  const text = t("share.text");
  const share = async () => {
    status.textContent = "";
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: t("app.name"), text, url });
        return;
      } catch (error) {
        // Closing the sheet is a choice, not an error; anything else falls back to copying
        if (error?.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(`${text} ${url}`);
      status.textContent = t("share.copied");
    } catch {
      // No clipboard (old browser, denied): show the link so it can be copied by hand
      status.textContent = t("share.manual", { url });
    }
  };
  return el(
    "div",
    { class: "share" },
    el("button", { type: "button", class: "button", onclick: share }, t("share.button")),
    status,
  );
}
