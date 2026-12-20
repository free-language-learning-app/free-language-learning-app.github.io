# Ergebnis – Session 2026-12-20-50-release – App-Release v0.113.0

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check` grün (Biome 0 Errors / 5 bestehende Warnings, 375/375 Tests, 8/8 Packs, App-Shell 108,7/150,0 KB gzip, `de` 236,6/250,0 KB gzip)

## Kurzfassung

Das App-Release `v0.113.0` wurde durchgeführt und ist live (`deploy run 50688245110`, GitHub Release inkl. `sbom.cdx.json` vorhanden). Der Post-Commit-Hook hatte `package.json` in `a7ebfee` bereits auf `0.113.0` hochgezählt, sodass `CHANGELOG.md` von `0.112.0` auf `0.113.0` inkl. Compare-Links nachgezogen wurde.

## Geändert

- `CHANGELOG.md` – Abschnitt von `0.112.0` auf `0.113.0` inkl. Compare-Links aktualisiert (`release-notes.mjs --tag v0.113.0` geprüft)
- `docs/STATUS.md` – auf Live-Version `v0.113.0` aktualisiert
- `tmp/agents/sessions/2026-12-20-50-release/` – Session-Dokumentation (`README.md`, `ERGEBNIS.md`)
- `tmp/agents/sessions/INDEX.md` – Zeile für Session 50 ergänzt

## Entscheidungen

- Keine neuen Architektur-Entscheidungen. `chore(release): v0.113.0` (`c839a9b`) ohne Version-Bump per Hook.

## Offen

- Session-Doku (`tmp/agents/sessions/2026-12-20-50-release/`, `INDEX.md`, `docs/STATUS.md`) noch nicht committet (Commit-Vorschlag unten).
- SSD-Speicherplatz außerhalb des Repos weiterhin knapp (Hinweis aus Session 49).
- Android-Prüfung & Muttersprachler-Review für `fr`, `es`, `en` offen.

## Nächster Schritt

Phase 6 Priority 2: **Kontextwechsel ab Leitner-Box 3** (Box 0–1 Einzelwörter, ab Box 3 Beispielsatz als Lückentext oder Hören).

## Hinweise für die nächste Session

- `v0.113.0` ist über `c839a9b` (Tag `v0.113.0`) gepusht und live; `README.md` / `README.de.md` waren bereits in `a7ebfee` synchronisiert.
- Trap: Ein `feat:`-Commit mit Release-Prep erhöht `package.json` via Post-Commit-Hook (D25/D36) um eine Minor-Version – beim Release immer `package.json` gegen `CHANGELOG.md` abgleichen, bevor `chore(release)` committet wird.
- Push weiter nur via `node scripts/agent/release-push.mjs` ausführen.
