// Learner settings (ARCHITECTURE §7: store `settings`, key `me`). Only the settings the app uses so far;
// more fields come with their features. Stored data may be old or edited by hand, so every read is
// normalized: unknown keys are dropped, invalid values fall back to the default.
const KEY = "me";
const THEMES = ["system", "light", "dark"];
// BCP 47-ish, as UI pack ids: "en", "pt-BR", "zh-Hant"
const LOCALE = /^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$/;

// installed: the learner said the app is installed (browsers that cannot report it, §13)
export const DEFAULT_SETTINGS = Object.freeze({ theme: "system", uiLocale: null, installed: false });

const VALID = {
  theme: (v) => THEMES.includes(v),
  uiLocale: (v) => v === null || (typeof v === "string" && LOCALE.test(v)),
  installed: (v) => typeof v === "boolean",
};

export function normalizeSettings(raw) {
  const source = raw && typeof raw === "object" ? raw : {};
  const out = {};
  for (const [key, fallback] of Object.entries(DEFAULT_SETTINGS)) {
    out[key] = Object.hasOwn(source, key) && VALID[key](source[key]) ? source[key] : fallback;
  }
  return out;
}

export async function loadSettings(storage) {
  return normalizeSettings(await storage.get("settings", KEY));
}

// Saves the normalized settings and returns them; other keys of `settings` are not stored
export async function saveSettings(storage, settings) {
  const clean = normalizeSettings(settings);
  await storage.put("settings", KEY, clean);
  return clean;
}
