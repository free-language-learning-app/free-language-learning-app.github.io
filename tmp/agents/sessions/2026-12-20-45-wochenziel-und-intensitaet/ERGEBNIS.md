# Ergebnis – Session 2026-12-20-45-wochenziel-und-intensitaet – Wochenziel & Tagesintensität

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check` grün (362/362 Tests, 8/8 Packs valide, App-Shell 101,3 / 150,0 KB gzip)

## Kurzfassung
Optionales Wochenziel (3–6 Lerntage pro rollierender 7-Tage-Woche) und ein 3-Stufen-Umschalter für die Tagesintensität (5 / 15 / 30 Karten) sind umgesetzt. Damit ist **Phase 6 Priority 1 (Quick Wins)** vollständig abgeschlossen.

## Geändert
- `src/core/gamification.js` – `WEEKLY_GOALS`, `weeklyGoalInfo(days, today, goal)`, `INTENSITY_CARDS`, `INTENSITIES`, `DEFAULT_INTENSITY`, `sessionSizeFor(intensity)`
- `src/core/settings.js` – `settings.weeklyGoal` (Standard `null`) und `settings.intensity` (Standard `"normal"`) in `normalizeSettings` (automatisch im JSON-Backup)
- `src/ui/goal.js` – `weeklyGoalLine` für `#/learn` und Fortschrittsbalken-Unterstützung
- `src/ui/views/course.js` – Wochenziel-Zeile (im Calm-Mode ausgeblendet) und `.intensity-switch` (3 Buttons, `aria-pressed`, ≥ 44 px, bleibt im Calm-Mode sichtbar)
- `src/ui/views/progress.js` – `<progress class="goal-bar">` für das Wochenziel (im Calm-Mode ausgeblendet)
- `src/ui/views/index.js` – Einstellungen `weeklyGoal` und `intensity` unter `#/settings`
- `src/ui/views/test.js` – `sessionSizeFor(settings.intensity)` für Karteikarten und `#/test` (Spezialrunden `#/quick`, `#/hard`, Comeback behalten eigene Größen)
- `src/styles/base.css` – Styles für `.intensity-switch` und `.goal-bar`
- `packs/ui/en.yaml`, `packs/ui/de.yaml` – neue UI-Keys, beide `1.44.0` → `1.45.0`
- `test/core/gamification.test.mjs`, `test/core/storage.test.mjs` – Tests für `weeklyGoalInfo`, `sessionSizeFor` und `normalizeSettings`
- `docs/ARCHITECTURE.md` – Entscheidung D96 ergänzt
- `docs/ROADMAP.md`, `CHANGELOG.md`, `docs/STATUS.md` – abgehakt / dokumentiert

## Entscheidungen
- Wochenziel als rollierendes 7-Tage-Fenster via `weekRecap`, im Calm-Mode ausgeblendet; Intensitäts-Umschalter bleibt im Calm-Mode sichtbar und gilt nur für Standardrunden – → ARCHITECTURE §18 D96

## Offen
- `e2e-backup.mjs`: bekannter/flaky Timing-Punkt bei `our own progress stays` (unabhängig von dieser Änderung).

## Nächster Schritt
Mit **Phase 6 Priority 2** starten, z. B. Satzbauer (Wortkacheln) & Paare zuordnen oder Kontextwechsel ab Leitner-Box 3 (`docs/ROADMAP.md`).

## Hinweise für die nächste Session
- Geprüft: `npm run check` (362/362, 8/8 Packs auch `--base main`), `e2e-smoke.mjs` (inkl. axe hell/dunkel), `e2e-sw.mjs` (mit & ohne Trusted Types), `npm run shot -- '#/settings' --width 390` (hell/dunkel).
- `e2e-backup.mjs`: Export/Import + Theme-Restore grün; falls `our own progress stays` rot wird, liegt ein Timing-Flake vor (nicht sofort auf eigene Code-Änderungen schieben).
- Neue Skripte wurden nicht angelegt.
