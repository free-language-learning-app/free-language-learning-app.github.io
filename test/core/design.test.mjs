// Tests for src/core/design.js and src/core/packs.js (ARCHITECTURE §5.4, §5.7).
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  confettiPieces,
  designAssets,
  designCss,
  designFitsCourse,
  designPhrases,
  designTextsFor,
  fontWeight,
  pickPhrase,
} from "../../src/core/design.js";
import { compareVersions, findPack, isCompatible, packsOfKind, toHex } from "../../src/core/packs.js";
import { routeName } from "../../src/ui/router.js";

test("designCss writes light, system dark and forced dark", () => {
  const css = designCss({
    light: { bg: "#ffffff", onAccent: "#000000" },
    dark: { bg: "#000000" },
    radius: 8,
    shadow: "none",
  });
  assert.equal(
    css,
    ":root{--bg:#ffffff;--on-accent:#000000;--radius:8px;--shadow:none;}" +
      '@media (prefers-color-scheme: dark){:root:not([data-theme="light"]){--bg:#000000;}}' +
      ':root[data-theme="dark"]{--bg:#000000;}',
  );
});

test("designCss drops everything that is not a schema value", () => {
  const css = designCss({
    light: { bg: "red;}body{background:url(https://x)", ink: "#FFFFFF", evil: "#000000", accent: "#0f766e" },
    radius: "8px",
    shadow: "0 0 0 red",
  });
  assert.equal(css, ":root{--accent:#0f766e;}");
  assert.equal(designCss(), ":root{}");
  assert.equal(designCss({ radius: 33 }), ":root{}");
});

test("compareVersions and isCompatible", () => {
  assert.ok(compareVersions("1.10.0", "1.9.3") > 0);
  assert.equal(compareVersions("0.1.0", "0.1.0-rc.1"), 0);
  assert.ok(compareVersions("0.0.9", "0.1.0") < 0);
  assert.equal(isCompatible({ minApp: "0.1.0" }, "0.1.0"), true);
  assert.equal(isCompatible({ minApp: "0.2.0" }, "0.1.5"), false);
});

test("registry lookups by kind and id", () => {
  const registry = {
    packs: [
      { kind: "ui", id: "en" },
      { kind: "design", id: "en" },
      { kind: "ui", id: "de" },
    ],
  };
  assert.deepEqual(
    packsOfKind(registry, "ui").map((p) => p.id),
    ["en", "de"],
  );
  assert.equal(findPack(registry, "design", "en").kind, "design");
  assert.equal(findPack(registry, "language", "es"), null);
  assert.deepEqual(packsOfKind(null, "ui"), []);
});

test("toHex and routeName", () => {
  assert.equal(toHex(new Uint8Array([0, 15, 255]).buffer), "000fff");
  assert.equal(routeName(""), "learn");
  assert.equal(routeName("#/"), "learn");
  assert.equal(routeName("#/settings"), "settings");
  assert.equal(routeName("#/learn/es?x=1"), "learn");
});

test("designCss puts the loaded design font before the system font", () => {
  assert.equal(designCss({}, { font: true }), ':root{--font:"flla-design",var(--font-system);}');
});

test("designAssets takes only well-formed urls that the registry lists", () => {
  const mascot = { url: "designs/es/mascot-0123abcd.svg", bytes: 10, sha256: "a".repeat(64) };
  const font = { url: "designs/es/nunito-89abcdef.woff2", bytes: 20, sha256: "b".repeat(64) };
  const entry = { assets: [mascot, font] };
  const design = { mascot: { url: mascot.url }, font: { url: font.url, family: "Nunito" } };
  assert.deepEqual(designAssets(design, entry), { mascot, font });
  // swapped fields, unlisted or foreign urls → nothing
  assert.deepEqual(designAssets({ mascot: { url: font.url }, font: { url: mascot.url } }, entry), {
    mascot: null,
    font: null,
  });
  const evil = { url: "https://x.example/mascot-0123abcd.svg" };
  assert.deepEqual(designAssets({ mascot: evil }, { assets: [evil] }), { mascot: null, font: null });
  assert.deepEqual(designAssets(design, { assets: [] }), { mascot: null, font: null });
  assert.deepEqual(designAssets(null, undefined), { mascot: null, font: null });
});

