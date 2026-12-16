# Ergebnis – Session 2026-12-16-27 – Backup Export/Import

**Status:** 🟡 teilweise (eigenes Backup fertig, ¡Vamos!/Cheerio!-Import offen) · **Prüfung:** `npm run check` grün (199 Tests), `e2e-sw` grün, neues `e2e-backup` grün (2× hintereinander)

## Kurzfassung
Einstellungen → „Sicherung“: Export als `flla-backup-<Tag>.json`, Import mit Rückfrage ersetzt Fortschritt + Einstellungen und lädt neu. Beim Start erinnert ein Toast höchstens alle 30 Tage an ein Backup, sobald ≥ 20 Wörter gelernt sind (Box > 0). Datenschutzseite und `PRIVACY.md` erwähnen die Sicherungsdatei.

## Geändert
- `src/core/backup.js` (neu) – createBackup, parseBackup (Größe, Format, Version, Schlüssel je Store, Normalisierung), restoreBackup, Erinnerungslogik
- `test/core/backup.test.mjs` (neu) – 6 Tests
- `src/ui/views/index.js` – `backupSection` in Settings, `privacy.storedBackup` auf `#/privacy`
- `src/ui/toast.js` – `showBackupToast`; `src/app.js` – `restoreAll`, `remindBackup()` nach dem ersten Render
- `src/styles/base.css` – `.backup-actions` (teilt Regel mit `.pack-actions`)
- `packs/ui/en.yaml`, `de.yaml` → 1.14.0 – Texte `settings.backup*`/`import*`, `status.backup*`, `privacy.storedBackup`
- `PRIVACY.md` – Absatz Sicherungsdatei; `docs/ARCHITECTURE.md` – D49
- `scripts/agent/e2e-backup.mjs` (neu) + Zeile in `scripts/INDEX.md`

## Entscheidungen
- Import **ersetzt** die Stores settings/courses/progress/days/rewards, kein Merge; `packs`/`meta` bleiben draußen, `settings.installed` bleibt vom Gerät → D49
- Kein verschlüsseltes Backup (die Datei gehört dem Lerner, die App hätte keinen sicheren Schlüssel)

## Offen
- ¡Vamos!/Cheerio!-Import: Die alten Apps haben **keinen Export**. Daten liegen in `localStorage["spanisch-fortschritt"]` (PWA) bzw. `daten/fortschritt.json` (Server), Form `{ benutzer: { <id>: { name, niveau, woerter: [{ …, box }] } } }`. Ohne Exportknopf in der alten App kommt ein Lerner nur per DevTools an die Daten → Entscheidung Maintainer
- Storage-Migrationen (`meta.dbVersion` + Migrationsfunktionen) noch nicht gebaut
- App-Shell-Budget 59,8 / 60 KB gzip: die nächste UI-Funktion sprengt es

## Nächster Schritt
Maintainer fragen: Exportknopf in ¡Vamos!/Cheerio! nachrüsten (dann Import hier), oder Legacy-Import streichen? Bis dahin STATUS Nr. 2.

## Hinweise für die nächste Session
- `e2e-backup`: Das Chrome-Profil von `launchChrome` behält IndexedDB zwischen Läufen; das Script leert deshalb zuerst alle Stores. Neue E2Es mit Zustand genauso.
- `evaluate()` aus `lib/cdp.mjs` verschluckt Seitenfehler (gibt `undefined`), und `until(fn)` braucht eine async-Funktion. `e2e-backup` hat ein strenges `evaluate`; Ausdrücke wie `putAll()` sind nur Strings und müssen durch `evaluate()`.
- Download im Headless-Chrome: `Page.setDownloadBehavior`; Datei wählen: `DOM.setFileInputFiles` auf `#backup-file`.
