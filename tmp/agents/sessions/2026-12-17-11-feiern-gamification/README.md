# Session 2026-12-17-11-feiern-gamification – Feiern (Gamification)

**Auftrag:** Feiern nach Lernrunden einbauen: Rang-Aufstieg, Tagesziel erreicht, neuer Sticker. Maskottchen-Reaktion, WebAudio optional (aus Default prüfen).
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1 (weiter)

## Umfang
- Drin: Erkennen der drei Ereignisse vor/nach der Runde (Logik in `core/`, Tests in `test/`), Anzeige am Rundenende in `ui/` hinter `!settings.calmMode`, Texte als `t()`-Keys bzw. Design-Texte, Ruhemodus respektieren, reduced motion beachten.
- Nicht drin: Sticker-Box per Screenshot prüfen (braucht vollständigen Slot, eigener Schritt); ¡Vamos!-Export und Pack-PR-Action (STATUS Nr. 2 und 3).

## Plan
1. `core/` : Vorher/nachher-Vergleich (Rang via `core/ranks.js`, Ziel via Tagesziel-Logik, Sticker via `stickerAlbum`), nichts speichern.
2. `ui/` : Feier-Zeile/-Layer am Rundenende, Maskottchen-Reaktion aus Design; Texte in `packs/ui/en.yaml` + `de.yaml`.
3. Tests `node --test`; bei Rundenende-Änderung `node scripts/agent/e2e-confetti.mjs`.
4. `npm run check`, dann Skill `session-end`.

## Hinweise aus Session 10 (sticker-album)
- `stickerAlbum` nutzt `levelCards(pack, from, levels[0])`.
- „Neuer Sticker“: vorher/nachher `stickerAlbum` am Rundenende vergleichen, nichts speichern.
- Neue D-Nummer nach D69 (`grep -o "^| D[0-9]*" docs/ARCHITECTURE.md | tail -1`).
