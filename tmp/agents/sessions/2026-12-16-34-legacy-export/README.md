# Session 2026-12-16-34-legacy-export – Exportknopf in ¡Vamos!/Cheerio! + Import-Anschluss

**Auftrag:** Nächste Aufgabe 1 aus STATUS („weiter“): Exportknopf in den alten Apps (¡Vamos!/Cheerio!) nachrüsten, Format passend zum Legacy-Import; danach Import (`localStorage["spanisch-fortschritt"]` bzw. `daten/fortschritt.json`) hier fertigstellen.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1 (Maintainer-Entscheidung 2026-12-16 liegt vor)

## Umfang
- Drin: Export-Format festlegen; Export in den alten Apps (Arbeit in deren Repos, `../spanish-learning-app`, `tmp/english-learning-app`); Import-Gegenstück hier (Lernfortschritt aus Legacy-Export).
- Nicht drin: Nr. 2 (geteiltes Pack E2E, erst bei > 250 KB Pack); Änderungen an Packs ohne Bedarf.

## Plan
1. Bestehende Legacy-Datenstruktur (`localStorage`-Key, `daten/fortschritt.json`) in den alten Repos lesen, Format festlegen.
2. Export-Knopf in den alten Apps bauen (dort eigene Konventionen prüfen), Format hier gegen `scripts/build/lib/legacy.mjs` spiegeln.
3. Import-Pfad hier (Core, Tests in `test/`), `npm run check`, dann Skill `session-end`.
