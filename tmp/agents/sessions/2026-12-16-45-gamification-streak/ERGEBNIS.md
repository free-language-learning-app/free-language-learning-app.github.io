# Ergebnis – Session 2026-12-16-45 – Gamification: Lernserie (Streak)

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check` grün (2 Lint-Warnungen vorbestehend in `test/scripts/build.test.mjs`), `validate --base main` ok, `gamification.test.mjs` 10/10

## Kurzfassung
Die Lernkarte im Kurs zeigt jetzt „N Tage am Stück“ und gehaltenen Serienschutz. Jede Bewertung (Karteikarte, Test) zählt eine Übung im Store `days`; die Serie wird bei jedem Lesen daraus berechnet (D60).

## Geändert
- `src/core/gamification.js` (neu) – `streakInfo`, `normalizeDay`, `addExercise`; `FREEZE_EVERY` 7, `MAX_FREEZES` 2
- `src/core/learner-store.js` – `recordExercise(storage, now)`, `loadActiveDays(storage)`
- `src/ui/views/flashcards.js`, `test.js` – `recordExercise` bei jeder Bewertung („Ich hatte recht“ zählt nicht doppelt)
- `src/ui/views/course.js` – `streakLine` auf der Lernkarte (nur bei Serie > 0)
- `packs/ui/en.yaml`, `de.yaml` – Key `progress.freezes`, Version 1.16.0
- `test/core/gamification.test.mjs` (neu); ARCHITECTURE §18 D60; CHANGELOG; ROADMAP

## Entscheidungen
- Serie wird berechnet, nicht gespeichert – kein Drift, Backup-Import braucht keine Reparatur → D60
- Serie bricht erst am Tag nach dem verpassten Tag; heute noch nicht gelernt = kein Hinweis/keine Warnung (§9, kein Schuldgefühl)
- Ein Serienschutz deckt einen verpassten Tag; auch bei „gestern verpasst, heute offen“ wird er schon verbraucht
- Serie ist global (Store `days` hat keinen Kurs), nicht je Kurs

## Offen
- E2E nicht gelaufen: kein Chrome im PATH (`export CHROME=…` aus STATUS-Hinweisen nicht gesetzt). Anzeige nicht per Screenshot geprüft.
- XP, Tagesziel (`goalReached`), Abzeichen, Wochenrückblick, Ruhemodus, Spenden-Hinweis nach Meilenstein
- `test.right` nicht entfernt (Bump wäre fällig gewesen – nächstes Mal mitnehmen)

## Nächster Schritt
Wunsch des Maintainers: Kategorien für Karteikarten wählbar machen, danach Karte umdrehen wie in spanish-learning-app.

## Hinweise für die nächste Session
- Karte umdrehen: Vorbild `../spanish-learning-app/src/frontend-witzig/app.js` `baueKarte` (ganze Karte = Button, Klasse `umgedreht`) + CSS `rotateY`/`perspective` (Zeilen ~261–287 der CSS). Bei uns heute einmaliges Aufdecken über `reveal()` in `flashcards.js`; Swipe/Keyboard hängen an `flipped` → `e2e-swipe.mjs` danach laufen lassen.
- Kategorien: Kursübersicht listet sie in `course.js` `overview()`, nicht wählbar; §7 sieht `courses` „chosen categories“ vor. Kartenauswahl: `levelCards`/`selectSession` in `core/leitner.js`.
- Streak-Daten: `days`-Datensatz `{ xp, exercises, goalReached }`; `normalizeDay` verwirft Unbekanntes.
