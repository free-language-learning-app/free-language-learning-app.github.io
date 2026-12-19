# Session 2026-12-19-03-optik-hoeren-luecke – Optik Hören, Lückentext, Verbformen

**Auftrag:** Optik der Übungen Hören, Lückentext und Verbformen per Screenshot prüfen und ggf. kleine Korrekturen machen.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 3 (Teil 1: `shot --voices`).

## Umfang
- Drin: Screenshots Hören (`--voices`), Lückentext, Verbformen (small width, light/dark); Befunde und Korrekturen an CSS/UI.
- Nicht drin: Handprüfung auf echtem Gerät (Maintainer), Install-Knopf Android (Nr. 1), CI-Nachschau (Nr. 2), weitere Grammatik-Tabellen, Vorlesen im Tipp-Test.

## Plan
1. `npm run shot -- '#/practice' --width 390 --voices` (bzw. Route je Übung), Bilder ansehen, Befunde notieren.
2. Kleine Korrekturen nur über Design-Tokens; Hören-Axe-Scan prüfen (`e2e-speech.mjs`, ggf. axe ergänzen).
3. `npm run build && node scripts/agent/e2e-smoke.mjs`, `npm run check`, dann Skill `session-end`.
