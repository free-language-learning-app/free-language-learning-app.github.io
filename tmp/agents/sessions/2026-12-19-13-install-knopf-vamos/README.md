# Session 2026-12-19-13-install-knopf-vamos – Install-Knopf Android + ¡Vamos!-Export

**Auftrag:** Handprüfung des Install-Knopfs auf Android vorbereiten (Checkliste für den Maintainer) und den ¡Vamos!-Export nach `../spanish-learning-app` vorbereiten. Commit/Deploy dort erst nach Bestätigung.
**Quelle:** Nutzerauftrag (Coordinator: „ja, mach alles wie vorgeschlagen“) + STATUS „Nächste Aufgaben“ Nr. 1

## Umfang
- Drin: Checkliste Android-Handprüfung (Chrome + Firefox Android, Install-Knopf vor/nach Deinstallation, About-Version, Update-Toast); Prüfung des Export-Stands in `../spanish-learning-app`; `npm run check` falls Code geändert wird.
- Nicht drin: Commit/Push/Deploy im Nachbar-Repo (nur nach Bestätigung); Push im Hauptrepo (Rückfrage); Reach-R2-Punkte, Scorecard (warten auf Maintainer).

## Plan
1. Stand Install-Knopf prüfen (`src/ui/install.js`, Commit `7e64c38` „show install button again after an uninstall on Android“) und Android-Checkliste schreiben.
2. Export-Stand in `../spanish-learning-app` prüfen: STATUS nennt Branch `feature/oberflaeche` mit uncommitteten Änderungen; Stand beim Start war Branch `main`, sauber (Commit `e964cbf`). Erst klären, dann nichts committen.
3. `npm run check`, dann Skill `session-end`.
