# Session 2026-12-16-22-repo-einstellungen – Repo- und Org-Einstellungen

**Auftrag:** Repo-Einstellungen (Maintainer) prüfen und vorbereiten: Pages über Actions (Environment `github-pages` nur Tags `v*`), Secret Scanning + Push Protection, Private Vulnerability Reporting, Branch Protection (Pflicht-Check `check`); Org-Einstellung: Mitglieder dürfen keine Pages-Seiten anlegen (§12, D19).
**Quelle:** Nutzerauftrag (entspricht STATUS „Wartet auf den Maintainer“)

## Umfang
- Drin: Ist-Stand per `gh api` lesen, Abweichungen zur Soll-Liste melden, Soll-Einstellungen als Vorschlag mit Befehlen; Doku-Stand (ARCHITECTURE §12, D19) abgleichen.
- Nicht drin: `gh`-Schreibaktionen an Repo oder Org ohne ausdrückliche Freigabe des Maintainers; Q1 short_name, Wortlisten-Niveau (sind eigene Entscheidungen).

## Plan
1. Ist-Stand lesen (read-only): Pages-Quelle, Environments, Secret Scanning, Vulnerability Reporting, Branch Protection auf `main`, Org-Pages-Setting.
2. Abweichungen gegen Soll-Liste auflisten; Schreibbefehle nur als Vorschlag, vor jedem Schreiben Rückfrage.
3. Nach Freigabe: Einstellungen setzen und Ergebnis prüfen; `npm run check` nur falls Repo-Dateien geändert werden, dann Skill `session-end`.
