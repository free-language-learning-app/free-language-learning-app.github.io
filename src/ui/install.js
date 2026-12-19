// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Install button and guided sheet (ARCHITECTURE §13). Chromium browsers fire beforeinstallprompt, which
// is kept and replayed on the learner's tap. Safari and Firefox on Android get a <dialog> with the steps.
// Controls carry data-install ("button": header, real install only; "row": More, also the Firefox hint)
// and are shown or hidden here, so a prompt that arrives after the render needs no re-render.
import { canInstall, installMethod } from "../core/install.js";
import { el } from "./dom.js";

let deferredPrompt = null;
// Reported by the browser in this session; stays true: Chrome on Android fires beforeinstallprompt
// again right after an install and while the app is installed, so a later event must not undo it
let installed = false;
let onInstalledSaved = () => {};
let isInstalled = () => false; // the learner's saved answer, read once the settings are loaded

// Any display mode other than "browser" means the app runs as the installed app. A Trusted Web
// Activity (a later Play build, §13) opens with an android-app:// referrer.
const APP_MODES = ["standalone", "fullscreen", "minimal-ui", "window-controls-overlay"];
const standalone = () =>
  APP_MODES.some((mode) => globalThis.matchMedia?.(`(display-mode: ${mode})`).matches) ||
  navigator.standalone === true ||
  document.referrer.startsWith("android-app://");

export function currentMethod() {
  return installMethod({
    ua: navigator.userAgent,
    maxTouchPoints: navigator.maxTouchPoints ?? 0,
    standalone: standalone(),
    installed: isInstalled(),
    detected: installed,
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
// isInstalled() → the saved setting; onInstalled(): the browser reported the install, save it;
// onUninstalled(): the browser offers the install again, so a saved "installed" is stale.
export function listenForInstall({ isInstalled: saved, onInstalled, onUninstalled }) {
  isInstalled = saved;
  onInstalledSaved = onInstalled;
  globalThis.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault(); // no mini-infobar; the app shows its own button
    deferredPrompt = event;
    if (!installed && isInstalled()) onUninstalled();
    syncInstallControls();
  });
  globalThis.addEventListener("appinstalled", confirmInstalled);
}

// The browser confirmed the install: hide the controls for this session and save it
function confirmInstalled() {
  markInstalled();
  if (!isInstalled()) onInstalledSaved();
}

// Called once at start, after the settings are loaded: asks whether this app is installed.
// - Opened as the installed app: definitely installed; onInstalled() saves it, so a later visit in a
//   browser tab (Firefox, Safari: no other signal) shows no install button either.
// - Chromium on Android and Windows answers getInstalledRelatedApps() for the app's own manifest
//   (related_applications, platform "webapp"). That answer counts for this session only, so the
//   button comes back after an uninstall.
export async function detectInstall({ onInstalled }) {
  if (standalone()) {
    markInstalled();
    if (!isInstalled()) onInstalled();
    return;
  }
  try {
    const apps = (await navigator.getInstalledRelatedApps?.()) ?? [];
    // A beforeinstallprompt may have cleared the saved flag before this answer came: save it again
    if (apps.length > 0) confirmInstalled();
  } catch (error) {
    console.warn("install check:", error); // unsupported or refused: the other signals still count
  }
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
      const { outcome } = await prompt.userChoice;
      // appinstalled follows only once the install is done; hide the button right away
      if (outcome === "accepted") confirmInstalled();
    } finally {
      // "dismissed": the browser may fire a new event later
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
