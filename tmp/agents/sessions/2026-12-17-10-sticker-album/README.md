# Session 2026-12-17-10-sticker-album – Sticker-Album

**Auftrag:** Sticker-Album einführen: ist eine Kategorie je Niveau fertig, gibt es einen Maskottchen-Sticker (ARCHITECTURE §9).
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1 (Gamification weiter). Nr. 2 (¡Vamos!-Export, Commit + Deploy) übersprungen: wartet auf Zustimmung des Maintainers.

## Umfang
- Drin: Logik in `core/` (Fertig-Status je Kategorie/Niveau, Sticker-Liste) mit `node:test`; Anzeige in `ui/` hinter `!settings.calmMode`; Keys in `packs/ui/en.yaml` + `de.yaml`; Decision-Zeile in ARCHITECTURE §18.
- Nicht drin: Feiern (Rang-Aufstieg, Ziel erreicht, Maskottchen-Reaktion, WebAudio) – kommt als nächste Aufgabe in STATUS.

## Plan
1. ARCHITECTURE §9 per `md-section.mjs` lesen; vorhandene Fortschrittsdaten (`core/ranks.js`, `core/badges.js`) als Vorlage nutzen.
2. Core-Logik + Tests, Sticker-Daten über Design-Pack (Maskottchen-Assets), keine Literal-Texte im Code.
3. UI-Anzeige (Ruhemodus beachten), `npm run check`, dann Skill `session-end`.
