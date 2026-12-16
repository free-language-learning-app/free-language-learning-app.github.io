# Ergebnis – Session 2026-12-16-38 – Issue-/PR-Templates und Code of Conduct

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check`: grün, 293 Tests, 0 Fehler; Issue-Formulare per `yaml` geparst

## Kurzfassung
Das Repo hat jetzt Issue-Formulare (Bug, Idee, neue Sprache/Pack), einen Issue-Chooser mit privatem Weg für
Sicherheitsmeldungen, ein PR-Template mit Checkliste und einen Code of Conduct (Contributor Covenant 2.1, angepasst).

## Geändert
- `.github/ISSUE_TEMPLATE/config.yml` – Chooser, Link auf „Security advisories → new“ (PVR)
- `.github/ISSUE_TEMPLATE/bug.yml` – Gerät/Browser, Kurs, Version oder Datum; Hinweis: keine Backup-Datei anhängen
- `.github/ISSUE_TEMPLATE/idea.yml` – Problem, Idee, Checkbox „ohne Konto/Server/Tracking“
- `.github/ISSUE_TEMPLATE/new-language.yml` – Pack-Art, Sprache, Mithilfe, Quellen/Lizenzen
- `.github/pull_request_template.md` – Art der Änderung + Checkliste (check, Commits, Pack-Regeln, Code-Regeln, UI)
- `CODE_OF_CONDUCT.md` – CC 2.1 (CC BY 4.0) + Sprachlern-Punkte (kein Spott über Akzent/Grammatik, Pack-Humor)
- `CONTRIBUTING.md` – Links auf Issue-Chooser, PR-Template, Code of Conduct
- `CHANGELOG.md`, `docs/ROADMAP.md`, `docs/STATUS.md`

## Entscheidungen
- Meldeweg im CoC: Maintainer aus `CODEOWNERS` über ihr GitHub-Profil + GitHub „Report content“ – keine
  E-Mail-Adresse im Repo veröffentlicht (keine Projekt-Adresse vorhanden).
- Links in Issue-Formularen absolut (relative Links lösen unter `/issues/new` unzuverlässig auf).
- Blank Issues bleiben erlaubt (Deutsch/Freitext erwünscht). Keine D-Nummer nötig (keine Architekturfrage).

## Offen
- Labels `bug`, `idea`, `packs` gibt es evtl. noch nicht im Repo; GitHub setzt fehlende Labels nicht → Maintainer legt sie an.
- Eigene Kontaktadresse für CoC-Meldungen wäre besser (Maintainer-Entscheidung).

## Nächster Schritt
`codeql.yml` + `scorecard.yml` (SHA-gepinnt, least privilege).

## Hinweise für die nächste Session
- Issue-Formulare ändern: danach `node -e` mit `require('yaml')` parsen; GitHub zeigt Fehler erst nach Push im Chooser.
- PR-Template-Checkliste mit AGENTS.md/CONTRIBUTING synchron halten, wenn sich Regeln ändern.
