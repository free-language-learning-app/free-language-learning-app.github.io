# Ergebnis – Session 33 – Release v0.30.1 vorbereiten

**Status:** 🟡 teilweise (Push/Deploy wartet auf Freigabe)  ·  **Prüfung:** `npm run check` grün (283 Tests, de 146,5/250 KB)

## Kurzfassung
Release v0.30.1 vorbereitet: CHANGELOG-Abschnitt geschnitten, deutsche README nachgezogen, Release-Notes lokal geprüft. Commit + Tag lokal, Push erst nach Freigabe.

## Geändert
- `CHANGELOG.md` – „Unreleased“ → `[0.30.1] – 2026-12-16` mit Einzeiler, neues leeres „Unreleased“
- `README.de.md` – Hinweis auf `PRIVACY.md` wie in README.md
- `scripts/lib/size.mjs`, `test/scripts/build.test.mjs`, ARCHITECTURE §15 + D54 – Budgets angehoben
- `docs/ROADMAP.md` – Zeile „Release v0.30.1“ in Phase 3 (noch offen bis Deploy)
- `tmp/agents/sessions/2026-12-16-32-*` – war ungetrackt, mit committet

## Entscheidungen
- Version 0.30.1: 0.30.0 + Patch-Bump durch den Budget-Commit (Hook, D25); kein Extra-Bump.
- Sprach-Pack-Budgets angehoben (Maintainer-Wunsch): Datei 150 → 250 KB (= Split-Schwelle D53), alle Dateien 300 → 500 KB, Erstbesuch 250 → 350 KB → ARCHITECTURE §18 D54

## Offen
- Push von `main` + Tag `v0.30.1`, dann Deploy (`gh run watch`), Live-About zeigt 0.30.0, `gh release view v0.30.1` mit SBOM; ROADMAP-Zeile abhaken.
- Maintainer-Entscheidungen: Q1 short_name, Q3 Content-Lizenz, Q5 Analytics, Q6 Handle, Repo-Beschreibung/Topics, Geräte-Tests.

## Nächster Schritt
Nach Freigabe: `git push origin main v0.30.1`, Deploy beobachten.

## Hinweise für die nächste Session
- `node scripts/build/release-notes.mjs --tag vX.Y.Z` prüft den CHANGELOG-Abschnitt vor dem Tag.
- `chore(release)` bekommt vom Hook keinen Bump; Tag erst nach dem Commit setzen.
- ROADMAP Phase 3 nennt noch „Release v0.2.0“ – Nummer stammt aus der Zeit vor D25, beim Phasenabschluss anpassen.
- Split (D53) greift jetzt erst über 250 KB; E2E für geteiltes Pack weiter per `compileAll({ splitAbove: 0 })`.
