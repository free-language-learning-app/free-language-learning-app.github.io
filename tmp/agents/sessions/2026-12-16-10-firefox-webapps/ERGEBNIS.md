# Ergebnis – Session 2026-12-16-10 – Firefox-Desktop-Web-Apps

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check` grün (131 Tests), `validate --base main` grün, Screenshot des Dialogs geprüft

## Kurzfassung
Recherche (Dez. 2026): Firefox installiert Web-Apps eingebaut **nur unter Windows**, ab Version 143 (Button „Add tab to taskbar“ in der Adressleiste → eigenes Fenster, Taskleiste, Startmenü; Store-Installationen erst ab 150). macOS/Linux nur per Erweiterung (PWAsForFirefox). Die App bietet Firefox/Windows ≥ 143 jetzt den Installieren-Button mit Schritte-Dialog; macOS/Linux/ältere Windows behalten den Offline-Hinweis.

## Geändert
- `src/core/install.js` – neue Methode `firefox-windows` (UA `Windows` + `Firefox/≥143`), zählt in `canInstall`
- `src/ui/install.js` – Schritte für `firefox-windows`
- `packs/ui/en.yaml`, `de.yaml` (1.5.0) – `install.firefoxWindowsStep1/2`, `install.firefoxDesktop` präzisiert
- `test/core/install.test.mjs` – Windows 143/142, macOS
- `docs/ARCHITECTURE.md` – §13-Tabelle, D33 ergänzt · `CHANGELOG.md` Unreleased

## Entscheidungen
- Grenze 143 statt 150 – Store-Installationen 143–149 sehen den Button nicht, scheitern aber weich (App läuft im Tab); per UA nicht unterscheidbar (→ D33)
- DE-Text nennt keinen Button-Namen – deutsche Beschriftung nicht belegt

## Offen
- Auf echtem Windows-Firefox gegenprüfen (Button-Name, ob das Manifest-Icon genutzt wird)

## Nächster Schritt
STATUS Aufgabe 1: Design-Assets laden (D34).

## Hinweise für die nächste Session
- Quellen: support.mozilla.org/kb/web-apps-firefox-windows, firefox-source-docs …/taskbartabs (Pref `browser.taskbarTabs.enabled`)
- Dialog ansehen: `npm run shot -- '#/more' --ua '<Firefox-Windows-UA>' --click '.install-button'`
