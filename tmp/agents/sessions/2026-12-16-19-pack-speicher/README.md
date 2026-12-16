# Session 2026-12-16-19-pack-speicher – Sprach-Pack im Speicher halten

**Auftrag:** Beim Kurswechsel nicht mehr dasselbe Sprach-Pack zweimal laden; ein Pack bleibt im Speicher, solange der Kurs gleich ist.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1 (wartet nicht auf den Maintainer). Ausgangspunkt: `loadPack` je View, z. B. `ui/views/course.js:127`.

## Umfang
- Drin: Pack-Cache in `core/packs` bzw. Pack-Loader (`ui/`-Seite nur Aufrufe); Tests in `test/` (Logik in core, `now` übergeben).
- Nicht drin: Design-Auswahl (Nr. 2), Wortlisten (Nr. 3).

## Plan
1. Aufrufe von `loadPack` und Pack-Loader lesen (Grep, Zeilenbereiche), Doppel-Ladung im Kurswechsel nachstellen.
2. Cache mit Schlüssel je Pack-Id + Version in core ergänzen, Views umstellen.
3. Tests ergänzen, `npm run check`, dann Skill `session-end`.
