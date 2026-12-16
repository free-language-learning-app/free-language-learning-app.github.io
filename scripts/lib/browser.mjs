// Finds a Chromium-based browser for headless checks (render-svg, e2e-sw). CHROME overrides the list.
import { existsSync } from "node:fs";

export const BROWSER_PATHS = [
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
  "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
  "/usr/bin/microsoft-edge",
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
];

// → absolute path or null
export function findBrowser(env = process.env, exists = existsSync) {
  return [env.CHROME, ...BROWSER_PATHS].find((path) => path && exists(path)) ?? null;
}
