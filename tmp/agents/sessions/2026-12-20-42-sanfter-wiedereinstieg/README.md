# Session 2026-12-20-42-sanfter-wiedereinstieg – Sanfter Wiedereinstieg nach Pause

**Auftrag:** Nächsten Phase-6-Priority-1-Quick-Win umsetzen: sanfter Wiedereinstieg nach Pause (mit Core-Logik, Tests, UI und i18n).
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1

## Umfang

- Drin: Kernlogik + `node:test`, UI-Integration (z. B. Start-/Learn-Hinweis oder sanfte Runde), i18n (`en`/`de`), E2E/Checks.
- Nicht drin: Weitere Quick Wins (harte Wörter knacken, persönliche Eselsbrücke, Wochenziel & Intensität).

## Plan

1. Abschnitt zu „sanfter Wiedereinstieg nach Pause“ in `docs/ROADMAP.md` (Phase 6) und bestehende `src/core/`-/`src/ui/`-Logik prüfen.
2. Core-Funktion + Tests implementieren, UI + Übersetzungen anbinden.
3. `npm run check` und ggf. E2E ausführen, dann Skill `session-end`.
