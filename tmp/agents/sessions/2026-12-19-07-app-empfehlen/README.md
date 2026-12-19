# Session: App empfehlen (Reach R3)

Quelle: STATUS „Nächste Aufgaben“ 1 (weiter). Vorgänger: 2026-12-19-05-bekanntheit-plan.

## Ziel
- „App empfehlen“ mit `navigator.share`; ohne Share-API Kopieren in die Zwischenablage als Ersatz.
- Platzierung: About und Wochenrückblick (`ui/recap.js`).
- Keys in `packs/ui/en.yaml` (Referenz) und `de.yaml`, keine Literale im Code.
- Optional: eigenes Social-Bild 1200×630 statt `screenshots/learn-wide.png`.

## Plan
1. Logik in `src/core/` (rein, `now` übergeben) + `node:test` in `test/`, falls nötig.
2. UI in `src/ui/` (DOM via `el()`, keine innerHTML), Knopf mit Fokus und 44 px Touch-Ziel.
3. Keys ergänzen, `npm run check`, dann Skill `session-end`.

## Hinweise aus dem Vorgänger
- Link-Vorschau nach Deploy prüfen (og:image braucht absolute URL).
- README-Featureliste bei sichtbarer Funktion mitziehen.
