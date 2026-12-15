// Design tokens → CSS text (ARCHITECTURE §5.4, D15). Pure. Only values that match the schema patterns
// are written; anything else is dropped, so no pack string can ever reach CSS.

const COLOR = /^#[0-9a-f]{6}$/;
// Token name in the pack → custom property on the page
const COLORS = {
  bg: "--bg",
  surface: "--surface",
  ink: "--ink",
  muted: "--muted",
  line: "--line",
  accent: "--accent",
  onAccent: "--on-accent",
  button: "--button",
  onButton: "--on-button",
  cardBack: "--card-back",
};
// Shadows are built from the design's own ink color, so base.css stays free of raw colors
const SHADOWS = {
  hard: "0 4px 0 var(--ink)",
  soft: "0 2px 12px color-mix(in srgb, var(--ink) 18%, transparent)",
  none: "none",
};

function colorDecls(colors = {}) {
  return Object.entries(COLORS)
    .filter(([name]) => typeof colors[name] === "string" && COLOR.test(colors[name]))
    .map(([name, prop]) => `${prop}:${colors[name]};`)
    .join("");
}

// tokens { light, dark, radius, shadow } → ":root{…}" + the dark values for the system theme
// (unless data-theme="light" forces light) and for data-theme="dark"
export function designCss(tokens = {}) {
  let shared = "";
  if (Number.isInteger(tokens.radius) && tokens.radius >= 0 && tokens.radius <= 32) {
    shared += `--radius:${tokens.radius}px;`;
  }
  if (Object.hasOwn(SHADOWS, tokens.shadow)) shared += `--shadow:${SHADOWS[tokens.shadow]};`;
  const light = colorDecls(tokens.light);
  const dark = colorDecls(tokens.dark);
  let css = `:root{${light}${shared}}`;
  if (dark) {
    css += `@media (prefers-color-scheme: dark){:root:not([data-theme="light"]){${dark}}}`;
    css += `:root[data-theme="dark"]{${dark}}`;
  }
  return css;
}
