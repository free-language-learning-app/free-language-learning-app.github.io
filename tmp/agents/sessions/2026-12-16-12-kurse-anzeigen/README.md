# Session 2026-12-16-12-kurse-anzeigen – Kurse anzeigen

**Auftrag:** Die App zeigt Kurse an: Sprach-Pack laden, Lernsprache wählen. Am Ende kann man aus einem Sprach-Pack einen Kurs öffnen.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1

## Umfang
- Drin: Pack-Laden für Sprach-Packs (`es`, `en`, `de`), Auswahl der Lernsprache, Kursansicht im Router; Logik zuerst in `src/core/`, Tests in `test/`.
- Nicht drin: `requestPersistence` nach der ersten Lerneinheit (braucht zuerst Lerneinheiten), Manifest-Screenshots (`npm run shot -- --manifest`, erst nach dem UI-Stand), Wortlisten (STATUS Nr. 2, wartet auf Niveau-Entscheidung), Design `designs/es` (Nr. 3).

## Plan
1. Bestand prüfen: Pack-Lader in `src/core/packs` und `src/ui/` (Pack-Loader), Router, bestehende Views.
2. Core: Kurs-/Lernsprach-Logik als pure Funktionen mit `node:test`-Tests.
3. UI: Kursansicht und Lernsprach-Auswahl (DOM nur in `src/ui/`, Texte via `t()`, neue Keys in `packs/ui/en.yaml` und `de.yaml`).
4. `npm run check`, Browser-Check mit `npm run shot -- '#/…' --width 390`, dann Skill `session-end`.
