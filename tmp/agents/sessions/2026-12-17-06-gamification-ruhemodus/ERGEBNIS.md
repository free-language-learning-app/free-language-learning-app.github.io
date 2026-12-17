# Ergebnis – Session 2026-12-17-06 – Gamification: Ruhemodus

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check` grün (324/324, 2 Biome-Warnungen schon vorher); `e2e-confetti` + `e2e-topics` grün

## Kurzfassung
Neue Einstellung „Ruhemodus“ (`settings.calmMode`, Default aus). An: Lernkarte ohne Serie, Tagesziel, Abzeichen, Wochenrückblick; Rundenende (Karteikarten + Tipp-Test) ohne Ziel-Zeile und Konfetti. Daten (XP, `days`, Abzeichen) werden weiter erfasst.
Auf Wunsch des Maintainers: „Release closing Phase 3/4“ aus der Roadmap entfernt; Releases hängen nicht an Phasen.

## Geändert
- `src/core/settings.js` – Feld `calmMode` (boolean) + Validierung
- `src/ui/views/course.js` – Lernkarte: Belohnungs-Zeilen nur ohne Ruhemodus
- `src/ui/views/flashcards.js`, `src/ui/views/test.js` – Rundenende: Ziel-Zeile + Konfetti nur ohne Ruhemodus
- `src/ui/views/index.js` – `calmField`: Checkbox (`.choice`) mit Hinweis (`aria-describedby`) in Einstellungen
- `packs/ui/en.yaml`, `de.yaml` – `settings.calmMode`, `settings.calmModeHint`; Version 1.23.0
- `test/core/storage.test.mjs` – Default + ungültige Werte
- `docs/ARCHITECTURE.md` – D65, §9 verweist darauf; `docs/ROADMAP.md` – Haken, Release-Phasen-Zeilen raus, Kopf-Hinweis; `CHANGELOG.md` Unreleased

## Entscheidungen
- Ein Schalter, nur Anzeige-Gate; Erfassung läuft weiter → ARCHITECTURE §18 D65

## Offen
- Kein E2E für den Ruhemodus selbst (Gate ist eine Zeile je Stelle; bestehende E2E decken Default ab)

## Nächster Schritt
Sanfter Spenden-Hinweis nach Meilenstein (§14) – im Ruhemodus ebenfalls ausblenden.

## Hinweise für die nächste Session
- Neue Belohnungs-Anzeige (Ränge, Sticker, Spenden-Hinweis, Feier) → hinter `!ctx.settings.calmMode` stellen.
- Neues Settings-Feld → `DEFAULT_SETTINGS` + `VALID` + beide `deepEqual`-Tests in `storage.test.mjs` (Zeile ~53 und ~108).
