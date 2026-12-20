# Session 2026-12-20-51-kontextwechsel-box3 – Kontextwechsel ab Leitner-Box 3

**Auftrag:** Kontextwechsel ab Leitner-Box 3 umsetzen: Karten in Box 0–1 werden als Einzelwörter geübt, ab Box 3 im Kontext (Beispielsatz als Lückentext oder Hören).
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1 (Phase 6 Priority 2)

## Umfang
- Drin: Kernlogik für kontextabhängige Übungsauswahl nach Leitner-Box, Integration in den Übungs-/Lernablauf, Tests (`node:test`) und E2E-Prüfung.
- Nicht drin: „Aha“-Karten (optionale Pack-Felder `mnemonic`, `falseFriend`, `note`), weitere Alltagsthemen, Firefox/WebKit-E2E.

## Plan
1. Bestehende Übungsauswahl und Leitner-Logik in `src/core/` und `src/ui/` prüfen.
2. Kontextwechsel-Regel (Box 0–1 Einzelwort, ab Box 3 Beispielsatz als Lückentext oder Hören) mit Tests implementieren.
3. `npm run check`, dann Skill `session-end`.
