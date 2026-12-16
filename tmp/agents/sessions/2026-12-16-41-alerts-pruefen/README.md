# Session 2026-12-16-41-alerts-pruefen – CodeQL-Alert-Status prüfen

**Auftrag:** Offene Code-Scanning-Alerts per `gh api` abfragen (u. a. #23 dev-server Log), prüfen ob der Log-Injection-Fix auf `main` (bd1c1ac) sie geschlossen hat, Ergebnis in STATUS festhalten.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 3 (Aufgabe 1 und 2 warten auf Maintainer bzw. ein Trigger-Ereignis; Nr. 4 wartet nicht, wird nach Nr. 3 bearbeitet, falls Zeit ist).

## Umfang
- Drin: Alert-Abfrage, Abgleich mit dem Fix-Commit, ggf. kurzer Befund im ERGEBNIS.
- Nicht drin: Behebung neuer Funde (kommt als nächste Aufgabe in STATUS); `e2e-design.mjs`-Fehler (STATUS Nr. 4).

## Plan
1. `gh api 'repos/{owner}/{repo}/code-scanning/alerts?state=open'` (nur Nummern/Regeln per `--jq`), Alert #23 prüfen.
2. Befund in ERGEBNIS.md, STATUS-Aufgabe 3 aktualisieren.
3. `npm run check` nur falls Dateien geändert werden, dann Skill `session-end`.
