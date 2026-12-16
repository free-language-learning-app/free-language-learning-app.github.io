# Session 2026-12-16-15-tipp-test – Tipp-Test

**Auftrag:** Tipp-Test (`#/test`) bauen: Antwortprüfung nach Pack-Regeln in `core/` (pure Logik + `node:test`), Leitner auf/ab bis Box 5, Box 0–1 per Erkennen, Box 2+ per Produktion (ARCHITECTURE §8).
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1 (kein Warten auf Maintainer).

## Umfang
- Drin: Antwortprüfung (§5.2/§5.5) in `src/core/`, Leitner-Übergänge, Tests; UI-Ansicht `#/test` (DOM only, neue Keys in `packs/ui/en.yaml` + `de.yaml`).
- Nicht drin: Wischgesten (Nr. 2), Wortlisten (Nr. 3), Design-Kurs-Übernahme (Nr. 4), XP.

## Plan
1. §8 und §5.2/§5.5 per `md-section.mjs` lesen; vorhandene `core/leitner.js` und `ui/views/flashcards.js` prüfen.
2. Core-Logik + Tests in `test/`.
3. UI-Ansicht `#/test`, Keys per Grep anhängen.
4. `npm run check`, dann Skill `session-end`.
