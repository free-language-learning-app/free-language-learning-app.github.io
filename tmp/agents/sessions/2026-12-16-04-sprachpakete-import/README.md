# Session 2026-12-16-04-sprachpakete-import – Sprachpakete aus ¡Vamos!/Cheerio!

**Auftrag:** Karten aus spanish-learning-app und english-learning-app als Sprach-Packs übernehmen, nichts neu
ausdenken. Packs sollen in beide Richtungen gehen (Deutsch → Spanisch und Spanisch → Deutsch).
**Quelle:** Nutzerauftrag (beantwortet damit auch Q4: Inhalte dürfen übernommen werden)

## Umfang
- Drin: Themenkarten (woerter.js + woerter-extra.js) → `languages/es`, `languages/en`, `languages/de`
  (de = Rückrichtung, tr.es + tr.en aus denselben Paaren); Import-Script, damit neue Wörter nachgezogen werden.
- Nicht drin: Wortlisten nach Wortart ohne Niveau (wortlisten-daten.js/beispielsaetze.js), App-UI für Kurse.

## Plan
1. `scripts/lib/legacy.mjs` (rein, getestet): Alternativen trennen, Ids, Zusammenführen je Richtung
2. `scripts/build/import-legacy.mjs` schreibt YAML; Ids bestehender Karten bleiben stabil
3. pack.yaml für es/en/de, Q4 in ARCHITECTURE schließen, D-Zeile
4. `npm run check`, dann Skill `session-end`
