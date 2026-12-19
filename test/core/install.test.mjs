// Tests for src/core/install.js (ARCHITECTURE §13).
import assert from "node:assert/strict";
import { test } from "node:test";
import { canInstall, installMethod } from "../../src/core/install.js";

const UA = {
  chromeAndroid:
    "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36",
  chromeMac:
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  safariIphone:
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1",
  chromeIphone163:
    "Mozilla/5.0 (iPhone; CPU iPhone OS 16_3 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/120.0 Mobile/15E148 Safari/604.1",
  chromeIphone170:
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/120.0 Mobile/15E148 Safari/604.1",
  safariMac17:
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Safari/605.1.15",
  safariMac16:
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.6 Safari/605.1.15",
  firefoxAndroid: "Mozilla/5.0 (Android 14; Mobile; rv:133.0) Gecko/133.0 Firefox/133.0",
  firefoxWindows: "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:143.0) Gecko/20100101 Firefox/143.0",
  firefoxWindowsOld: "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:142.0) Gecko/20100101 Firefox/142.0",
  firefoxMac: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:150.0) Gecko/20100101 Firefox/150.0",
  firefoxLinux: "Mozilla/5.0 (X11; Linux x86_64; rv:133.0) Gecko/20100101 Firefox/133.0",
};

test("installMethod: installed or standalone shows nothing", () => {
  assert.equal(installMethod({ ua: UA.safariIphone, standalone: true }), "none");
  assert.equal(installMethod({ ua: UA.safariIphone, installed: true }), "none");
});

test("installMethod: beforeinstallprompt beats a stale saved install", () => {
  assert.equal(installMethod({ ua: UA.chromeAndroid, canPrompt: true, installed: true }), "prompt");
});

test("installMethod: an install the browser confirmed beats beforeinstallprompt", () => {
  assert.equal(installMethod({ ua: UA.chromeAndroid, canPrompt: true, detected: true }), "none");
});

test("installMethod: beforeinstallprompt wins", () => {
  assert.equal(installMethod({ ua: UA.chromeAndroid, canPrompt: true }), "prompt");
  assert.equal(installMethod({ ua: UA.chromeMac, canPrompt: true }), "prompt");
  // Chromium without the event (criteria not met, already installed): no button
  assert.equal(installMethod({ ua: UA.chromeAndroid }), "none");
  assert.equal(installMethod({ ua: UA.chromeMac }), "none");
});

test("installMethod: iOS and iPadOS", () => {
  assert.equal(installMethod({ ua: UA.safariIphone }), "ios");
  assert.equal(installMethod({ ua: UA.chromeIphone163 }), "none");
  assert.equal(installMethod({ ua: UA.chromeIphone170 }), "ios");
  // iPadOS Safari looks like a Mac but has a touch screen
  assert.equal(installMethod({ ua: UA.safariMac17, maxTouchPoints: 5 }), "ios");
});

test("installMethod: Safari on macOS from 17", () => {
  assert.equal(installMethod({ ua: UA.safariMac17 }), "macos");
  assert.equal(installMethod({ ua: UA.safariMac16 }), "none");
});

test("installMethod: Firefox", () => {
  assert.equal(installMethod({ ua: UA.firefoxAndroid }), "firefox-android");
  assert.equal(installMethod({ ua: UA.firefoxLinux }), "firefox-desktop");
  // Web apps are built in only on Windows, from Firefox 143
  assert.equal(installMethod({ ua: UA.firefoxWindows }), "firefox-windows");
  assert.equal(installMethod({ ua: UA.firefoxWindowsOld }), "firefox-desktop");
  assert.equal(installMethod({ ua: UA.firefoxMac }), "firefox-desktop");
  assert.equal(installMethod({}), "none");
});

test("canInstall: only methods that really install", () => {
  assert.deepEqual(
    ["none", "prompt", "ios", "macos", "firefox-android", "firefox-windows", "firefox-desktop"].filter(
      canInstall,
    ),
    ["prompt", "ios", "macos", "firefox-android", "firefox-windows"],
  );
});
