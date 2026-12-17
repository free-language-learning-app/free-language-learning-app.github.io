# Session 2026-12-17-18-grammatik-schema – Grammatik-Schema (Phase 2)

**Auftrag:** ROADMAP Phase 2: Grammatik-Schema (§5.2) mit Verbformen anlegen, damit Packs Grammatik-Daten liefern können.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 3 (Nutzer: „weiter“)

## Umfang
- Drin: Schema-Entwurf in `schemas/` für Grammatik/Verbformen, Validierung über `npm run validate`, Tests, Doku-Eintrag (ARCHITECTURE §18 falls Entscheidung).
- Nicht drin: UI für Grammatik-Ansichten, Vorlesen im Tipp-Test (optional, bleibt als nächste Aufgabe in STATUS).

## Plan
1. §5.2 per `md-section.mjs` lesen, bestehende Schemas in `schemas/` prüfen (nur Namen/Struktur).
2. Grammatik-Schema + Verbform-Felder entwerfen, Beispiel-Eintrag, Validator-Anbindung (`build/schemas.mjs`).
3. `npm run check`, dann Skill `session-end`.

## Übersprungen
- STATUS Nr. 1 (¡Vamos!-Export committen/deployen): wartet auf Zustimmung des Maintainers.
- STATUS Nr. 2 (CI-Nachschau): hängt an einem echten Pack-PR bzw. einem Push, der noch nicht passiert ist.
