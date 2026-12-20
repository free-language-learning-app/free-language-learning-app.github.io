# Session 2026-12-20-37-de-pack-fr-c1 – de-Pack: tr.fr für C1 ergänzen

**Auftrag:** Fehlende französische Übersetzungen (`tr.fr`) für die 234 C1-Karten im `de`-Pack per TSV ergänzen, `version` anheben und prüfen.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1 (Folgesession zu `2026-12-20-36-de-pack-fr-b2`).

## Umfang
- Drin: Export, Übersetzung und `--apply` der 234 C1-Karten (`tr.fr`) im `de`-Pack, Versionshebung, Formatierung & `npm run check`.
- Nicht drin: C2 (237 Karten) und A1-Wortlisten (773 Karten); Split nach D54 (bleibt im Blick, aktuell 204,7/250 KB gzip).

## Plan
1. Export: `node scripts/build/card-translations.mjs --pack de --lang fr --list --levels C1 --out tmp/de-fr-c1.tsv`
2. TSV ausfüllen, `--apply` ausführen, TSV wieder löschen, `version` in `packs/languages/de/pack.yaml` anheben.
3. `npm run format`, `npm run validate -- --base main`, `npm run check`, dann Skill `session-end`.
