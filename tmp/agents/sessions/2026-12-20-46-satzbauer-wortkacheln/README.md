# Session 2026-12-20-46-satzbauer-wortkacheln – Satzbauer (Wortkacheln)

**Auftrag:** Neue Übungsart „Satzbauer“ implementieren, bei der ein `example`-Satz aus gemischten Wortkacheln zusammengesetzt wird (nutzt bestehende Karten).
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1 (Phase 6 Priority 2, erster Teil).

## Umfang

- Drin: Kernlogik (`src/core/`) für Tokenisierung/Mischen/Prüfung von `example`-Sätzen + Tests, UI-Ansicht unter `src/ui/` + Routing/Verlinkung im Übungsbereich, UI-Texte (`packs/ui/en.yaml`, `de.yaml`).
- Nicht drin: „Paare zuordnen“ (kommt als nächste Aufgabe in STATUS).

## Plan

1. Bestehende Übungslogik/Views und UI-Strings prüfen (`src/core/`, `src/ui/`, `packs/ui/`).
2. Core-Logik + Unit-Tests + UI-Einbindung mit Design-Tokens, Barrierefreiheit und Lizenzkopf.
3. `npm run build && npm run check` (und passender E2E-Check), dann Skill `session-end`.
