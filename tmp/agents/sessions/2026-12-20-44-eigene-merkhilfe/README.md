# Session 2026-12-20-44-eigene-merkhilfe – Eigene Merkhilfe pro Karte

**Auftrag:** Eigene Merkhilfe pro Karte (`My mnemonic` auf der Kartenrückseite, lokal in IndexedDB + JSON-Backup) als nächsten Phase-6-Priority-1-Quick-Win umsetzen.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1

## Umfang
- Drin: Eingabe/Anzeige/Speichern eigener Merkhilfen auf der Kartenrückseite in IndexedDB, Integration in JSON-Backup (Export/Import), UI-Texte (`ui/en` + `ui/de`), Unit-Tests und E2E-Prüfung.
- Nicht drin: Wochenziel & Intensität (Nr. 2 in STATUS), weitere Alltagsthemen (Nr. 3).

## Plan
1. Bestehende IndexedDB-Struktur, Backup-Format und Kartenrückseite (`src/core/`, `src/ui/`) sichten.
2. Datenmodell + Backup + UI (`My mnemonic`) und Übersetzungen ergänzen.
3. Unit-Tests + `npm run check` + E2E-Test ausführen, dann Skill `session-end`.
