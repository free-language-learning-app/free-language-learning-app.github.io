# Ergebnis – Session 2026-12-17-04 – Gamification: Abzeichen

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check` grün (320 Tests, Budgets ok, 2 alte Lint-Warnungen in `test/scripts/build.test.mjs`); `e2e-topics.mjs` grün

## Kurzfassung
Erste Abzeichen (9 Stück) werden bei jedem Lesen aus Fortschritt (alle Kurse) und `days` berechnet (D63), nichts wird gespeichert. Sie stehen auf der Lernkarte als zugeklapptes `<details>` „Abzeichen: n von 9“, erst ab dem ersten Abzeichen.

## Geändert
- `src/core/badges.js` – neu: `BADGES` (id/stat/min), `badgeStats`, `badgeList`
- `src/core/gamification.js` – Serien-Lauf als `walk()`/`bridge()` herausgezogen, neu `bestStreak()`; `streakInfo` unverändert
- `src/core/learner-store.js` – `loadAllProgress()` (alle Packs, Key `packId/cardId`)
- `src/ui/badges.js` – neu: `badgesBox()`; `src/ui/views/course.js` lädt Stats und zeigt die Box unter der Tagesziel-Zeile
- `src/styles/base.css` – `.awards`, `.award*` (Stern per `content: "★" / ""`, Zustand als `visually-hidden`-Wort)
- `packs/ui/en.yaml`, `de.yaml` 1.21.0 – Keys `badges.*`, `badge.<id>.name/.hint`; `test.right` entfernt
- `test/core/badges.test.mjs` – neu (7 Tests); ARCHITECTURE D63, ROADMAP, CHANGELOG Unreleased

## Entscheidungen
- Abzeichen berechnet statt gespeichert; Serien-Abzeichen nach bester Serie, nicht aktueller → D63
- Ids camelCase, weil UI-Keys keine Bindestriche erlauben (`ui-pack.schema.yaml` propertyNames)
- CSS-Klasse `award`, weil `.badge` schon der Update-Zähler ist

## Release
- v0.43.0 (Commit `17a61ef` vom Maintainer + `8c7a13d chore(release)`) per `release-push.mjs` live; `gh release view v0.43.0` zeigt `sbom.cdx.json`

## Offen
- Nachteule, Frühaufsteher, perfekter Test, Niveau komplett, „Willkommen zurück“: brauchen Ereignisdaten (Uhrzeit/Testergebnis je Runde) – noch nicht erfasst
- Kein Screenshot mit verdienten Abzeichen (frischer Browser hat keinen Fortschritt); Optik nur per Code geprüft

## Nächster Schritt
Wochenrückblick (§9) aus dem `days`-Store, oder Ruhemodus (`settings`), der Serie/XP/Abzeichen ausblendet.

## Hinweise für die nächste Session
- Neues Abzeichen = eine Zeile in `BADGES` + zwei Keys `badge.<id>.name/.hint` in en/de; neue Statistik in `badgeStats` ergänzen.
- Neue Statistik mit Ereignisdaten (z. B. Uhrzeit) → in den `days`-Record schreiben (wie XP, D62), nicht in einen eigenen Store.
- `.badge`-Klasse ist belegt (Pack-Updates); Abzeichen heißen im CSS `award`.
