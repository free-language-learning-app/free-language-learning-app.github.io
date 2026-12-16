# Ergebnis – Session 2026-12-16-29-storage-migrationen – Storage-Migrationen

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check`: Lint, Tests, Validate, Build grün; Size ✗ App-Shell 61,2/60 KB gzip (bekannt, Aufgabe Nr. 2)

## Kurzfassung
`meta.db.dbVersion` plus Migrationskette in `core/storage/migrate.js`. Die App migriert nach dem Öffnen von IndexedDB. Schlägt ein Schritt fehl, läuft die Sitzung im Speicher und die Daten bleiben unangetastet. Der Code kam in Commit 8cfb296; diese Session hat nur dokumentiert und abgeschlossen.

## Geändert
- `src/core/storage/migrate.js` – `MIGRATIONS` (append-only, Schritt 1 = Baseline), `CURRENT_DB_VERSION`, `migrateStorage()`
- `src/core/storage/stores.js` – `META_KEY` zentral; `backup.js`, `device-data.js` importieren ihn
- `src/app.js` – `openStorage()`: Migration nach IDB-Open, Fehler → `idb.close()` + Speicher-Fallback
- `test/core/migrate.test.mjs` – Upgrade-Pfade, Abbruch/Wiederaufnahme, neuere Daten, Lücke in der Liste
- `docs/ARCHITECTURE.md` §18 D50, `docs/ROADMAP.md` abgehakt

## Entscheidungen
- Datenversion getrennt von `DB_VERSION` (IDB-Schema), Schritte über das Storage-Interface, idempotent, `dbVersion` nach jedem Schritt → ARCHITECTURE §18 D50
- Daten einer neueren App-Version: nichts ändern, nur warnen

## Offen
- Backup-Import (D49) migriert nicht: eine alte Backup-Datei nach einer echten Migration landet im alten Format. Beim ersten echten Schritt (Version 2) `importBackup` mitziehen (z. B. `appVersion`/dbVersion in die Datei, Schritte nach Import laufen lassen).
- App-Shell-Budget überschritten (61,2/60 KB)

## Nächster Schritt
STATUS Nr. 2: App-Shell-Budget entlasten (Views per dynamischem Import).

## Hinweise für die nächste Session
- Neue Migration: nur anhängen (`version: n`), nie einen ausgelieferten Schritt ändern; Schritt muss zweimal laufen dürfen. Test in `migrate.test.mjs` mit `createMemoryStorage()`.
- Session 30 war ein Duplikat (Subagent sah den Commit nicht als Abschluss) und wurde gelöscht.
