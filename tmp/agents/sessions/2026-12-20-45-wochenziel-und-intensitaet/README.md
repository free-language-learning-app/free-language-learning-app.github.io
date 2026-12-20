# Session 2026-12-20-45-wochenziel-und-intensitaet – Wochenziel & Intensität

**Auftrag:** Optionales Wochenziel und Tagesintensität (5/15/30) als letzter Phase-6-Priority-1-Quick-Win umsetzen.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1

## Umfang
- Drin: Kernlogik (Settings/Zielberechnung), UI in Einstellungen & Lernen/Fortschritt, i18n (`en`/`de`), Tests, E2E-Prüfung.
- Nicht drin: Weitere Alltagsthemen, Phase-5-Aufgaben (Firefox/WebKit-E2E, Lighthouse).

## Plan
1. Bestehende Settings-/Streak-/Fortschritts-Logik und UI-Stellen prüfen.
2. Wochenziel & Tagesintensität (5/15/30) in `src/core/`, `src/ui/` und `packs/ui/{en,de}.yaml` umsetzen + Tests.
3. `npm run check` und passende E2E-Checks, dann Skill `session-end`.