test("fontWeight: a single weight or a range up to 1000, else normal", () => {
  assert.equal(fontWeight({ font: { weight: "200 1000" } }), "200 1000");
  assert.equal(fontWeight({ font: { weight: "400" } }), "400");
  assert.equal(fontWeight({ font: {} }), "normal");
  assert.equal(fontWeight(null), "normal");
  for (const bad of ["700 400", "100 2000", "bold", "400;}", 400, "0400"]) {
    assert.equal(fontWeight({ font: { weight: bad } }), "normal", String(bad));
  }
});

test("designPhrases: own lists win, then the UI language, then en, else empty", () => {
  const texts = { de: { cheers: ["Super!"] }, en: { cheers: ["Nice!"], comfort: ["Oops!"] } };
  assert.deepEqual(designPhrases({ cheers: ["¡Olé!"], texts }, "de", "cheers"), ["¡Olé!"]);
  assert.deepEqual(designPhrases({ cheers: [], texts }, "de", "cheers"), ["Super!"]);
  assert.deepEqual(designPhrases({ texts }, "fr", "cheers"), ["Nice!"]);
  // de exists but has no comfort: no mixing in en lines for a German learner
  assert.deepEqual(designPhrases({ texts }, "de", "comfort"), []);
  assert.deepEqual(designPhrases({ texts: { de: { comfort: "Na?" } } }, "de", "comfort"), []);
  assert.deepEqual(designPhrases(null, "de", "cheers"), []);
});

test("pickPhrase takes the line the random number points at", () => {
  assert.equal(
    pickPhrase(["a", "b", "c"], () => 0),
    "a",
  );
  assert.equal(
    pickPhrase(["a", "b", "c"], () => 0.5),
    "b",
  );
  assert.equal(
    pickPhrase(["a", "b", "c"], () => 0.9999999999999999),
    "c",
  );
  assert.equal(
    pickPhrase([], () => 0),
    undefined,
  );
});

test("confettiPieces: cycles through the symbols with fixed random values", () => {
  const pieces = confettiPieces(["🎉", "⭐"], 3, () => 0.5);
  assert.deepEqual(
    pieces.map((p) => p.symbol),
    ["🎉", "⭐", "🎉"],
  );
  assert.deepEqual(pieces[0], { symbol: "🎉", x: 50, delay: 0.3, drift: 0 });
  const edge = confettiPieces(["✨"], 1, () => 0)[0];
  assert.deepEqual(edge, { symbol: "✨", x: 0, delay: 0, drift: -1 });
});

test("confettiPieces: no symbols or no count → nothing", () => {
  assert.deepEqual(confettiPieces(undefined, 5, Math.random), []);
  assert.deepEqual(confettiPieces([], 5, Math.random), []);
  assert.deepEqual(confettiPieces([""], 5, Math.random), []);
  assert.deepEqual(confettiPieces(["🎉"], 0, Math.random), []);
});

test("designFitsCourse: without `for` or course every course fits, else only the listed ones (D91)", () => {
  assert.equal(designFitsCourse({}, "fr"), true);
  assert.equal(designFitsCourse({ for: ["es"] }, null), true);
  assert.equal(designFitsCourse({ for: ["es"] }, "es"), true);
  assert.equal(designFitsCourse({ for: ["es"] }, "fr"), false);
  assert.equal(designFitsCourse(null, "fr"), true);
});

test("a design made for another course drops level and rank names and its own phrase lists (D91)", () => {
  const design = {
    for: ["es"],
    cheers: ["¡Olé!"],
    texts: { en: { levels: { A1: "Hola" }, ranks: ["Tapas Tourist"], empty: "Siesta.", cheers: ["Nice!"] } },
  };
  assert.deepEqual(designTextsFor(design, "de"), design.texts.en);
  assert.deepEqual(designTextsFor(design, "en", false), { empty: "Siesta.", cheers: ["Nice!"] });
  assert.deepEqual(designPhrases(design, "en", "cheers"), ["¡Olé!"]);
  assert.deepEqual(designPhrases(design, "en", "cheers", false), ["Nice!"]);
  assert.deepEqual(designTextsFor(null, "en", false), {});
});
