# Session 2026-12-19-02-hoeren-uebung – Übungsart Hören (Tab „Üben“)

**Auftrag:** Nächste Übungsart „Hören“ im Tab „Üben“ (Phase 4) als Muster wie Multiple Choice (D76) und Lückentext (D77) anlegen. Vorher gemeinsamen Baustein für getippte Runden (Verbformen + Lückentext) herausziehen.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 3 (Nr. 1 und 2 warten auf Handprüfung am Gerät, Zustimmung zum Push bzw. Push/CI-Lauf)

## Umfang
- Drin: Prüfen der Muster `core/exercises/*` und `ui/views/practice/*`; gemeinsamer Baustein für getippte Runden; Hören-Runde (Sprachausgabe per `core/speech.js`, nur wenn Gerätestimme da); Tests in `test/`; E2E-Smoke-Erweiterung; neue UI-Keys in `packs/ui/en.yaml` + `de.yaml`.
- Nicht drin: Tabellen de Präteritum / en past simple, Vorlesen im Tipp-Test, Pack-Autor-Anleitung (bleiben als nächste Aufgaben in STATUS).

## Plan
1. Muster lesen (`core/exercises/cloze.js`, `ui/views/practice/cloze.js`, `core/speech.js`), Baustein-Schnitt festlegen.
2. Gemeinsamen Baustein für getippte Runden extrahieren, Tests grün halten.
3. Hören-Übung in core (Logik zuerst) + ui, Keys, E2E-Smoke-Route.
4. `npm run check`, dann Skill `session-end`.
