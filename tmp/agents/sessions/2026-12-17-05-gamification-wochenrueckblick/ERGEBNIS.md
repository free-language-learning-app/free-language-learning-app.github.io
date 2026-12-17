# Ergebnis – Session 2026-12-17-05 – Gamification: Wochenrückblick

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check` grün (324 Tests, Lint, Validate, Build); `e2e-confetti` + `e2e-topics` grün; Screenshot 390 px geprüft

## Kurzfassung
Die Lernkarte zeigt einen zugeklappten Wochenrückblick („This week: 29 new words · 290 XP“) mit 7 Balken (XP je Tag, Tage mit Tagesziel in Akzentfarbe), gelernten Tagen, erreichten Zielen und einer Humorzeile in 3 Stufen. Neue Wörter werden ab jetzt als `newCards` im `days`-Record gezählt.

## Geändert
- `src/core/gamification.js` – `normalizeDay` mit `newCards`, `addExercise(…, isNew)`, `weekRecap(days, today)`, `RECAP_DAYS`
- `src/core/learner-store.js` – `recordExercise(…, isNew)`, `loadDays()` (Map), `activeDaysOf()`; `loadActiveDays` darauf aufgebaut
- `src/ui/views/flashcards.js`, `src/ui/views/test.js` – `isNew = !before?.seen` (Korrektur „I was right“ zählt nicht neu)
- `src/ui/views/course.js` – eine `days`-Lesung für Serie, Abzeichen, Tagesziel und Rückblick
- `src/ui/recap.js` (neu) – `recapBox(t, locale, recap)`
- `src/styles/base.css` – `.recap*`, Balkenhöhe in Stufen `recap-step-0…4`
- `packs/ui/en.yaml`, `de.yaml` – Keys `recap.*`, Version 1.22.0
- `test/core/gamification.test.mjs` – +4 Tests; ARCHITECTURE D64 + §9; CHANGELOG Unreleased; ROADMAP

## Entscheidungen
- Rollierende 7 Tage statt Kalenderwoche – kein Wochenstart je Locale, montags nicht leer (→ ARCHITECTURE §18 D64)
- Neue Wörter = erste Bewertung einer Karte, Zähler im `days`-Record (Fortschritt kennt kein Erstdatum)
- Balkenhöhe über CSS-Klassen statt Inline-Style – CSP

## Offen
- Alte Tage haben `newCards` 0: der Rückblick zählt neue Wörter erst ab dieser Version (gewollt, kein Nachrechnen)

## Nächster Schritt
Ruhemodus (§9 „calm mode“): Einstellung, die Serie/XP/Abzeichen/Rückblick/Konfetti ausblendet.

## Hinweise für die nächste Session
- Chrome fehlt im PATH → `export CHROME=$(ls ~/.cache/ms-playwright/chromium-1148/chrome-linux/chrome)` (steht in STATUS, zuerst lesen!)
- Weitere Tagesstatistik = Feld in `normalizeDay` + `addExercise`; bestehende `deepEqual`-Tests auf den Day-Record mitziehen
- Lernkarten-Daten: `course.js` liest `days` einmal via `loadDays`; nicht wieder einzeln `loadDay`/`loadActiveDays` aufrufen
- Eigene CDP-Einmal-Scripts: `send()` liefert `{ result }`; Aufräumen mit `await chrome.close()` + `server.kill()`, sonst bleiben Chrome/Server hängen
