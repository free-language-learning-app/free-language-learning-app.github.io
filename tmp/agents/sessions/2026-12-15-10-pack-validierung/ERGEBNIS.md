# Ergebnis – Session 2026-12-15-10-pack-validierung – Pack-Validierung

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check` grün, 51 Tests (12 neu)

## Kurzfassung
`npm run validate` prüft alle Packs unter `packs/`: erst Schema (`schemas.mjs`), dann semantisch über die
pure `lib/packs.mjs`. Läuft in `check` zwischen Tests und Build. Der Validator hat gleich einen Doku-Fehler gefunden.

## Geändert
- `scripts/lib/packs.mjs` – neu: Kontrast (WCAG), Kategorie-Dateien, Karten-Ids/retired/`/`-Warnung, Pack-Beziehungen, Platzhalter, Design-Größen
- `scripts/build/validate-packs.mjs` – neu: CLI, läuft über languages/addons/designs/ui, `--root`, Exit 1 bei Fehlern
- `test/scripts/packs.test.mjs` – neu: Lib-Tests + CLI auf temporärem Baum aus den Fixtures
- `package.json` – `validate`, `check` = lint + test + validate + build
- `docs/ARCHITECTURE.md` §5.4 + `test/fixtures/packs/design.yaml` – dunkles `accent` `#e8394a` → `#d93044` (weiß darauf nur 4,1:1)
- `scripts/INDEX.md`, `docs/ROADMAP.md`

## Entscheidungen
- Ordner-/Dateiname = Pack-Id (`languages/<id>/`, `ui/<id>.yaml`), Kategorie-Datei = Kategorie-Id – eindeutige Pfade für den Compiler
- Plural-Platzhalter werden als Menge über alle Formen verglichen: `one: "Ein Tag"` ohne `{count}` ist erlaubt
- Sprache verweist auf nicht vorhandenes Design = Fehler; Design-`for` mit unbekannter Sprache = nur Warnung
- Leerer/fehlender `packs/`-Ordner ist gültig (0 Packs)

## Offen
- Basis-Branch-Diff (entfernte Karten-Ids brauchen `retired`, geänderter Pack hebt `version`) → ROADMAP Phase 2
- gzip-Budgets kompilierter Packs (§15) gehören zum Build-Schritt „Compile“, nicht hierher
- Grammatik-Dateien (`grammar/`) werden ignoriert, bis es ein Schema gibt

## Nächster Schritt
Erste echte Packs: `ui/en`, `designs/default` (Logo-Farben), kleines `languages/es` – `npm run validate` prüft sie.

## Hinweise für die nächste Session
- Packs mit Schema-Fehlern gehen nicht in die Beziehungsprüfung → Folgefehler (z. B. „extends unknown language“) sind möglich, erst Schema reparieren.
- Kontrast-Kandidaten schnell testen: `node -e 'import("./scripts/lib/packs.mjs").then(m=>console.log(m.contrastRatio("#ffffff","#d93044")))'`
- `designs/default` braucht 10 Pflicht-Farben je Schema; vorher Kontrast prüfen, sonst schlägt `check` fehl.
