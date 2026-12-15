# Ergebnis – Session 2026-12-15-05-build-skript – Build-Script und Größenprüfung

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check`: grün, 21 Tests, Build + SBOM + Budgets ✓

## Kurzfassung
`npm run build` baut `src/` deterministisch nach `_site/`, stempelt `VERSION` und die Precache-Liste in `sw.js`,
schreibt die SBOM und prüft die Budgets aus §15. `npm run size` prüft die Budgets einzeln; `check` = Tests + Build.

## Geändert
- `scripts/build/build.mjs` – src/ → `_site/`, sw.js-Stempel, ruft `sbom.mjs --root _site` und `check-size.mjs` (`--no-size`)
- `scripts/build/check-size.mjs` – Budgets §15, gzip Stufe 9, `--root` (Standard `_site`)
- `scripts/lib/build.mjs`, `scripts/lib/size.mjs` – reine Logik; `test/scripts/build.test.mjs` (6 Tests)
- `package.json` – Scripts `build`, `size`; `check` = `npm test && npm run build`
- `scripts/INDEX.md`, `docs/ROADMAP.md`, `docs/ARCHITECTURE.md` §18 D22

## Entscheidungen
- sw.js wird nur in zwei markierten Zeilen gestempelt (`// @build:version`, `// @build:precache`) → D22
- `VERSION` = 16 Hex-Zeichen SHA-256 über alle src-Datei-Hashes (inkl. ungestempeltem sw.js)
- Precache ohne `sw.js`, `sbom.cdx.json`, `packs/` (Packs cachen eigen, §5.7); der `en`-UI-Pack kommt mit Phase 2 dazu
- Erstbesuch-Budget (250 KB) nicht eigens geprüft: Summe der Einzelbudgets (§15)
- Pack-Budgets schon drin (gruppiert nach Pack-ID aus `packs/<kind>/<id>-<sha8>.json` und `<id>/…`), greifen ab Phase 2

## Offen
- Noch kein `src/sw.js`: Build meldet „VERSION not stamped“. Wer sw.js anlegt, braucht die beiden Marker-Zeilen.
- Pack-Kompilierung, Registry, Icons im Build: Phase 2.

## Nächster Schritt
Biome (Lint + Format, Verbot von `innerHTML` & Co.), `lint` in `npm run check`.

## Hinweise für die nächste Session
- Determinismus geprüft: zweimal bauen, `find _site -type f -exec shasum -a 256 {} + | sort | shasum` gleich.
- `npm run -s build` hält die Ausgabe kurz. Build löscht `_site/` vollständig.
- Neue Budget-Regel: Eintrag in `BUDGETS` (`scripts/lib/size.mjs`) + Test, kein Sonderfall im Script.
