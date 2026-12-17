# Session 2026-12-17-06-gamification-ruhemodus – Ruhemodus

**Auftrag:** Einstellung „Ruhemodus“ blendet Serie, XP, Tagesziel-Zeile, Abzeichen, Wochenrückblick und Konfetti aus. Daten bleiben erhalten, nur die Anzeige schaltet ab.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1 (Gamification weiter). Nr. 2 (¡Vamos!-Export committen/deployen) wartet auf Zustimmung und ist übersprungen.

## Umfang
- Drin: Setting in `core/settings.js` (Default aus), Anzeige-Gate in Lernkarte und Rundenende, Texte in `packs/ui/en.yaml` + `de.yaml`, Tests in `test/`, ggf. E2E-Erweiterung
- Nicht drin: sanfter Spenden-Hinweis nach Meilenstein (§14) und Ereignis-Abzeichen (bleiben als nächste Aufgaben in STATUS)

## Plan
1. Ist-Stand prüfen: `scripts/INDEX.md`, ARCHITECTURE §18 (D-Nummer, zuletzt D64), Stellen mit `settings.dailyGoal` / `ui/badges.js` / `ui/recap.js` / `ui/confetti.js`
2. Setting + Core-Logik (Gate als reine Funktion) mit `node:test`
3. UI-Anbindung in Lernkarte, Rundenende und Einstellungen, Keys `t()` in en + de
4. `npm run check`, dann Skill `session-end` (ERGEBNIS, INDEX, STATUS, ROADMAP)
