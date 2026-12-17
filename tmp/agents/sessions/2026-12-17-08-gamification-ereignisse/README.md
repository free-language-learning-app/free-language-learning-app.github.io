# Session 2026-12-17-08-gamification-ereignisse – Ereignis-Abzeichen

**Auftrag:** Ereignis-Abzeichen (z. B. Nachteule, perfekter Test) ergänzen, berechnet über Felder im `days`-Record.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1 (Aufgabe Nr. 2 wartet auf Zustimmung, übersprungen)

## Umfang
- Drin: neue Abzeichen in `core/badges.js` (`BADGES` + Keys `badge.<id>.name/.hint`), nötige `days`-Felder in `normalizeDay` + `addExercise`, Tests.
- Nicht drin: ¡Vamos!-Export/Pages-Deploy, Sprach-Pack-Split-E2E (STATUS Nr. 2).

## Plan
1. Ereignisse und Felder festlegen (Uhrzeit für Nachteule, Test-Ergebnis für perfekten Test), `now` als Parameter.
2. Abzeichen + Übersetzungen in `packs/ui/en.yaml` und `de.yaml`, Tests mit `deepEqual` mitziehen.
3. `npm run check`, dann Skill `session-end`.
