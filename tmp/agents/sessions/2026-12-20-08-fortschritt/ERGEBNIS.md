# Ergebnis – Session 2026-12-20-08 – Fortschrittsansicht

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check` grün (335 Tests, 0 Fehler; 5 alte Lint-Warnungen), `e2e-smoke` grün inkl. axe hell/dunkel auf `#/progress`, Screenshot 390 px de angesehen

## Kurzfassung
`#/progress` war ein Platzhalter und zeigt jetzt: Heute (Tagesziel mit `<progress>`, Serie, Serienschutz, Rekord), anstehende Wiederholungen der nächsten 7 Tage (Balken wie im Wochenrückblick), schwere Wörter des aktuellen Kurses mit Übersetzung und eine Statistik. Logik rein in `core/progress-stats.js`.

## Geändert
- `src/core/progress-stats.js` – neu: `dueForecast`, `hardCards`, `courseStats`, `dayTotals`
- `test/core/progress-stats.test.mjs` – neu, 5 Tests
- `src/ui/views/progress.js` – neu: Ansicht; `src/ui/views/index.js` – Route nutzt sie
- `src/styles/base.css` – `.goal-bar`, `.forecast`, `.hard-row`, `.stats`
- `packs/ui/en.yaml`, `de.yaml` – 1.39.0, 23 neue `progress.*`-Keys
- `scripts/agent/e2e-smoke.mjs` – erste Karteikarte einmal „Nochmal“, Prüfung „progress shows statistics and hard words“
- `docs/ARCHITECTURE.md` D87, `CHANGELOG.md`, `docs/ROADMAP.md`

## Entscheidungen
- Überfällige Karten zählen für heute; Kalender nur vorwärts (7 Tage) → D87
- Schwer = `wrong ≥ right` oder zuletzt falsch (mit `wrong > 0`), schlimmste zuerst, max. 10 → D87
- Ruhemodus blendet den Abschnitt „Heute“ (Serie/Ziel) aus, Kalender/Wörter/Statistik bleiben (D65)
- Ohne Kurs: Link „Kurs wählen“ statt Kalender/Wörter; ganz ohne Daten: Leerzustand mit Maskottchen

## Offen
- Üben-Tab (Multiple Choice, Lückentext, Hören, Verbformen) ändert keine Leitner-Boxen → dort falsche Wörter erscheinen nicht als „schwer“. Bewusst so (D76/D77), ggf. später mit Maintainer klären.
- Auf Chrome Android ansehen (Maintainer).

## Nächster Schritt
Humor (D84) mit Maintainer abstimmen, danach Feld „Falsche Freunde / Eselsbrücke“.

## Hinweise für die nächste Session
- Screenshot mit Lerndaten: `npm run shot -- '#/learn' --width 390 --theme light --lang de --click '.course-row' --click '#choose-level ~ ul .course-row' --click '#learn-now ~ .flash-actions .button' --click '.flash-flip' --click '.flash-edge--again'` + 10× `--click .flash-edge--good` + `--click 'a[href="#/progress"]'` (11× good bricht ab: Runde vorbei).
- Ansicht bekommt `heading`/`empty` aus `views/index.js` übergeben (kein Zirkelimport).
- Kartentext: `card.term`, Übersetzung `card.tr[from]`; Kartensuche über `pack.categories[].cards[]`.
