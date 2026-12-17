# Ergebnis – Session 2026-12-17-03 – Tagesziel wählbar

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check`: grün, 313 Tests (2 alte Biome-Warnungen in `test/scripts/build.test.mjs`); E2E nicht gelaufen (kein Chrome im PATH)

## Kurzfassung
Das Tagesziel ist jetzt eine Einstellung: `settings.dailyGoal` ∈ 20/50/100/150 XP (Default 50 = `DAILY_GOAL`).
Auswahl in Einstellungen (Locker/Normal/Ehrgeizig/Intensiv · n XP); Bonus, Lernkarte und Rundenende nutzen den gewählten Wert.

## Geändert
- `src/core/gamification.js` – `DAILY_GOALS` (erlaubte Werte)
- `src/core/settings.js` – `dailyGoal` in `DEFAULT_SETTINGS` + Validierung (nur Werte aus `DAILY_GOALS`)
- `src/core/learner-store.js` – `recordExercise`/`recordResultChange` nehmen `goal` als letzten Parameter
- `src/ui/goal.js` – `goalLine(t, day, goal)`
- `src/ui/views/{course,flashcards,test}.js` – reichen `ctx.settings.dailyGoal` durch
- `src/ui/views/index.js` – `goalField` (Select `#daily-goal`) in Einstellungen
- `packs/ui/en.yaml`, `de.yaml` – Keys `settings.dailyGoal`, `settings.dailyGoalOption`, `settings.goal20…150`; 1.20.0
- `test/core/gamification.test.mjs`, `storage.test.mjs` – gewähltes Ziel, Validierung

## Entscheidungen
- Feste Stufen statt freier Zahl – kein Eingabefeld zu validieren, Werte passen zu ~½/1/2/3 Runden. Keine neue D-Nummer (Erweiterung von D62; §7 nennt `dailyGoal` schon).
- Ziel ändern am selben Tag: `goalReached` bleibt wahr (D62: geht nie zurück); ein höheres Ziel gilt erst ab morgen spürbar.

## Offen
- E2E/Screenshot der Einstellungen nicht gelaufen (kein Browser).

## Nächster Schritt
Abzeichen (`core/badges.js`, datengetrieben) – siehe STATUS Nr. 2.

## Hinweise für die nächste Session
- Ziel immer als Parameter durchreichen (`ctx.settings.dailyGoal`), core bleibt ohne Settings-Import außer `settings.js` → `gamification.js`.
- Neue Zielstufe: nur `DAILY_GOALS` + Key `settings.goal<n>` in en/de.
- Ohne Chrome: `export CHROME=$(ls ~/.cache/ms-playwright/chromium-1148/chrome-linux/chrome)` – hier war der Pfad nicht da.
