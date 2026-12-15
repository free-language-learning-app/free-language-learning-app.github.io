// Design and theme on the page (ARCHITECTURE §5.4, §10, D15). The design's tokens become one constructed
// stylesheet (CSSOM, allowed by style-src 'self'); the system theme switches through CSS alone.
import { designCss } from "../core/design.js";

let sheet = null;

export function applyDesign(tokens) {
  // Without constructable stylesheets the defaults from styles/tokens.css stay in place
  if (!("adoptedStyleSheets" in document) || typeof CSSStyleSheet !== "function") return;
  sheet ??= new CSSStyleSheet();
  sheet.replaceSync(designCss(tokens));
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
