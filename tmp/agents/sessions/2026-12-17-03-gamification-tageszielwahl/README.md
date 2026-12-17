# Session 2026-12-17-03-gamification-tageszielwahl – Tagesziel wählbar

**Auftrag:** Einstellung `settings.dailyGoal` einführen: Auswahl in Settings, `DAILY_GOAL` (50 XP) bleibt als Default. Die Zielprüfung in `core/gamification.js` und die Anzeige (`ui/goal.js`) nutzen den gewählten Wert.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 2 (Gamification weiter)

## Umfang
- Drin: Setting `dailyGoal` (Validierung, Default 50), Auswahl in Settings (i18n-Keys in `packs/ui/en.yaml` + `de.yaml`), Core-Tests, Anzeige in Lernkarte + Rundenende
- Nicht drin: Abzeichen (`core/badges.js`), Wochenrückblick, Ruhemodus, Spenden-Hinweis (bleiben in STATUS als nächste Aufgaben); `test.right` beim UI-Pack-Bump

## Plan
1. XP-/Ziel-Logik in `core/gamification.js` lesen (nur die relevanten Funktionen), Default in Settings-Schema ergänzen
2. Settings-UI und `ui/goal.js` auf den gewählten Wert umstellen, Texte per `t()`
3. Tests in `test/`, `npm run check`, dann Skill `session-end`
