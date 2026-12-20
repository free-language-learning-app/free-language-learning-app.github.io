# Ergebnis – Session 2026-12-20-10 – Release v0.86.0

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check`: grün (exit 0, alle Budgets ok)

## Kurzfassung
App-Release v0.86.0: CHANGELOG „Unreleased“ datiert, Commit `chore(release): v0.86.0`, Tag `v0.86.0`,
gepusht mit `release-push.mjs`. Pages-Deploy (Run 50604362633) live, GitHub-Release mit `sbom.cdx.json`.
Enthält Reaktionen (D85), Lernkarte mittig/Maskottchen-Stimmung (D86), Fortschrittsseite (D87), weitere Verbzeiten.

## Geändert
- `CHANGELOG.md` – Abschnitt `[0.86.0] – 2026-12-20`; Vergleichs-Links unten für 0.86.0 und 0.81.0 nachgetragen (0.81.0 fehlte seit dem letzten Release)

## Entscheidungen
- Kein abweichender Versionssprung – Version 0.86.0 kam bereits aus den Commits (D25).
- README.de.md nicht angefasst – README.md seit v0.81.0 unverändert.

## Offen
- Maintainer: About zeigt 0.86.0, Update-Toast in der installierten App; D85/D86/D87 auf Chrome Android ansehen.

## Nächster Schritt
Humor-Ton (D84) mit dem Maintainer abstimmen (STATUS „Nächste Aufgaben“ 1).

## Hinweise für die nächste Session
- CHANGELOG-Links unten (`[Unreleased]`, `[x.y.z]`) **vor** dem Release-Commit mitziehen – diesmal erst nachträglich im Session-End-Commit; bei v0.81.0 ganz vergessen.
- `release-push.mjs` lief ohne Nacharbeit durch („ok: 0.86.0 is live“); `gh release view` zeigte die SBOM ~30 s danach.
