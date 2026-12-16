# Session 2026-12-16-20-design-auswahl – Design-Auswahl und OFL-Font

**Auftrag:** In den Einstellungen lässt sich ein Design wählen; ein Design nutzt einen echten OFL-Font, und der Font-Pfad (FontFace nach SHA-256) ist im Browser geprüft.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1 (Nr. 2 Wortlisten wartet auf Niveau-Entscheidung des Maintainers, übersprungen).

## Umfang
- Drin: Design-Auswahl in Settings (core/ui), Design-Pack mit OFL-Font inkl. Lizenz/Sources, Font-Pfad per shot prüfen
- Nicht drin: Wortlisten-Import, Niveau-Entscheidung, Install-Anleitungen auf echten Geräten

## Plan
1. Ist-Stand lesen: Settings-View, Design-Loader (ui/packs.js, core/design), vorhandene Designs
2. Design-Auswahl in core (Logik) + ui (DOM), Setting speichern, Tests in test/
3. Design-Pack mit OFL-Font anlegen oder erweitern (`npm run new-pack`), Lizenz in `sources`
4. `npm run check`, `npm run shot -- '#/settings'`, Font-Pfad im Browser prüfen, dann Skill `session-end`
