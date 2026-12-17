# Session 2026-12-17-14-optik-befunde – Optische Befunde aus Session 13

**Auftrag:** Die drei offenen optischen Befunde aus Session 13 beheben: `#/more`-Links ohne Innenabstand, `<details>`-Summary von Abzeichen/Sticker ohne Aufklapp-Zeichen, Sticker-Album (188 Einträge) nach Thema gruppieren oder kürzen.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1 (kein Warten auf den Maintainer).

## Umfang
- Drin: CSS/UI-Fixes in `src/` für die drei Befunde, Sichtprüfung per `npm run shot`, `npm run check`.
- Nicht drin: ¡Vamos!-Export und Pages-Deploy (STATUS Nr. 2, wartet auf Zustimmung); Pack-PR-Prüfung als Action (STATUS Nr. 3).

## Plan
1. Ist-Zustand per `npm run shot` (`#/more`, `#/learn` mit Abzeichen/Sticker-Summary) festhalten.
2. CSS-Fixes (Design-Tokens, Logical Properties, Touch-Ziele ≥ 44 px); Album-Gruppierung nach Thema, falls ohne Umbau machbar.
3. Shot erneut, `npm run check`, dann Skill `session-end`.
