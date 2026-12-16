# Session 2026-12-16-17-design-es – Design es mit Maskottchen

**Auftrag:** Design-Pack `designs/es` mit Maskottchen (optional Font) anlegen, damit das Spanisch-Kurspaket sein eigenes Design bekommt.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1

## Umfang
- Drin: Design-Pack `designs/es` (Tokens, Maskottchen als SVG über `svg-check`/`render-svg`), Design aus dem Kurs-Pack übernehmen (`pack.design`), Font-Pfad im Browser prüfen.
- Nicht drin: Wischgesten-Gegenprüfung (Nr. 2), Wortlisten-Import (Nr. 3), Niveau-Frage der Wortlisten.

## Plan
1. Vorhandene Design-Packs und Kurs-Zuordnung lesen (`core/courses.js`, `designs/default`), Stil-Vorgabe klären.
2. Design `designs/es` mit Tokens und Maskottchen anlegen, `npm run validate`, Kontrast prüfen.
3. `pack.design` in der Registry verfügbar machen, Font-Pfad im Browser prüfen (`npm run shot`, kleine Breite).
4. `npm run check`, dann Skill `session-end`.
