# Session 2026-12-16-26-pack-update-hinweise – Pack-Updates: Hinweise im Toast und Badge

**Auftrag:** Der Registry-Text `changes` eines Pack-Updates wird im Update-Toast angezeigt. Bei ausgeschaltetem Auto-Update zeigt ein Badge „N Updates“ die anstehenden Updates an.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1 (Task-Aufruf „weiter“; wartet nicht auf den Maintainer).

## Umfang
- Drin: `changes` aus der Registry lesen und im Toast anzeigen (i18n-Keys in `packs/ui/en.yaml` + `de.yaml`); Badge „N Updates“ in #/packs bzw. Einstellungen, wenn `settings.autoUpdatePacks` aus ist; Core-Logik zuerst in `src/core/` mit Tests; E2E-Erweiterung in `e2e-sw`.
- Nicht drin: Backup Export/Import (Nr. 2), Wortlisten (Nr. 3).

## Plan
1. Ist-Stand prüfen: `src/core/pack-store.js`, `src/ui/pack-store.js`, `src/ui/packs.js`, Update-Toast in `src/ui/pwa.js` (nur gezielt lesen).
2. Logik (Anzahl offener Updates, `changes` lesen) in `src/core/` + `node --test`; UI-Texte per `t()`.
3. `npm run build && node scripts/agent/e2e-sw.mjs`, dann `npm run check`, dann Skill `session-end`.

Hinweis: Toast nie per `render()` aktualisieren (STATUS-Hinweis). Pack-Schlüssel = Ordner + id.
