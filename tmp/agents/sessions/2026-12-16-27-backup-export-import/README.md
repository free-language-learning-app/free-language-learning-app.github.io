# Session 2026-12-16-27-backup-export-import – Backup Export/Import

**Auftrag:** Backup-Export und -Import der Lerndaten (Settings) umsetzen, inklusive ¡Vamos!/Cheerio!-Import der alten Apps, damit Lernfortschritt auf dem Gerät gesichert und wiederhergestellt werden kann.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1 (wartet nicht auf den Maintainer).

## Umfang
- Drin: Export/Import der Lerndaten (core/storage, learner-store) mit Validierung; Einstieg in Settings; Import der alten ¡Vamos!/Cheerio!-Daten, falls Format bekannt; danach `PRIVACY.md` + `#/privacy` ergänzen.
- Nicht drin: Wortlisten-Import (STATUS Nr. 3), E2E für `needsApp` (STATUS Nr. 2).

## Plan
1. Format und Stellen klären (`core/storage/`, `core/learner-store.js`, Settings-View); Export/Import-Logik als pure Core-Funktionen mit `node:test`.
2. UI-Einstieg in Settings (Texte in `packs/ui/en.yaml` + `de.yaml`, keine Literale).
3. Legacy-Import prüfen (Skript `scripts/build/import-legacy.mjs` vorhanden, nur für Packs; Lerndaten-Import neu).
4. `PRIVACY.md` + `#/privacy` aktualisieren; `npm run check`, dann Skill `session-end`.
