# Session 2026-12-19-08-packautor-anleitung – Pack-Autor-Anleitung

**Auftrag:** ROADMAP Phase 3 abschließen: `scripts/build/new-pack.mjs` (bzw. `npm run new-pack -- <kind> <id>`, falls noch nicht vorhanden prüfen) und eine Pack-Autor-Anleitung in CONTRIBUTING.md (englisch).
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 3 (übersprungen: Nr. 1 und 2 brauchen Handgerät bzw. Push/Maintainer; Nr. 3 „Social-Bild“ braucht eine Gestaltungsentscheidung).

## Umfang
- Drin: Prüfen, ob `new-pack` existiert (Skill `new-pack`, `scripts/INDEX.md`); Skript ergänzen oder anlegen mit Zeile in `scripts/INDEX.md`; Anleitung in CONTRIBUTING.md; ROADMAP-Häkchen.
- Nicht drin: Social-Bild 1200×630; Verbformen-Tabellennotiz (eigene Kleinaufgabe in STATUS); Install-Knopf-Handprüfung.

## Plan
1. `scripts/INDEX.md` und Skill `new-pack` lesen (gezielt per grep), vorhandene Pack-Skripte nutzen.
2. Skript `new-pack` anlegen/erweitern, Test in `test/` (node:test), Zeile in `scripts/INDEX.md`.
3. Pack-Autor-Anleitung in CONTRIBUTING.md (englisch, Regeln aus AGENTS.md „Pack rules“).
4. `npm run check`, dann Skill `session-end` (ROADMAP, STATUS, INDEX, ERGEBNIS).
