# Session 2026-12-20-43-problemwoerter-knacken – Problemwörter knacken (5er-Runde)

**Auftrag:** Phase-6-Priority-1-Quick-Win „Problemwörter knacken (5er-Runde)“ umsetzen – gezielte Kurzrunde für die schwierigsten Wörter der Lernenden.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1 (`docs/ROADMAP.md`, Phase 6 Priority 1)

## Umfang
- Drin: Kernlogik für Problemwörter-Auswahl in `src/core/` + Unit-Tests, UI-Einstieg/Runde in `src/ui/` + `packs/ui/{en,de}.yaml`, gezielter E2E-Check.
- Nicht drin: Weitere Phase-6-Quick-Wins (Eselsbrücke, Wochenziel), neue Alltagsthemen, Firefox/WebKit-E2E.

## Plan
1. `docs/ROADMAP.md` (Phase 6) & bestehende Übungs-/Rundenlogik (`#/quick`, `#/progress`, SRS) sichten.
2. Core-Logik + Tests + UI + `packs/ui/{en,de}.yaml` (inkl. Versionsbump) implementieren.
3. `npm run check` + gezielten E2E-Test ausführen, D-Nummer in `docs/ARCHITECTURE.md` ergänzen, dann Skill `session-end`.
