# Ergebnis – Session 2026-12-17-02 – Gamification: Tagesziel + XP

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check` grün (Lint, alle Tests, Validate, Build, Budgets); E2E `e2e-swipe`, `e2e-confetti`, `e2e-topics` grün

## Kurzfassung
Jede Bewertung bringt jetzt XP (Tipp-Test richtig +10, fast +5, falsch +2; Karteikarte „gewusst“ +10, „nicht gewusst“ +2). Tagesziel 50 XP, beim Erreichen einmalig +20 und `goalReached`. Lernkarte und Rundenende zeigen „Tagesziel: x / 50 XP“ bzw. „Tagesziel geschafft · heute x XP“, erst ab der ersten XP des Tages.

## Geändert
- `src/core/gamification.js` – `XP`, `GOAL_BONUS`, `DAILY_GOAL`, `addExercise(raw, result, goal)`, `changeResult`, `goalInfo`
- `src/core/learner-store.js` – `recordExercise(storage, now, result)` gibt den Tag zurück, `recordResultChange`, `loadDay`; Schreibschlange je Storage (`updateDay`)
- `src/ui/goal.js` (neu) – `goalLine(t, day)` für Lernkarte und Rundenende
- `src/ui/views/course.js`, `flashcards.js`, `test.js` – Ergebnis an `recordExercise`, Ziel-Zeile; „Ich hatte recht“ → nur XP-Differenz
- `packs/ui/en.yaml`, `de.yaml` 1.19.0 – `progress.goal`, `progress.goalReached`
- `test/core/gamification.test.mjs` – XP, Bonus einmalig, Korrektur, Schreibschlange
- `docs/ARCHITECTURE.md` – D62

## Entscheidungen
- Keine Migration: `days` kannte `xp`/`goalReached` schon (normalizeDay) → D62
- Karteikarten bringen echte XP trotz Selbstbewertung (keine Rangliste, nichts zu betrügen) → D62
- Schreibzugriffe auf `days` seriell, sonst gehen XP schneller Bewertungen verloren → D62
- Kein Toast beim Erreichen des Ziels; Zeile erst ab erster XP (kein Drängeln)

## Offen
- Tagesziel ist eine Konstante (50 XP); Einstellung `dailyGoal` (Settings + Auswahl) fehlt noch
- Ziel-Zeile nicht per Screenshot geprüft (nur Unit-Tests + bestehende E2E)

## Nächster Schritt
`settings.dailyGoal` (z. B. 20/50/100 XP) in Settings, dann Abzeichen (`core/badges.js`).

## Hinweise für die nächste Session
- XP-Werte nur in `core/gamification.js`; UI ruft `recordExercise(storage, now, "right"|"almost"|"wrong")`
- `freezeUsed` aus §7 wird von `normalizeDay` verworfen (bisher ungenutzt, Serie wird berechnet)
- Rundenende hängt die Ziel-Zeile an, sobald der letzte `days`-Schreibvorgang fertig ist (`lastDay`-Promise)
