# Session 2026-12-17-23-luecken-uebung – Lückentext-Übung im Tab „Üben“

**Auftrag:** Nächste Übungsart im Tab „Üben“ als Lückentext mit Beispielsatz (Phase 4): das Wort im Beispielsatz wird gelöscht, der Nutzer tippt es ein; XP/Tagesziel, kein Leitner (wie Multiple Choice, D76).
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 3 (erste Teilaufgabe; Nr. 1 und 2 warten auf den Maintainer bzw. auf CI-Läufe).

## Umfang
- Drin: Generator in `src/core/exercises/` (Lücke aus Beispielsatz, Antwortprüfung über `answer-check.js`), View in `src/ui/views/practice/`, Eintrag im Tab „Üben“, Texte in `packs/ui/en.yaml` + `de.yaml`, Tests in `test/`, E2E-Smoke-Schritt.
- Nicht drin: Hör-Übung (kommt in STATUS als nächste Aufgabe), Pack-Änderungen, Präteritum-/Past-simple-Tabellen, Vorlesen im Tipp-Test.

## Plan
1. Muster aus D76 (`core/exercises/multiple-choice.js`, `ui/views/practice/multiple-choice.js`) und Beispielsatz-Felder im Pack-Schema prüfen (per Grep, nicht ganz lesen).
2. Core: Lückengenerator + Tests (`node:test`), dann View mit `el()` und `t()`-Keys.
3. `npm run build && node scripts/agent/e2e-smoke.mjs`, `npm run check`, dann Skill `session-end`.
