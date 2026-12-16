# Session 2026-12-16-29-storage-migrationen – Storage-Migrationen

**Auftrag:** `meta.dbVersion` im IndexedDB-Store `flla` einführen, Migrationen als reine, getestete Funktionen in `core/storage/` (§7 ARCHITECTURE), Speicher-Fallback mitziehen.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1 (Task „weiter“)

## Umfang
- Drin: Versionsfeld + Migrationskette (pur, `node:test`), Anbindung im Storage-Open, Tests für Upgrade-Pfade
- Nicht drin: App-Shell-Budget (Nr. 2), Legacy-Import (Nr. 3/4)

## Plan
1. ARCHITECTURE §7 per `md-section.mjs` lesen, bestehende `core/storage/` prüfen
2. Migrationsfunktionen + Tests schreiben
3. Anbindung an IndexedDB-Open, Speicher-Fallback prüfen
4. `npm run check`, dann Skill `session-end`
