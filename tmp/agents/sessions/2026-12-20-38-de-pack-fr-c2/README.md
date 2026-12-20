# Session 2026-12-20-38-de-pack-fr-c2 – Französisch-Übersetzungen für de-Pack (C2)

**Auftrag:** Fehlende `tr.fr`-Übersetzungen für die C2-Karten im `de`-Pack ergänzen (237 Karten), Version heben und mit `npm run check` prüfen.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1 (Fortsetzung von Session 37 `de-pack-fr-c1`).

## Umfang
- Drin: C2-Karten des `de`-Packs ins Französische übersetzen (`tmp/de-fr-c2.tsv`), einspielen, `packs/languages/de/pack.yaml`-Version erhöhen, Formatierung & Checks.
- Nicht drin: A1-Wortlisten (773 Karten, nächste Session), Split des `de`-Packs (D54 erst bei Bedarf/Limit prüfen).

## Plan
1. Export: `node scripts/build/card-translations.mjs --pack de --lang fr --list --levels C2 --out tmp/de-fr-c2.tsv`.
2. TSV übersetzen und mit `--apply tmp/de-fr-c2.tsv` einspielen, danach `tmp/de-fr-c2.tsv` löschen.
3. Version im `de`-Pack erhöhen, Größe prüfen (`de` aktuell 212,5/250,0 KB gzip, ~37,5 KB Reserve).
4. `npm run format`, `npm run validate -- --base main`, `npm run check`, dann Skill `session-end`.
