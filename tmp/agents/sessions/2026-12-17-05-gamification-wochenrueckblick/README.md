# Session 2026-12-17-05-gamification-wochenrueckblick – Wochenrückblick

**Auftrag:** Wochenrückblick aus dem `days`-Record (Lernserie, XP, Runden) als Gamification-Schritt bauen, Logik zuerst in `core/`, Anzeige in `ui/`.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1 (Nutzer: „weiter“).

## Umfang
- Drin: Berechnung des Wochenrückblicks in `core/gamification.js` (pur, `now` als Parameter) + `node:test`; Anzeige auf der Lernkarte; Keys in `packs/ui/en.yaml` und `de.yaml`.
- Nicht drin: Ruhemodus, Spenden-Hinweis nach Meilenstein, Ereignis-Abzeichen (bleiben in STATUS als nächste Aufgaben).

## Plan
1. `core/gamification.js` lesen (Stellen per Grep: `days`, Serie), Wochenfunktion ergänzen, Tests in `test/`.
2. Anzeige in `ui/` (DOM via `el()`, `t()`-Keys), CSS nur Design-Tokens.
3. `npm run check`, dann Skill `session-end`.

## Übersprungen
- STATUS Nr. 2 (¡Vamos!-Export committen + Pages deployen): wartet auf Zustimmung des Maintainers.
