// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Design and theme on the page (ARCHITECTURE §5.4, §10, D15). The design's tokens become one constructed
// stylesheet (CSSOM, allowed by style-src 'self'); the system theme switches through CSS alone.
import { designCss, FONT_FAMILY } from "../core/design.js";

let sheet = null;
let face = null; // the design font in document.fonts, if any

// options.font: the design font is loaded (setDesignFont) and leads --font
export function applyDesign(tokens, { font = false } = {}) {
  // Without constructable stylesheets the defaults from styles/tokens.css stay in place
  if (!("adoptedStyleSheets" in document) || typeof CSSStyleSheet !== "function") return;
  sheet ??= new CSSStyleSheet();
  sheet.replaceSync(designCss(tokens, { font }));
  if (!document.adoptedStyleSheets.includes(sheet)) {
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
  }
}

// "system" | "light" | "dark" → data-theme on <html> (none = follow the system)
export function applyTheme(theme) {
  const root = document.documentElement;
  if (theme === "light" || theme === "dark") root.dataset.theme = theme;
  else delete root.dataset.theme;
}

// Verified font bytes (ui/packs.js loadAsset) → registered as FontFace; null removes the design font.
// A buffer source, never a url, so the hash check cannot be skipped (§5.4). → true when the font is usable.
// options.weight: the font-weight descriptor (core/design.js fontWeight), e.g. a variable font's range
export async function setDesignFont(buffer, { weight = "normal" } = {}) {
  if (face) document.fonts.delete(face);
  face = null;
  if (!buffer || typeof FontFace !== "function" || !document.fonts) return false;
  const next = new FontFace(FONT_FAMILY, buffer, { weight });
  await next.load(); // rejects on a broken font: the system font stays
  document.fonts.add(next);
  face = next;
  return true;
}
