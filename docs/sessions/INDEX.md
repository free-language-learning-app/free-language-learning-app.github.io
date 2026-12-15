# Sessions – Index

Eine Zeile pro Session, neueste unten. Suchen: `grep -i <stichwort> docs/sessions/INDEX.md`.
Zeilen schreibt `node scripts/agent/session-close.mjs` (Skill session-end).

| Datum | Session | Thema | Ergebnis | Status |
|---|---|---|---|---|
| 2026-12-15 | [01-fundament](2026-12-15-01-fundament/ERGEBNIS.md) | Architektur, Agenten-Regeln, Skills, Scripts, README | Phase 0 fertig, Logo, 8 Tests grün | ✅ |
| 2026-12-15 | [02-paket-devserver](2026-12-15-02-paket-devserver/ERGEBNIS.md) | package.json und Dev-Server | npm-Projekt, npm run dev, 11 Tests grün | ✅ |
| 2026-12-15 | [03-review-kommentar](2026-12-15-03-review-kommentar/ERGEBNIS.md) | Externen Architektur-Kommentar bewertet und eingearbeitet | ARCHITECTURE draft 0.2 (D15–D18), ROADMAP mit v0.1-Scheibe | ✅ |
| 2026-12-15 | [04-review-architektur](2026-12-15-04-review-architektur/ERGEBNIS.md) | Review-Befunde eingearbeitet, SBOM der Web-App | ARCHITECTURE draft 0.3 (D19–D21), npm run sbom, 15 Tests | ✅ |
| 2026-12-15 | [05-build-skript](2026-12-15-05-build-skript/ERGEBNIS.md) | Build-Script und Größenprüfung | npm run build/size, deterministisch, 21 Tests | ✅ |
| 2026-12-15 | [06-biome-lint](2026-12-15-06-biome-lint/ERGEBNIS.md) | Biome als Linter mit Sink-Verbot | npm run lint, GritQL-Plugin, D23, 23 Tests | ✅ |
| 2026-12-15 | [07-ci-workflow](2026-12-15-07-ci-workflow/ERGEBNIS.md) | CI-Workflow und Dependabot | ci.yml, dependabot.yml, Workflow-Regeln als Test, 27 Tests | ✅ |
| 2026-12-15 | [08-pages-deploy](2026-12-15-08-pages-deploy/ERGEBNIS.md) | Pages-Deploy-Workflow | pages.yml nur Tags v*, Top-Level-Write-Regel, 28 Tests | ✅ |
| 2026-12-15 | [09-schemas-v01](2026-12-15-09-schemas-v01/ERGEBNIS.md) | JSON-Schemas für v0.1 | 7 Schemas, schemas.mjs, D24, 39 Tests | ✅ |
| 2026-12-15 | [10-pack-validierung](2026-12-15-10-pack-validierung/ERGEBNIS.md) | Pack-Validierung | validate-packs.mjs, lib/packs.mjs, Kontrast-Fix, 51 Tests | ✅ |
| 2026-12-15 | [11-erste-packs](2026-12-15-11-erste-packs/ERGEBNIS.md) | Erste Packs ui/en, ui/de, designs/default | 3 Packs gültig, es wartet auf Q4 | ✅ |
| 2026-12-15 | [12-app-shell](2026-12-15-12-app-shell/ERGEBNIS.md) | App-Shell mit Pack-Compiler | Shell, Router, t(), Theme, Registry, 65 Tests | ✅ |
