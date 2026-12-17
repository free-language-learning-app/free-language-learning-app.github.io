# Session 2026-12-17-09-gamification-raenge – Ränge

**Auftrag:** Gamification weiter mit Rängen (Stufen aus XP), sauber hinter `calmMode` und ohne `new Date()` in core.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1 (Gamification weiter: Ränge, Sticker-Album, Feiern); Nutzerauftrag „weiter“.

## Umfang
- Drin: Rang-Logik als reine Funktion in `core/gamification.js` (oder neues Modul in `core/`), Tests in `test/`, Anzeige auf der Lernkarte hinter `!ctx.settings.calmMode`, Texte als `t()`-Keys in `packs/ui/en.yaml` und `de.yaml`, D-Nummer ab D68 in ARCHITECTURE §18.
- Nicht drin: Sticker-Album und Feiern (bleiben als nächste Aufgabe in STATUS); ¡Vamos!-Export (wartet auf Zustimmung).

## Plan
1. Bestand prüfen: `core/gamification.js`, `core/badges.js`, Ruhemodus-Stellen (Grep auf `calmMode`), XP-Speicherung im `days`-Record.
2. Rang-Funktion als pure Logik + Tests (`node:test`), Stufen aus XP-Summe.
3. Anzeige in `ui/` (DOM only), Keys in `en.yaml` + `de.yaml`, `npm run validate` bei Pack-Änderung.
4. `npm run check`, dann Skill `session-end`.
