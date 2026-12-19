// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Which way to install the app on this browser (ARCHITECTURE §13). Pure: the UI passes in what the
// browser tells it. Browsers with beforeinstallprompt install in one tap; Safari and Firefox on Android
// can only install by hand, so they get a guided sheet. User-agent sniffing is a guess, so every
// unknown browser gets "none": better no button than a sheet with wrong steps.
//
// → "none" | "prompt" | "ios" | "macos" | "firefox-android" | "firefox-windows" | "firefox-desktop"
//   ios: Share → Add to Home Screen · macos: File → Add to Dock · firefox-android: menu → Install
//   firefox-windows: web apps button in the address bar (Firefox 143+, built in only on Windows)
//   firefox-desktop: cannot install (macOS, Linux, older Windows); a hint that the app works offline in a tab
export function installMethod({
  ua = "",
  maxTouchPoints = 0,
  standalone = false,
  installed = false,
  detected = false,
  canPrompt = false,
}) {
  // detected: the browser itself confirmed the install in this session (appinstalled, an accepted
  // prompt, getInstalledRelatedApps). Chrome on Android may still fire beforeinstallprompt then.
  if (standalone || detected) return "none";
  // beforeinstallprompt means the browser knows the app is not installed: it beats a saved "installed",
  // which goes stale after an uninstall (installed app and browser tab share storage on Android)
  if (canPrompt) return "prompt";
  if (installed) return "none";
  // iPadOS 13+ reports itself as a Mac; only the touch screen tells them apart
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && maxTouchPoints > 1);
  if (ios) {
    // Other iOS browsers have "Add to Home Screen" in their share menu only from iOS 16.4
    const otherBrowser = /CriOS|FxiOS|EdgiOS|OPiOS/.test(ua);
    return !otherBrowser || iosAtLeast(ua, 16, 4) ? "ios" : "none";
  }
  const firefox = /Firefox\/(\d+)/.exec(ua);
  if (firefox) {
    if (/Android/.test(ua)) return "firefox-android";
    // Store installs only got web apps in 150; the UA can't tell them apart, so 143 is a guess that
    // fails soft: the steps then name a button the learner doesn't see, the app still works in the tab
    return /Windows/.test(ua) && Number(firefox[1]) >= 143 ? "firefox-windows" : "firefox-desktop";
  }
  // Safari on macOS: "Version/17.x Safari/…" without any Chromium token
  const safariMac = /Macintosh/.test(ua) && /Safari\//.test(ua) && !/Chrome|Chromium|Edg\//.test(ua);
  if (safariMac && Number(/Version\/(\d+)/.exec(ua)?.[1] ?? 0) >= 17) return "macos";
  return "none";
}

// "OS 16_4_1 like Mac OS X"; a UA without an iOS version (iPadOS as a Mac) counts as too old
function iosAtLeast(ua, major, minor) {
  const m = /OS (\d+)_(\d+)/.exec(ua);
  if (!m) return false;
  const [ma, mi] = [Number(m[1]), Number(m[2])];
  return ma > major || (ma === major && mi >= minor);
}

// Methods that really install (the header button); firefox-desktop only gets the hint in More
export const canInstall = (method) =>
  ["prompt", "ios", "macos", "firefox-android", "firefox-windows"].includes(method);
