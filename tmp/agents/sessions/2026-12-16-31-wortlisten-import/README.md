# Session 2026-12-16-31-wortlisten-import – Wortlisten-Import

**Auftrag:** Wortlisten (`wortlisten-daten.js` + `beispielsaetze.js`) importieren. Wörter ohne Karte bekommen Niveau A1/A2 (Maintainer-Entscheidung 2026-12-16).
**Quelle:** Nutzerauftrag „alle A1/A2“ zu STATUS „Nächste Aufgaben“ Nr. 1

## Umfang
- Drin: Import der Wortlisten in die Sprach-Packs (es ~520, en ~1200 Wörter ohne Karte), Niveau A1/A2 zuweisen, Pack-`version` heben, `npm run check`.
- Nicht drin: ¡Vamos!/Cheerio!-Exportknopf in den alten Apps (STATUS Nr. 2, anderes Repo).

## Plan
1. Quelle `wortlisten-daten.js` / `beispielsaetze.js` finden, Format prüfen, Vorhandene Import-Logik (`scripts/build/import-legacy.mjs`) prüfen, ob erweiterbar.
2. Wörter ohne Karte mit Niveau A1/A2 in die Packs übernehmen, Ids stabil (keine Entfernung ohne `retired`).
3. `npm run validate -- --base main`, `npm run check`, dann Skill `session-end`.
