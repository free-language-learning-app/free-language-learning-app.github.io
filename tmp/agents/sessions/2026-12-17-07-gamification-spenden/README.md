# Session 2026-12-17-07-gamification-spenden – Spenden-Hinweis nach Meilenstein

**Auftrag:** Sanfter Spenden-Hinweis nach einem Meilenstein (§14 ARCHITECTURE), im Ruhemodus ausgeblendet. Keine Druckknöpfe, nur einmalige, zurückhaltende Zeile mit Link über `app.config.json` `donate` (nur https).
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1 (Gamification weiter), Nutzer-Auftrag „weiter“.

## Umfang
- Drin: Meilenstein-Logik in `core/` (pure, `now` übergeben, Tests in `test/`), Anzeige in `ui/` hinter `!ctx.settings.calmMode`, Texte als `t()`-Keys in `packs/ui/en.yaml` + `de.yaml`, Link über `outLink()`.
- Nicht drin: Ereignis-Abzeichen (Nachteule, perfekter Test) – bleibt als nächste Aufgabe in STATUS.
- Nicht drin: ¡Vamos!-Export/Deploy (Nr. 2) – wartet auf Zustimmung des Maintainers.

## Plan
1. Meilenstein-Schwellen und Einmal-Merker (Settings- oder Learner-Feld) in `core/`, mit Tests; neues Settings-Feld → `DEFAULT_SETTINGS` + `VALID` + `deepEqual`-Tests in `storage.test.mjs`.
2. Hinweis-Zeile in der Lernkarte bzw. Rundenende, hinter `calmMode`; Keys in en/de.
3. `npm run check`, dann Skill `session-end` (ERGEBNIS, INDEX, STATUS, ROADMAP).
