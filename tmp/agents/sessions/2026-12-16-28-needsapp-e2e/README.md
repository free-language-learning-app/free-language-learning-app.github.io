# Session 2026-12-16-28-needsapp-e2e – E2E für needsApp

**Auftrag:** E2E-Test in `e2e-sw` für den Fall, dass ein Pack eine neuere App braucht (`needsApp`): App-Update-Prüfung und passender Hinweis werden im Browser geprüft.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1 (Task-Aufgabe „weiter“, nicht auf den Maintainer wartend)

## Umfang
- Drin: `needsApp`-Szenario in `agent/e2e-sw.mjs` (vorhandenes Script erweitern, kein Zwilling), ggf. minimale Anpassung an Pack-Update-Logik, Tests grün
- Nicht drin: Storage-Migrationen, App-Shell-Budget, Wortlisten (eigene Nächste-Aufgaben-Punkte)

## Plan
1. `e2e-sw.mjs` lesen (nur die relevanten Abschnitte), Stelle für needsApp-Pack finden
2. Szenario ergänzen, `npm run build && node scripts/agent/e2e-sw.mjs` laufen lassen
3. `npm run check`, dann Skill `session-end`
