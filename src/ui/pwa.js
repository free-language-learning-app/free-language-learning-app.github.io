// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Service worker registration and the app update flow (ARCHITECTURE §6, §12). The app checks for a new
// version automatically only once, at start (maintainer decision D28: no checks while learning); later
// checks are manual (Settings → About). A new version waits until the learner taps "Reload" in the
// toast, so nothing reloads in the middle of an exercise.

const SW_URL = "./sw.js";
let registration = null;

// Trusted Types (§12): the CSP allows the one policy "flla-sw", and only for this URL. Browsers without
// Trusted Types ignore the CSP directives but have no createPolicy, so they get the plain string.
function scriptUrl() {
  if (!globalThis.trustedTypes) return SW_URL;
  const policy = globalThis.trustedTypes.createPolicy("flla-sw", {
    createScriptURL(url) {
      if (url !== SW_URL) throw new TypeError(`flla-sw: unexpected URL ${url}`);
      return url;
    },
  });
  return policy.createScriptURL(SW_URL);
}

// A waiting worker counts only when an older one controls the page; the first install is no update.
const hasUpdate = (reg) => Boolean(reg.waiting && navigator.serviceWorker.controller);

function watch(reg, onUpdateReady) {
  if (hasUpdate(reg)) onUpdateReady();
  reg.addEventListener("updatefound", () => {
    const worker = reg.installing;
    worker?.addEventListener("statechange", () => {
      if (worker.state === "installed" && navigator.serviceWorker.controller) onUpdateReady();
    });
  });
}

// → true when the service worker is registered. onUpdateReady() may be called more than once.
export async function registerServiceWorker({ onUpdateReady }) {
  if (!("serviceWorker" in navigator)) return false;
  registration = await navigator.serviceWorker.register(scriptUrl(), { updateViaCache: "none" });
  watch(registration, onUpdateReady);
  // The start check; register() alone does not look for a new sw.js when one is already registered
  if (navigator.onLine) registration.update().catch(() => {});
  return true;
}

// Settings → About: → "ready" (a new version waits), "none" or "error" (offline, no service worker)
export async function checkForUpdate() {
  if (!registration) return "error";
  try {
    await registration.update();
  } catch {
    return "error";
  }
  // update() resolves once the new sw.js is fetched; the install of a new version may still run
  const worker = registration.installing;
  if (worker) {
    await new Promise((resolve) => {
      const done = () => ["installed", "redundant"].includes(worker.state) && resolve();
      worker.addEventListener("statechange", done);
      done();
    });
  }
  return hasUpdate(registration) ? "ready" : "none";
}

// The toast's "Reload": the waiting worker takes over, then the page reloads once with the new shell
export function applyUpdate() {
  const waiting = registration?.waiting;
  if (!waiting) return location.reload();
  navigator.serviceWorker.addEventListener("controllerchange", () => location.reload(), { once: true });
  waiting.postMessage({ type: "SKIP_WAITING" });
}

// Packs loaded before the worker controlled the page (first visit) go into its cache for offline use
export async function cachePacks(paths) {
  if (!("serviceWorker" in navigator)) return;
  const reg = await navigator.serviceWorker.ready;
  reg.active?.postMessage({ type: "CACHE_PACKS", paths });
}
