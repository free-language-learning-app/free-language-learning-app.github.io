# Ergebnis – Session 2026-12-17-08 – Ereignis-Abzeichen

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check`: grün (Lint, 330+ Tests, 7 Packs gültig, Budgets ok; Shell 55,6/60 KB)

## Kurzfassung
Drei Ereignis-Abzeichen: Nachteule (Übung 22–4:59 Uhr), Frühaufsteher (5–6:59 Uhr), Fehlerfrei (Test ≥ 5 Karten, alles richtig). Gezählt über neue Zähler `night`, `early`, `perfectTests` im `days`-Record; `badgeStats` summiert sie über alle Tage.

## Geändert
- `src/core/gamification.js` – Felder in `normalizeDay`, `timeOfDay`, `isPerfectTest`, `addPerfectTest`, `addExercise(…, hour)`
- `src/core/learner-store.js` – `recordExercise` gibt `now.getHours()` weiter, neu `recordPerfectTest`
- `src/core/badges.js` – 3 Zeilen in `BADGES`, `badgeStats(…, days)` summiert Ereignis-Zähler
- `src/ui/views/course.js` – `days` an `badgeStats`; `src/ui/views/test.js` – `recordPerfectTest` in `finish()` (auch im Ruhemodus)
- `packs/ui/en.yaml`, `de.yaml` – Keys `badge.nightOwl/earlyBird/perfectTest.*`, Version 1.25.0
- Tests: `test/core/gamification.test.mjs`, `test/core/badges.test.mjs` (deepEqual erweitert, 5 neue Tests)
- `docs/ARCHITECTURE.md` §18 D67, `CHANGELOG.md`, `docs/ROADMAP.md`

## Entscheidungen
- Nur Stunden-Zähler, keine Zeitstempel (Datensparsamkeit), Berechnung beim Lesen wie D60 → D67
- Perfekter Test ab 5 Karten, gezählt nach „Ich hatte recht“-Korrekturen (Endstand der `tally`)

## Offen
- Kein E2E für die Abzeichen-Anzeige (UI unverändert, nur neue Zeilen in `BADGES`)

## Nächster Schritt
STATUS Nr. 1 (Ränge / Sticker-Album / Feiern) oder Nr. 2 nach Zustimmung.

## Hinweise für die nächste Session
- Neuer Ereignis-Zähler = Feld in `normalizeDay` + Schlüssel in `events` von `badgeStats` + Zeile in `BADGES`.
- Uhrzeit-abhängige Logik: Stunde als Parameter (`hour`), nie `new Date()` in core.
- Nach Python-/sed-Edits an Tests: `npx biome check --write src test` (Format-Fehler sonst in `check`).
