// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Install button and guided sheet (ARCHITECTURE §13). Chromium browsers fire beforeinstallprompt, which
// is kept and replayed on the learner's tap. Safari and Firefox on Android get a <dialog> with the steps.
// Controls carry data-install ("button": header, real install only; "row": More, also the Firefox hint)
// and are shown or hidden here, so a prompt that arrives after the render needs no re-render.
import { canInstall, installMethod } from "../core/install.js";
import { el } from "./dom.js";

let deferredPrompt = null;
let installed = false; // reported by the browser in this session
let isInstalled = () => false; // the learner's saved answer, read once the settings are loaded

const standalone = () =>
  globalThis.matchMedia?.("(display-mode: standalone)").matches || navigator.standalone === true;

export function currentMethod() {
  return installMethod({
    ua: navigator.userAgent,
    maxTouchPoints: navigator.maxTouchPoints ?? 0,
    standalone: standalone(),
    installed: installed || isInstalled(),
    canPrompt: Boolean(deferredPrompt),
  });
}

// Shows or hides every install control in the document
export function syncInstallControls() {
  const method = currentMethod();
  for (const node of document.querySelectorAll("[data-install]")) {
    node.hidden = node.dataset.install === "button" ? !canInstall(method) : method === "none";
  }
}

// Call once, synchronously at start: the event may fire before the settings or the shell exist.
// isInstalled() → the saved setting; onInstalled(): the browser reported the install, save it.
export function listenForInstall({ isInstalled: saved, onInstalled }) {
  isInstalled = saved;
  globalThis.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault(); // no mini-infobar; the app shows its own button
    deferredPrompt = event;
    syncInstallControls();
  });
  globalThis.addEventListener("appinstalled", () => {
    markInstalled();
    onInstalled();
  });
}

function markInstalled() {
  installed = true;
  deferredPrompt = null;
  syncInstallControls();
}

// The click on an install control. onConfirmed(): the learner says it is installed already.
export async function startInstall({ t, onConfirmed }) {
  const method = currentMethod();
  if (method === "prompt") {
    const prompt = deferredPrompt;
    deferredPrompt = null; // an event can prompt only once
    try {
      await prompt.prompt();
      await prompt.userChoice;
    } finally {
      // "accepted": appinstalled follows; "dismissed": the browser may fire a new event later
      syncInstallControls();
    }
    return;
  }
  if (method !== "none") openSheet({ t, method, onConfirmed });
}

const STEPS = {
  ios: ["install.iosStep1", "install.iosStep2", "install.iosStep3"],
  macos: ["install.macosStep1", "install.macosStep2"],
  "firefox-android": ["install.firefoxAndroidStep1", "install.firefoxAndroidStep2"],
  "firefox-windows": ["install.firefoxWindowsStep1", "install.firefoxWindowsStep2"],
};

function openSheet({ t, method, onConfirmed }) {
  document.getElementById("install-sheet")?.remove();
  const hint = method === "firefox-desktop";
  const close = () => dialog.close();
  const dialog = el(
    "dialog",
    {
      id: "install-sheet",
      class: "sheet",
      "aria-labelledby": "install-title",
      onclose: () => dialog.remove(),
    },
    el("h2", { id: "install-title" }, t(hint ? "install.offlineTitle" : "install.title")),
    hint
      ? el("p", {}, t("install.firefoxDesktop"))
      : [
          el("p", {}, t("install.intro")),
          el(
            "ol",
            { class: "steps" },
            STEPS[method].map((key) => el("li", {}, t(key))),
          ),
        ],
    el(
      "div",
      { class: "sheet-actions" },
      hint
        ? null
        : el(
            "button",
            {
              type: "button",
              class: "button secondary",
              onclick: () => {
                markInstalled();
                onConfirmed();
                close();
              },
            },
            t("install.already"),
          ),
      el("button", { type: "button", class: "button", onclick: close }, t("common.close")),
    ),
  );
  document.body.append(dialog);
  dialog.showModal();
}
