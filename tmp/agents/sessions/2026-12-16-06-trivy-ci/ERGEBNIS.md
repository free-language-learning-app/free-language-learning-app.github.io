# Ergebnis – Session 2026-12-16-06 – Trivy in CI

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check` grün (Exit 0), Workflow-Test 5/5; Trivy selbst nicht lokal gelaufen

## Kurzfassung
Neuer Workflow `security.yml` (PRs, main, wöchentlich Mo 05:17 UTC, manuell): Trivy 0.77.0 als Release-Tarball,
per SHA-256 geprüft. Schritt 1: Schwachstellen in `package-lock.json` (HIGH/CRITICAL, behebbar, inkl. Dev-Deps).
Schritt 2: Secrets im ganzen Checkout. Ergebnisse nur im Job-Log; Versionscheck und Telemetrie aus.

## Geändert
- `.github/workflows/security.yml` – neu
- `docs/ARCHITECTURE.md` – §16-Tabelle (security.yml = Trivy statt npm audit + OSV), §18 D38
- `SECURITY.md` – Satz zu Trivy statt npm audit/OSV
- `docs/ROADMAP.md` – security.yml abgehakt, CodeQL/Scorecard als eigener Punkt

## Entscheidungen
- Kein `aquasecurity/trivy-action`: Tags wurden 2026 in einem Supply-Chain-Angriff umgeschrieben; Tarball + Checksumme ist prüfbar → D38
- Kein SARIF-Upload, kein Issue pro Fund: bräuchte `security-events: write` bzw. `issues: write`; fehlgeschlagener Lauf → Mail reicht vorerst
- `--include-dev-deps` nötig, weil alle npm-Pakete Dev-Abhängigkeiten sind (Trivy lässt sie sonst weg)

## Offen
- Erster echter Lauf auf GitHub steht aus (Push/PR). Lokal blockiert: Trivy herunterladen und ausführen wurde nicht erlaubt.
- Workflows prüft Trivy nicht (kein GitHub-Actions-Support in misconfig); dafür eigene Regeln in `lib/workflows.mjs`.
- `security` als Pflicht-Check in Branch Protection? Entscheidung Maintainer.

## Nächster Schritt
validate-packs gegen Basis-Branch (STATUS Nr. 1).

## Hinweise für die nächste Session
- Trivy-Update: `TRIVY_VERSION` und `TRIVY_SHA256` zusammen ändern; Digest: `gh api repos/aquasecurity/trivy/releases/tags/v<V> -q '.assets[] | select(.name=="trivy_<V>_Linux-64bit.tar.gz") | .digest'`
- Dependabot aktualisiert den Tarball nicht (kein Action) – bei Releases selbst nachziehen.
- Falsch-positive Secrets → `.trivyignore` (gibt es noch nicht).
