# Session 2026-12-17-04-gamification-abzeichen – Abzeichen

**Auftrag:** Gamification weiter: Abzeichen (`core/badges.js`) als erster Schritt der STATUS-Aufgabe 2 umsetzen (Wochenrückblick, Ruhemodus und Spenden-Hinweis bleiben offen).
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 2 (Nutzer: „weiter“)

## Umfang
- Drin: `core/badges.js` (pure Logik, `now` als Parameter) + `node:test`-Tests in `test/`; Anzeige in der Lernansicht; Texte in `packs/ui/en.yaml` und `de.yaml`.
- Nicht drin: Wochenrückblick, Ruhemodus, Spenden-Hinweis nach Meilenstein (STATUS bleibt offen).

## Plan
1. Abzeichen-Regeln als pure Funktion in `core/badges.js` (Eingabe: XP, Serie, Lerntage).
2. Tests in `test/`, dann Anzeige auf der Lernkarte (`ui/`), Keys in `en`/`de`.
3. `npm run check`, dann Skill `session-end`.
