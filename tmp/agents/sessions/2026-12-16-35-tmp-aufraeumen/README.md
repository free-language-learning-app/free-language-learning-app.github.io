# Session 2026-12-16-35-tmp-aufraeumen – versehentlich versionierte tmp-Dateien

**Auftrag:** Die versehentlich versionierten Dateien unter `tmp/` (`tmp/e2e-backup`, `tmp/shots`, `tmp/emoji-font`) aus Git nehmen (`git rm --cached`) und per `.gitignore` ausschließen. `tmp/agents/sessions/` bleibt versioniert.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 2

## Umfang
- Drin: `tmp/e2e-backup`, `tmp/shots`, `tmp/emoji-font` aus dem Index nehmen; `.gitignore` ergänzen (Zeile `#tmp/` ist auskommentiert, `tmp/chrome*`, `tmp/renders`, `tmp/english-learning-app/` stehen schon drin).
- Nicht drin: Änderungen an Sessions-Ordnern oder Scripts; Wiederherstellung der Dateien auf Platte.

## Plan
1. `git ls-files tmp` prüfen, Pfade in `.gitignore` festlegen, Dateien mit `git rm --cached -r` entfernen (Platte bleibt).
2. `npm run check`, dann Skill `session-end` (ERGEBNIS, INDEX, STATUS; Commit nur auf Wunsch).
3. Übersprungen: „Nächste Aufgaben“ Nr. 1 (wartet auf Zustimmung des Maintainers zum ¡Vamos!-Export-Commit und Deploy), Nr. 3 (greift erst, wenn ein Sprach-Pack > 250 KB ist).
