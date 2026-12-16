# Ergebnis – Session 2026-12-16-41 – CodeQL-Alerts prüfen

**Status:** ✅ fertig  ·  **Prüfung:** kein `npm run check` (keine Code-Änderung, nur Doku); CodeQL-Lauf auf `bd1c1ac`: success

## Kurzfassung
CodeQL-Alert #23 (`js/log-injection`, `scripts/build/dev-server.mjs`) ist nach dem CodeQL-Lauf auf `bd1c1ac` geschlossen (`fixed`, 2026-12-16T21:24:19Z). Es gibt keine offenen CodeQL-Alerts mehr. Offen sind nur noch die Scorecard-Alerts #2–#6.

## Geändert
- `docs/STATUS.md`: Aufgabe 3 erledigt, Scorecard-Alerts als Hinweis bzw. Maintainer-Punkt
- `docs/ROADMAP.md`: Punkt „Code-Scanning-Funde“ um den Log-Injection-Fix ergänzt

## Entscheidungen
- Die Scorecard-Alerts #2–#6 (SAST, Fuzzing, CodeReview, Maintained, CIIBestPractices) sind keine Code-Befunde. Sie werden nicht als Code-Aufgabe geführt: CodeReview braucht einen zweiten Reviewer, Maintained kommt mit dem Alter des Repos, CII ist ein Maintainer-Punkt. SAST erledigt sich vermutlich durch weitere CodeQL-Läufe. Fuzzing ist optional.

## Offen
- Scorecard #2–#6 (siehe oben)

## Nächster Schritt
STATUS „Nächste Aufgaben“ Nr. 3: Fehler in `e2e-design.mjs` klären.

## Hinweise für die nächste Session
- Alert-Status prüfen: `gh api 'repos/{owner}/{repo}/code-scanning/alerts?state=open' --jq '.[] | "\(.number) \(.rule.id)"'`. Nach einem Push erst den CodeQL-Lauf abwarten (`gh run watch <id>`), sonst steht der Alert noch auf open.
