# Session 2026-12-16-04-storage-einstellungen – Storage-Interface und Einstellungen

**Auftrag:** Storage-Schnittstelle (`core/storage/idb.js` + `memory.js`) nach §7; Einstellungen (Theme, UI-Sprache) überleben einen Neustart.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1

## Umfang
- Drin: IndexedDB `flla` mit allen Stores aus §7 (Version 1), Memory-Variante für Tests, `core/settings.js` (Defaults, Normalisierung), Anbindung in `app.js`, E2E-Check „Theme nach Reload“.
- Nicht drin: Backup/Export, Migrationsfunktionen über v1 hinaus, `navigator.storage.persist()` (erst nach erster Lernsession), „Alles löschen“.

## Plan
1. `core/storage/memory.js`, `core/storage/idb.js` (gleiche async-API), Tests für memory + settings
2. `core/settings.js`, `app.js` lädt beim Start und speichert bei `update()`; Fallback auf memory ohne IndexedDB
3. E2E-Check in `e2e-sw.mjs`
4. `npm run check`, dann Skill `session-end`
