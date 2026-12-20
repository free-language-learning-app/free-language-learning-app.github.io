# Session 2026-12-20-36-de-pack-fr-b2 – de-Pack tr.fr B2

**Auftrag:** Fehlende französische Übersetzungen (`tr.fr`) für die B2-Karten im `de`-Pack ergänzen (ca. 232 Karten).
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1

## Umfang
- Drin: B2-Karten im `de`-Pack per `card-translations.mjs` exportieren, `tr.fr` ausfüllen, anwenden, `de`-Pack-Version erhöhen.
- Nicht drin: A1-Rest, C1, C2 (kommen später als nächste Aufgaben).

## Plan
1. `node scripts/build/card-translations.mjs --pack de --lang fr --list --levels B2 --out tmp/de-fr-b2.tsv`
2. TSV mit französischen Übersetzungen füllen, per `--apply` anwenden und `tmp/de-fr-b2.tsv` löschen.
3. `de`-Pack-Version erhöhen, `npm run format`, `npm run check`, dann Skill `session-end`.
