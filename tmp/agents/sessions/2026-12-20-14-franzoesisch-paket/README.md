# Session 2026-12-20-14-franzoesisch-paket – Französisch-Sprachpaket

**Auftrag:** Ein neues Sprach-Pack `fr` anlegen (Lernsprache Französisch), analog zu `es`, `de`, `en` in `packs/languages/`.
**Quelle:** Nutzerauftrag („Ich brauche ein Französisch Paket“). Die IDE-Auswahl (`actions/setup-node` in `ci.yml`, Zeile 56) ist laut Koordinator nicht Teil der Aufgabe.

## Umfang
- Drin: `packs/languages/fr/` per `npm run new-pack -- language fr --author <handle>` als Gerüst, dann Inhalte (Kategorien A1/A2, Grammatik, Wortlisten, `coverage`, `license`, `authors`), Validierung (`npm run validate`), `npm run check`.
- Nicht drin: Muttersprachler-Review der Übersetzungen (Maintainer), Designs/UI-Übersetzung nur falls das Schema es verlangt, Release/Tag.

## Plan
1. Gerüst mit `npm run new-pack` prüfen (Anleitung CONTRIBUTING.md „Packs“, `scripts/INDEX.md`).
2. Inhalte nach Vorbild `packs/languages/es` (Kategorien, Karten mit stabilen Ids, Grammatik-Tabellen).
3. `npm run validate`, `npm run check`, dann Skill `session-end` (Commit nur auf Wunsch, Push nur nach Rückfrage).
