# Ergebnis – Session 2026-12-17-10 – Sticker-Album

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check`: grün, 340 Tests, Budgets ok (2 alte Biome-Warnungen in `test/scripts/build.test.mjs`)

## Kurzfassung
Sticker-Album je Kurs: ein Sticker pro Thema × Niveau, verdient, sobald jede Karte darin mindestens einmal gewusst wurde. Anzeige als `<details>` „Sticker: x von y“ auf der Lernkarte (Raster, offene Felder mit „?“ und „Noch n Karten“), im Ruhemodus aus. Design-Packs können `stickers` (Symbole) liefern, sonst Themen-Emoji. Außerdem Roadmap-Punkt „Pack-PR-Prüfung per GitHub Action“ (Wunsch des Maintainers).

## Geändert
- `src/core/stickers.js` – `stickerAlbum(pack, from, progress, designStickers)`, `FALLBACK_STICKER` (neu)
- `test/core/stickers.test.mjs` – 4 Tests (neu)
- `src/ui/stickers.js` – `stickersBox(t, album, names)` (neu)
- `src/ui/views/course.js` – Album über alle Themen berechnen, Box nach den Abzeichen
- `src/app.js` – `ctx.stickers` aus Design
- `src/styles/base.css` – `.sticker-list`, `.sticker`, `.sticker-earned`
- `schemas/design-pack.schema.yaml` – `stickers` (≤ 24 Symbole)
- `packs/designs/es/design.yaml` 1.3.0 – 12 Sol-Sticker
- `packs/ui/en.yaml`, `de.yaml` 1.27.0 – `stickers.summary/.earned/.left`
- `docs/ARCHITECTURE.md` – §9 + D69 · `docs/ROADMAP.md` – Sticker ✓, Pack-PR-Action neu (Phase 3) · `CHANGELOG.md`

## Entscheidungen
- „Fertig“ = jede Karte `right > 0`, nicht Box 5 – geht nie verloren, in Wochen erreichbar → D69
- Album über alle Themen, nicht nur die angehakten – ein verdienter Sticker verschwindet nicht beim Abwählen
- Sticker-Symbole nach Slot-Position verteilt (kein Speicher) – ändert ein Pack seine Themen, können Symbole wandern; akzeptiert

## Offen
- Kein Screenshot/E2E der Box (braucht Fortschritt mit vollständigem Slot); Optik ungeprüft
- „Maskottchen“ nur über Design-Symbole, kein Maskottchen-Bild im Album

## Nächster Schritt
Feiern: Rang-Aufstieg, Ziel erreicht, neuer Sticker (Maskottchen-Reaktion, WebAudio optional).

## Hinweise für die nächste Session
- Album-Daten: `stickerAlbum` nutzt `levelCards(pack, from, levels[0])` (alle Niveaus, ohne retired/unübersetzt).
- „Neuer Sticker“-Feier: vorher/nachher `stickerAlbum` am Rundenende vergleichen, nichts speichern.
- Neue D-Nummer nach D69.
