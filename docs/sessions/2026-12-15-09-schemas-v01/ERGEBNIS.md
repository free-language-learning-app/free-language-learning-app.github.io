# Ergebnis – Session 2026-12-15-09-schemas-v01 – Schemas für v0.1

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check` grün (Lint, 39 Tests, Build)

## Kurzfassung
Es gibt jetzt JSON-Schemas (2020-12, als YAML) für alle Pack-Arten von v0.1 plus Kategorie und Registry.
Ein Lademodul kompiliert sie mit ajv. 11 neue Tests prüfen die Beispiele aus ARCHITECTURE §5 und typische Fehler.

## Geändert
- `schemas/defs.schema.yaml` – gemeinsame Bausteine: Header, Locale, kebab-Id, CEFR, Text (ohne `<>`/Zeilenumbruch), Antwort-Listen (D17), answerCheck, Lizenz-Allowlist, sources (nur https), retired
- `schemas/{language,addon,design,ui}-pack.schema.yaml`, `category.schema.yaml`, `registry.schema.yaml` (mit `assets[]`, Hash-URLs relativ)
- `scripts/build/schemas.mjs` – `loadSchemas()`, `validatorFor(ajv, kind)` → Fehlerzeilen `"/pfad: Meldung"`
- `test/scripts/schemas.test.mjs`, `test/fixtures/packs/*.yaml` (Kopien der §5-Beispiele)
- `package.json`/Lockfile – Dev-Abhängigkeiten `yaml` 2.9.1, `ajv` 8.20.0 (exakt)
- `biome.json` – `test/fixtures/packs` vom Formatieren ausgenommen
- `docs/ARCHITECTURE.md` – §3 ohne `ajv-formats`, D24; Design-/UI-Beispiel um `license`/`authors` ergänzt (Pflichtfelder)
- `scripts/INDEX.md` – Zeile für `build/schemas.mjs`

## Entscheidungen
- Relative `$ref` über Dateinamen statt absoluter `$id`, kein `ajv-formats`, `strictRequired` aus → ARCHITECTURE §18 D24
- Lizenz-Allowlist = Vorschlag aus Q3 (`CC-BY-SA-4.0`, `CC-BY-4.0`, `CC0-1.0`); ändert sich, wenn der Maintainer Q3 anders entscheidet
- Design: nur `tokens` Pflicht; font/mascot/cheers/texts optional schon im Schema (ein Design nur aus Tokens ist gültig)
- Farben nur `#rrggbb` klein; `radius` 0–32 px Ganzzahl; `retired` im pack.yaml/addon.yaml (nicht pro Kategorie)
- `name` braucht immer `en` (letzter Fallback)

## Offen
- Semantische Prüfungen (ID-Raum Sprache+Addon, `extends`, Kategorie-Dateien vorhanden, Karten-Ids eindeutig im Pack, Kontrast, Platzhalter gegen `en`, `/`-Warnung, SVG, Größen) → `validate-packs.mjs`
- Grammatik-Tabellen (§5.2) haben noch kein Schema (erst mit der Übung „Verbformen“)
- Soll Biome künftige `packs/**/*.yaml` formatieren? Es kürzt ausgerichtete Kommentare. Spätestens mit den ersten Packs entscheiden

## Nächster Schritt
`scripts/build/validate-packs.mjs` (`npm run validate`) auf `schemas.mjs` aufbauen; semantische Prüfungen als pure Funktionen in `lib/`.

## Hinweise für die nächste Session
- Biome 2.6 formatiert YAML. Regex-Patterns in Flow-Maps (`{ pattern: … }`) müssen gequotet sein, sonst Parse-Fehler bei `[`.
- ajv strict meckert über `required` an Maps → `strictRequired: false` ist Absicht.
- Fehler-Text-Tests matchen ajv-Meldungen (`must match pattern`, `must NOT have unevaluated properties (x)`).
- Kontrastprüfung braucht keine Abhängigkeit: WCAG-Formel selbst in `lib/` schreiben.
