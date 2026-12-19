# Ergebnis – Session 2026-12-15-06-biome-lint – Biome als Linter

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check`: grün (Lint 27 Dateien, 23/23 Tests, Build + SBOM + Budgets)

## Kurzfassung
`@biomejs/biome` 2.6.11 ist die erste Dev-Abhängigkeit (exakt gepinnt). `npm run lint` prüft JS/JSON auf Lint,
Format und Import-Reihenfolge; ein GritQL-Plugin verbietet DOM- und Code-Sinks. `check` = lint + test + build.
Bestehende Scripts und Tests sind einmalig formatiert (nur Formatierung, keine Logik).

## Geändert
- `package.json`, `package-lock.json` – devDependency Biome, Scripts `lint`, `format`, `check` erweitert
- `biome.json` – Formatter (2 Leerzeichen, doppelte Anführungszeichen, Breite 110), Preset `recommended`,
  `noGlobalEval`, Plugin; ignoriert `tmp/`, `_site/`, `docs/sessions/`, Lockfile, `**/*.md`
- `scripts/lint/no-dom-sinks.grit` – Verbot: `innerHTML`/`outerHTML`-Zuweisung, `insertAdjacentHTML`,
  `setHTMLUnsafe`, `createContextualFragment`, `document.write(ln)`, `(new) Function`, String-`setTimeout/Interval`
- `test/scripts/lint.test.mjs` – 2 Tests: alle 11 Sinks gemeldet, sicherer Code nicht
- `scripts/**/*.mjs`, `test/scripts/*.mjs` – von Biome formatiert, Imports sortiert
- `scripts/INDEX.md`, `docs/ROADMAP.md`, ARCHITECTURE §18 D23

## Entscheidungen
- Sink-Verbot als Biome-GritQL-Plugin statt ESLint – ein Binary, keine Plugin-Kette (→ ARCHITECTURE §18 D23)
- Markdown nicht von Biome formatieren – Biome 2.6 fügt Leerzeilen nach Überschriften ein und bricht
  Tabellen/Listen um; Doku bleibt handformatiert
- Linter-Preset über `"preset": "recommended"` (`"recommended": true` ist in 2.6 veraltet)

## Offen
- Nichts aus dieser Aufgabe. HTML/CSS-Lint folgt, sobald es `src/index.html` und Styles gibt.

## Nächster Schritt
STATUS Aufgabe 1: `.github/workflows/ci.yml` + `dependabot.yml` (CI ruft `npm run check`).

## Hinweise für die nächste Session
- `npm run format` repariert Format und Import-Reihenfolge; `npm run lint` nur prüfen.
- **Nie `biome check --write` ohne Markdown-Ausschluss** – hat einmal 18 .md-Dateien umgeschrieben
  (zurückgesetzt; ARCHITECTURE.md mit dem ungespeicherten Inhaltsverzeichnis des Maintainers per Blob-Hash geprüft).
- `biome lint --stdin-file-path` liefert **keine** Plugin-Diagnosen; Tests legen Probedateien im OS-Temp an und
  nutzen `--config-path`. In `tmp/` liegende Dateien ignoriert Biome (`.gitignore` + `files.includes`).
- `npm install --ignore-scripts` reicht: das Biome-Binary kommt als optionales Plattform-Paket ohne Postinstall.
- SBOM zählt jetzt 11 Dev-Pakete (Biome + Plattform-Binaries aus dem Lockfile).
