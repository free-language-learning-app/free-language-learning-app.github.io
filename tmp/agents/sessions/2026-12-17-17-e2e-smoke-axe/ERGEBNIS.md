# Ergebnis – Session 2026-12-17-17 – E2E-Smoke + axe-Scan in CI

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check` grün (360 Tests, Budgets ok) · `node scripts/agent/e2e-smoke.mjs` 64/64 ✓, auch mit `--all` (keine axe-Funde, auch keine leichten)

## Kurzfassung
Neues Skript `scripts/agent/e2e-smoke.mjs` läuft per CDP durch die Hauptansichten von `_site` (leeres Gerät, Kurs + Niveau, Karteikarten-Runde bis zum Ende, Test, Üben, Fortschritt, Kurse, Mehr, Einstellungen, Packs, Über, Datenschutz) und lässt auf jeder axe-core laufen (WCAG 2.x A/AA, hell + dunkel). Neuer CI-Job `e2e` in `ci.yml` (nicht Pflicht-Check). axe-core 4.14.1 als Dev-Abhängigkeit.

## Geändert
- `scripts/agent/e2e-smoke.mjs` – neu: Smoke + axe, `--all` lässt auch moderate/minor scheitern
- `.github/workflows/ci.yml` – Job `e2e` (SHA-gepinnt, `contents: read` geerbt, Runner-Chrome)
- `package.json`, `package-lock.json` – `axe-core` 4.14.1 exakt (MPL-2.0, keine Deps)
- `docs/ARCHITECTURE.md` – Toolchain + Test-Abschnitt angepasst (Playwright erst mit Firefox/WebKit), D74
- `scripts/INDEX.md` – Zeile `agent/e2e-smoke.mjs`, `lib/cdp.mjs` „Used by“ ergänzt
- `docs/ROADMAP.md` – Phase-2-Punkt abgehakt

## Entscheidungen
- CDP + reines `axe-core` statt Playwright + `@axe-core/playwright` – nutzt `lib/cdp.mjs`, kein Browser-Download, eine kleine Abhängigkeit (→ ARCHITECTURE §18 D74)
- axe per `Runtime.evaluate` eingespielt: echte CSP + Trusted Types bleiben an (ein `<script>` würde die CSP blockieren)
- Scan mit `prefers-reduced-motion: reduce`: `.tab`/`.row` haben 0,15 s Farbübergang; ohne das misst axe mitten im Übergang → falsche Kontrastfehler (erster Lauf: 18 ✗, alle nur in der Tab-Leiste)
- Im CI `--no-sandbox` (nur wenn `CI` gesetzt): Runner ohne User-Namespaces für die Chrome-Sandbox

## Offen
- Job `e2e` ist im CI noch nie gelaufen (nicht gepusht): erster Lauf zeigt, ob `/usr/bin/google-chrome` + `--no-sandbox` auf ubuntu-latest reichen
- Ggf. später Pflicht-Check machen (Branch Protection, Maintainer)
- Die anderen `e2e-*.mjs` laufen weiter nur lokal

## Nächster Schritt
Nach dem Push den ersten Lauf von Job `e2e` ansehen; dann Grammatik-Schema (§5.2) + Verbformen.

## Hinweise für die nächste Session
- `npm run build && node scripts/agent/e2e-smoke.mjs` (Port 8774/8874) nach jeder UI-/CSS-Änderung; neue Ansicht → Route in die Liste in `e2e-smoke.mjs`
- Leerer Hash zeigt Learn direkt (kein Redirect); nur unbekannte Routen → `#/learn`
- Kontrast-Funde erst gegen Übergänge prüfen (reduced motion), bevor Farben geändert werden
