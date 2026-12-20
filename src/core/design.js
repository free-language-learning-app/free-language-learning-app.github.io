// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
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

// The family name the design font is registered under (FontFace); never a pack string (§5.4)
export const FONT_FAMILY = "flla-design";

// Compiled design → the font-weight descriptor of its font ("400", "200 1000"), or "normal". A variable
// font needs its range, or the browser fakes bold from the regular instance. Never another pack string.
export function fontWeight(design) {
  const value = design?.font?.weight;
  if (typeof value !== "string" || !/^[1-9][0-9]{0,3}( [1-9][0-9]{0,3})?$/.test(value)) return "normal";
  const [min, max = min] = value.split(" ").map(Number);
  return max <= 1000 && min <= max ? value : "normal";
}

// tokens { light, dark, radius, shadow } → ":root{…}" + the dark values for the system theme
// (unless data-theme="light" forces light) and for data-theme="dark".
// options.font: the design font is loaded, so it leads the stack; the system font stays the fallback.
export function designCss(tokens = {}, { font = false } = {}) {
  let shared = font ? `--font:"${FONT_FAMILY}",var(--font-system);` : "";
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

// Compiled asset urls (§5.6, D34): designs/<pack id>/<name>-<sha8>.<ext>, relative to packs/
const ASSET_URL = {
  mascot: /^designs\/[a-z0-9-]+\/[a-z0-9-]+-[0-9a-f]{8}\.svg$/,
  font: /^designs\/[a-z0-9-]+\/[a-z0-9-]+-[0-9a-f]{8}\.woff2$/,
};

// Compiled design + its registry entry → { mascot, font }: the registry asset ({ url, bytes, sha256 }) of each
// field, or null. Only urls of the right form that the registry lists count, so the page fetches nothing a
// pack string alone names, and every asset has a full SHA-256 to check against.
export function designAssets(design, entry) {
  const listed = new Map((entry?.assets ?? []).map((a) => [a.url, a]));
  const pick = (field) => {
    const url = design?.[field]?.url;
    return typeof url === "string" && ASSET_URL[field].test(url) ? (listed.get(url) ?? null) : null;
  };
  return { mascot: pick("mascot"), font: pick("font") };
}

// Cheers (right answer) or comfort (wrong answer) lines of a design, kind = "cheers" | "comfort" (D58).
// A design's own lists are in its target language and win; a design without one (default) may give
// lines per UI language in texts. An empty list means the caller shows the UI pack's line.
// fits = designFitsCourse(): a design made for another course keeps its UI-language lines but not its
// own lists, which are in that course's language (Spanish cheers in a French course, D91).
export function designPhrases(design, locale, kind, fits = true) {
  const own = design?.[kind];
  if (fits && Array.isArray(own) && own.length) return own;
  const local = (design?.texts?.[locale] ?? design?.texts?.en)?.[kind];
  return Array.isArray(local) ? local : [];
}

// A design names the courses it was made for (`for`); any design still works with any course (D46).
// No `for`, no course yet, or the course listed → its course-bound content applies.
export function designFitsCourse(design, courseId) {
  return !Array.isArray(design?.for) || !courseId || design.for.includes(courseId);
}

// The design's texts in the UI language. For a course it was not made for, level and rank names drop
// out ("Hola" as A1 of a French course, D91): the UI pack's names take over; mascot lines stay.
export function designTextsFor(design, locale, fits = true) {
  const texts = design?.texts?.[locale] ?? design?.texts?.en ?? {};
  if (fits) return texts;
  const { levels, ranks, ...rest } = texts;
  return rest;
}

// One line of a list, random = () => [0, 1) is passed in so tests can fix it; undefined for an empty list
export function pickPhrase(list, random) {
  return list.length ? list[Math.min(list.length - 1, Math.floor(random() * list.length))] : undefined;
}

// Confetti at the end of a learning session (§5.4): `count` pieces drawn from the design's symbols, each
// with a start position across the screen (x, 0–100 %), a start delay (s) and a sideways drift (-1…1).
// random = () => [0, 1) is passed in so tests can fix it. No symbols → no confetti.
export function confettiPieces(symbols, count, random) {
  const list = Array.isArray(symbols) ? symbols.filter((s) => typeof s === "string" && s !== "") : [];
  if (!list.length || count <= 0) return [];
  return Array.from({ length: count }, (_, i) => ({
    symbol: list[i % list.length],
    x: Math.round(random() * 1000) / 10,
    delay: Math.round(random() * 60) / 100,
    drift: Math.round((random() * 2 - 1) * 100) / 100,
  }));
}
