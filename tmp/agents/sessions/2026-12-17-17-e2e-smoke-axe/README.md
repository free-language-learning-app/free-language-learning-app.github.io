# Session 2026-12-17-17-e2e-smoke-axe – E2E-Smoke + axe-Scan in CI

**Auftrag:** Phase-2-Aufgabe aus STATUS „Nächste Aufgaben“ Nr. 3: E2E-Smoke und axe-Scan in die CI bringen, Basis sind die lokalen `agent/e2e-*.mjs`.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 3 (Nr. 1 wartet auf Zustimmung, Nr. 2 braucht einen echten Pack-PR; beide übersprungen).

## Umfang
- Drin: kleiner Smoke-Lauf (Start, Kurs, Karteikarte) gegen `_site`, axe-Scan der Hauptseiten, Einbindung in `ci.yml` (Job nicht Pflicht-Check, außer nach Absprache), Eintrag in `scripts/INDEX.md`.
- Nicht drin: Grammatik-Schema (§5.2), Verbformen, Vorlesen im Tipp-Test.

## Plan
1. Vorhandene `agent/e2e-*.mjs` und `ci.yml` sichten (Grep, keine Volldateien); gemeinsamen Chrome-Start prüfen.
2. Smoke-Skript (CDP, headless) und axe-Lauf als Script unter `scripts/agent/`, Zeile in `scripts/INDEX.md`.
3. CI-Job mit SHA-gepinnten Actions und minimalen `permissions`; Chrome-Pfad per Umgebungsvariable.
4. `npm run check`, dann Skill `session-end` (ERGEBNIS, INDEX, STATUS, ROADMAP).
