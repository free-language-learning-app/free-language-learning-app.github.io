# Session 2026-12-16-01-storage-einstellungen – Storage-Interface und Einstellungen

**Auftrag:** Storage-Interface (`core/storage/idb.js` + `memory.js`) nach §7; Theme und UI-Sprache bleiben über Neustarts erhalten.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1

## Umfang
- Drin: Interface get/put/delete/getAll/clear, DB `flla` mit allen Stores aus §7, `core/settings.js` (Defaults, Normalisierung), app.js lädt/speichert, Fallback auf Speicher ohne IndexedDB, Tests.
- Nicht drin: Migrationen, Backup, „Alles löschen“, `navigator.storage.persist()`, Kurse/Fortschritt.

## Plan
1. `core/storage/memory.js`, `core/storage/idb.js` (IDBFactory wird übergeben → kein Global in core)
2. `core/settings.js` + Tests
3. app.js umstellen; E2E-Check im Browser (Theme nach Reload)
4. `npm run check`, dann Skill `session-end`
