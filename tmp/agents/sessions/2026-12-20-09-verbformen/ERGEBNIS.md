# Ergebnis – Session 2026-12-20-09 – Verbformen weitere Zeiten

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check` grün (335 Tests, 7 Packs gültig; 5 alte Lint-Warnungen), `e2e-smoke` grün

## Kurzfassung
Je Sprach-Pack eine weitere Zeit für die Verbformen-Runde: en Present Perfect, es Pretérito imperfecto, de Futur I (alle A2). Nur Pack-Daten, keine neue Logik.

## Geändert
- `packs/languages/en/grammar/present-perfect.yaml` – neu, 10 Verben (have/has + Partizip)
- `packs/languages/es/grammar/imperfect.yaml` – neu, 11 Verben (inkl. ser/ir/ver)
- `packs/languages/de/grammar/future.yaml` – neu, 8 Verben (werden + Infinitiv)
- `packs/languages/*/pack.yaml` – `grammar` ergänzt; en 1.4.0, es 1.4.0, de 1.5.0
- `CHANGELOG.md`, `docs/ROADMAP.md`, `docs/STATUS.md`

## Entscheidungen
- Keine Kurzformen (I've worked) als Alternativen – Form wird ohne Pronomen getippt, „'ve worked“ wäre unnatürlich.
- Maintainer: Fehler im Üben-Tab zählen nicht als schwere Wörter – D87 bleibt so.
- Maintainer: Android-Prüfung (D85/D86/D87) beim nächsten Release.

## Offen
- Weitere Zeiten nur bei Bedarf (es futuro/condicional, en going-to/future, de Plusquamperfekt).

## Nächster Schritt
Phase 5: E2E Chromium/Firefox/WebKit + RTL-Smoke.

## Hinweise für die nächste Session
- Neue Tabelle = Datei + Id in `grammar` + `version`; `note` ≤ 200 Zeichen (Länge per kleinem `node -e` geprüft); danach `npx biome format --write packs/languages/*/grammar/*.yaml`.
- es-Notizen nur `en`/`de` (Lernsprachen des es-Packs), en/de-Packs mit drei Sprachen.
