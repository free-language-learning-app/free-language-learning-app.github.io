# Ergebnis – Session 21 – Release der ersten lernbaren Version

**Status:** ✅ fertig (gepusht, live) · **Prüfung:** `npm run check` grün; `e2e-sw` + `e2e-design` grün; `core/` 93,9 % Zeilen

## Kurzfassung
`main` lokal per Fast-Forward auf `feat/service-worker` (f6aa240) gebracht. CHANGELOG-Abschnitt `[0.20.0] – 2026-12-16`
mit neuem leerem „Unreleased“, ROADMAP Phase 2 abgehakt. Release-Commit `chore(release): v0.20.0` + Tag `v0.20.0` gepusht; CI, Security, Pages (build, deploy, release) grün. Live: `packs/index.json` app 0.20.0, `sw.js` VERSION 4f6d8b18ddd750b4, GitHub-Release mit `sbom.cdx.json`.

## Geändert
- `CHANGELOG.md` – Abschnitt 0.20.0, Vergleichs-Links
- `docs/ROADMAP.md` – `core/`-Punkt (93,9 % ≥ 90 %) und Release-Punkt abgehakt
- `docs/STATUS.md` – ersetzt

## Entscheidungen
- Versionsnummer 0.20.0 = aktuelle `package.json` (jeder `feat` hob die Minor-Version, D25); kein Sprung von Hand.
- Fast-Forward statt PR-Merge: kein Merge-Commit, also kein ungewollter Patch-Bump.

## Offen
- Update-Toast auf einer installierten Instanz (echtes Gerät) nicht geprüft.
- `README.de.md` unverändert (README.md seit v0.1.0 nicht geändert).

## Nächster Schritt
Phase 3 beginnen: Pack-Manager-Ansicht und Pack-Update-Ablauf.

## Hinweise für die nächste Session
- Coverage nur für core: `node --test --experimental-test-coverage --test-coverage-include='src/core/**'` (idb.js 16 % – braucht echten Browser).
- E2E ohne Chrome im PATH: `export CHROME=$(ls ~/.cache/ms-playwright/chromium-1148/chrome-linux/chrome)`.
- Release-Notizen lokal prüfen: `node scripts/build/release-notes.mjs --tag v0.20.0`.
