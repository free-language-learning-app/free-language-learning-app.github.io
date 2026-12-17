# Session 2026-12-17-12-webaudio-toene – WebAudio-Töne (Opt-in)

**Auftrag:** Kurze WebAudio-Töne als Opt-in: `settings.sounds`, Default aus, im Ruhemodus stumm. Am Ende stehen Tonfolgen-Logik mit Test, ein UI-Abspieler und ein Schalter in den Einstellungen.
**Quelle:** Nutzerauftrag (Coordinator), zugleich STATUS „Nächste Aufgaben“ Nr. 1 (optionaler Teil).

## Umfang
- Drin: `core/` Tonfolgen (pure Logik, `now` als Parameter) + `node:test` in `test/`; `ui/` Abspieler (nur DOM/WebAudio); Schalter „Töne“ in Einstellungen mit `t()`-Keys (en + de); Stummschaltung bei `settings.calmMode`.
- Nicht drin: Sprach- oder Online-Audio, Pack-Änderungen, Pack-PR-Action (STATUS Nr. 3).
- Budget: App-Shell liegt bei 58,9/60 KB gzip. Neuer Code klein halten, `npm run build` prüft das.

## Plan
1. Core: Tonfolgen-Modul + Tests (`node --test`, nicht pro Ordner).
2. UI: Abspieler (WebAudio, lazy Context nach Nutzergeste), Schalter in Einstellungen, Keys in `packs/ui/en.yaml` + `de.yaml`.
3. `npm run check` (Budget), dann Skill `session-end`.
