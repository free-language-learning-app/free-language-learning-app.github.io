# Session 2026-12-16-13-lernansicht – Lernansicht (Karteikarten)

**Auftrag:** Karteikarten-Lernansicht für den gewählten Kurs: beim ersten Mal Niveau wählen, Kartenauswahl und Leitner-Logik zuerst in `core/`.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1 (Nr. 2 und 3 warten auf Niveau-Entscheidung bzw. Design-Arbeit; übersprungen).

## Umfang
- Drin: Niveau-Auswahl (`onboarding.chooseLevel`, `level.*`), Kartenauswahl + Leitner in `core/`, Lernansicht in `ui/`, UI-Keys in en/de.
- Nicht drin: `requestPersistence()` nach der ersten Lerneinheit (nur wenn Zeit bleibt), Manifest-Screenshots neu (`npm run shot -- --manifest`).

## Plan
1. Logik in `core/` (ohne DOM, `now` als Parameter) + `node:test` in `test/`.
2. Lernansicht in `ui/` mit `el()`, `t()`-Keys, Touch ≥ 44 px.
3. `npm run check`, dann Skill `session-end`.
