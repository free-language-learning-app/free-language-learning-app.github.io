# Session 2026-12-20-06-reaktions-animationen – Kleine Reaktions-Animationen

**Auftrag:** Kleine Reaktions-Animationen einbauen: Karte wackelt bei Fehler, Maskottchen hüpft bei Serie. Nur bei `prefers-reduced-motion: no-preference`.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 2 (Nr. 1 wartet auf Maintainer-Entscheidung zum Humor-Ton, Nr. 4 wartet auf ersten Pack-PR; übersprungen).

## Umfang
- Drin: CSS-Animationen (Tokens, logische Properties, keine Motion bei Reduced Motion), Auslöser an Lernkarte/Tipp-Test, Prüfung im E2E-Smoke oder `e2e-confetti`-Stil.
- Nicht drin: Fortschrittsansicht (STATUS Nr. 3), Falsche-Freunde-Feld (wartet auf Humor-Entscheidung).

## Plan
1. Auslöser und Klassen in `src/ui/` finden (Karteikarte, Serie-Anzeige, Maskottchen), Logik bleibt in `core/` unverändert.
2. CSS-Keyframes mit `prefers-reduced-motion` absichern, Touch-Ziele und Fokus unberührt lassen.
3. E2E-Abdeckung prüfen (ggf. Erweiterung von `e2e-confetti.mjs`), `npm run check`, dann Skill `session-end`.
