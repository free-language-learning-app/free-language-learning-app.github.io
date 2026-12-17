# Ergebnis – Session 2026-12-17-09 – Gamification: Ränge pro Kurs

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check` grün (336 Tests, 0 Fehler; Biome 2 Warnungen, schon vorher da); `validate --base main` 7 Packs gültig; E2E nicht gelaufen (kein Chrome im PATH)

## Kurzfassung
Jeder Kurs hat jetzt einen Rang (1–6) nach „Wörtern getroffen“ (Karten des Kurses, die mindestens einmal bewertet wurden). Die Lernkarte zeigt „Rang: Tapas Tourist · noch 12 Wörter bis Churro Chaser“, im Ruhemodus ausgeblendet. Namen kommen aus dem Design-Pack, sonst aus dem UI-Pack.

## Geändert
- `src/core/ranks.js` – neu: `RANKS` (1/25/100/250/500/1000), `rankInfo(progress)`, `rankName(t, designTexts, rank)`
- `test/core/ranks.test.mjs` – 6 Tests (Schwellen, Top-Rang, Box fällt ≠ Rang fällt, Namens-Fallback einzeln)
- `src/ui/views/course.js` – `rankLine()` auf der Lernkarte, vor der Serie, hinter `!calmMode`
- `packs/ui/en.yaml`, `de.yaml` 1.26.0 – `progress.rank`, `progress.rankNext` (Plural), `rank.r1`…`rank.r6`
- `schemas/design-pack.schema.yaml` – `texts.<locale>.ranks` (Liste, max 6)
- `packs/designs/es/design.yaml` 1.2.0 – Rang-Namen en/de (Tapas Tourist …)
- `docs/ARCHITECTURE.md` – D68, §9 ergänzt; `CHANGELOG.md` Unreleased

## Entscheidungen
- Maß = Wörter getroffen (`seen > 0`), fällt nie – Vergessen kostet keinen Rang; berechnet beim Lesen wie D60/D63 → ARCHITECTURE §18 D68
- Nicht XP pro Kurs: XP liegt pro Tag, nicht pro Kurs, im `days`-Store

## Offen
- Rang-Aufstieg feiern (Teil „Feiern“), Sticker-Album
- E2E-Sichtprüfung der Lernkarte (kein Browser in dieser Session)

## Nächster Schritt
Sticker-Album (§9): Kategorie je Niveau fertig → Maskottchen-Sticker.

## Hinweise für die nächste Session
- UI-Keys: jedes Segment muss mit Buchstaben beginnen (`rank.r1`, nicht `rank.1`) – Schema-Pattern der UI-Packs.
- Neuer Rang = Wert in `RANKS` + Key `rank.r<n>` in en/de + `maxItems` im Design-Schema anheben.
- Rang-Aufstieg erkennen: `rankInfo` vor und nach der Runde vergleichen (Fortschritt liegt in `session.progress`).
