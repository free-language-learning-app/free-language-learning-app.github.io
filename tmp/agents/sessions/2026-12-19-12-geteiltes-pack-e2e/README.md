# Session 2026-12-19-12-geteiltes-pack-e2e – E2E für geteiltes Sprach-Pack

**Auftrag:** E2E-Test für das geteilte Sprach-Pack (Basis + `tr-<lang>`-Datei) anlegen, damit der Split-Pfad (D53) geprüft ist, obwohl das de-Pack heute unter der Schwelle liegt (146,5 KB gzip, Schwelle 150 KB).
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1, letzter Punkt („Sprach-Pack > 250 KB → E2E geteiltes Pack“), Lauf mit `compileAll({ splitAbove: 0 })`.

## Umfang
- Drin: E2E-Skript unter `scripts/agent/` mit Zeile in `scripts/INDEX.md`; prüft Basis-Datei + `tr-<lang>`-Datei laden, Kurs lädt nur Basis + Lernsprache.
- Nicht drin: Schwelle ändern, Pack-Inhalte, Handprüfung Android (wartet auf Maintainer).

## Plan
1. `compileAll({ splitAbove: 0 })` und `translationFiles` in der Registry ansehen (Grep, keine ganzen Dateien).
2. E2E-Skript schreiben (Chrome über `CHROME`-Variable, siehe Hinweise), in `scripts/INDEX.md` eintragen.
3. `npm run check`, dann Skill `session-end`.

Übergeben an: Hauptagent (führt die Arbeit aus).
