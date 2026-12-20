# Session 2026-12-20-40-de-pack-fr-a1 – de-Pack: Französisch A1

**Auftrag:** Fehlende 773 A1-Wortlisten-Karten in `packs/languages/de` für `tr.fr` ergänzen (`de` v1.19.0), unter Beachtung des 250-KB-gzip-Budgets (Split nach D54 im Blick).
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1

## Umfang
- Drin: Erste Charge (oder beide, falls Budget passt) der 773 A1-Karten ohne `fr` in `de` via `card-translations.mjs`, Pack-Version anheben, Budget mit `pack-report.mjs` prüfen.
- Nicht drin: Split-Implementierung außerhalb des Budgets (nur falls nötig), andere Packs/UI, Releases.

## Plan
1. Fehlende A1-Karten mit `node scripts/build/card-translations.mjs --pack de --lang fr --list --levels A1 --out tmp/de-fr-a1.tsv` auflisten.
2. In Chargen übersetzen und mit `--apply` einpflegen, nach jeder Charge `pack-report.mjs` prüfen (Reserve ~28,6 KB gzip).
3. Temporäre TSV löschen, `version` in `de/pack.yaml` heben, `npm run format`, `npm run validate -- --base main`, `npm run check`, dann Skill `session-end`.
