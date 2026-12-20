# Ergebnis – Session 2026-12-20-46-satzbauer-wortkacheln – Satzbauer (Wortkacheln)

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check` grün (367/367 Tests, 8/8 Packs, App-Shell 104,6/150,0 KB gzip) · `e2e-smoke.mjs` grün (hell/dunkel, axe, kein Overflow, Konsole sauber)

## Kurzfassung
Erste Hälfte von Phase 6 Priority 2 Punkt 1 umgesetzt: Die neue Übung **Satzbauer (Wortkacheln)** baut Beispielsätze (`example`) aus gemischten Wortkacheln nach, erreichbar über eine neue Einstiegskarte auf `#/practice`. Die zweite Hälfte („Paare zuordnen / Matching pairs“) folgt in der nächsten Session.

## Geändert
- `src/core/exercises/sentence-builder.js` – reine Logik (`tokenizeSentence`, `shuffleTiles`, `canBuildSentence`, `sentenceRound`, `gradeSentence`)
- `test/core/sentence-builder.test.mjs` – 5 Unit-Tests für Tokenisierung, Shuffling, Filter, Runde und Grading
- `src/ui/views/practice/sentence-builder.js` – Übungsansicht mit Wortbank, Antwortzeile, Ghost-Slots, `Backspace`-Undo, `✓`/`✗`-Bewertung und Fokusführung
- `src/ui/views/practice.js` – Einstiegskarte `#sentence` eingebunden
- `src/styles/base.css` – Styles für Kacheln (Touch-Targets ≥ 44 px, stabile Ghost-Slots ohne Layout-Shift, Outline-Verdicts)
- `packs/ui/en.yaml`, `packs/ui/de.yaml` – `sentence.*`-Texte ergänzt, beide auf `1.46.0` gehoben
- `scripts/agent/e2e-smoke.mjs` – kompletter Satzbauer-Flow inkl. axe-core hell/dunkel
- `docs/ARCHITECTURE.md` – §8 und Entscheidung D97 ergänzt
- `CHANGELOG.md` – Eintrag unter `[Unreleased]` → `Added`

## Entscheidungen
- Satzzeichen-Bereinigung mit Unicode-Property-Escapes (`\p{P}\p{S}`), Apostrophe/Bindestriche im Wortinneren (`c'est`, `aujourd'hui`, `peut-être`) und Original-Großschreibung bleiben erhalten; Grading vergleicht die gewählten Token-Strings (doppelte Wörter austauschbar), Lösung zeigt den vollständigen Satz → ARCHITECTURE §18 D97
- Filter auf 3–12 Wörter mit ≥ 2 verschiedenen Wörtern und Übersetzung in `from`, damit keine trivialen oder unmöglichen Sätze erscheinen

## Offen
- Zweite Hälfte von Phase 6 Priority 2 Punkt 1: **Paare zuordnen (Matching pairs)** (deshalb bleibt die kombinierte Checkbox in `docs/ROADMAP.md` noch offen)

## Nächster Schritt
**Paare zuordnen (Matching pairs)** als zweite Übung von Phase 6 Priority 2 Punkt 1 implementieren (Core-Logik, UI unter `src/ui/views/practice/`, UI-Keys `en`/`de`, E2E-Flow) und danach die kombinierte Checkbox in `docs/ROADMAP.md` abhaken.

## Hinweise für die nächste Session
- Keine neuen wiederverwendbaren Skripte angelegt.
- `node scripts/agent/license-header.mjs --fix` nach neuen `src/`-Dateien nicht vergessen (hier 0 fehlend).
- `npm run format` (Biome) war sauber (0 neue Warnungen).
- Vor `e2e-smoke.mjs` immer `npm run build` ausführen.
- `docs/ROADMAP.md` erst abhaken, wenn auch „Paare zuordnen“ fertig ist.
