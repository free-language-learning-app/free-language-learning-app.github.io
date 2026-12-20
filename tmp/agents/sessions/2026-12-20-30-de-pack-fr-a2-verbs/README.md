# Session 2026-12-20-30-de-pack-fr-a2-verbs – Französisch-Übersetzungen für A2-Verben im de-Pack

**Auftrag:** Alle 149 A2-Karten in `packs/languages/de/categories/verbs.yaml` mit `tr.fr` versehen, `name.fr: Verbes` im Dateikopf ergänzen und `packs/languages/de/pack.yaml` auf `1.13.0` heben.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1

## Umfang
- Drin: `tr.fr` für 149 A2-Karten in `verbs.yaml`, `name.fr: Verbes`, Pack-Version `1.13.0`.
- Nicht drin: `nouns` (205 A2-Karten), B1+-Karten, weitere `fr`-Themen aus `es` (nächste Sessions).

## Plan
1. `tmp/de-fr-verbs.tsv` prüfen und alle 149 Verben natürlich und idiomatisch ins Französische übersetzen.
2. Per `card-translations.mjs --apply` anwenden, `name.fr: Verbes` in `verbs.yaml` ergänzen, `pack.yaml` auf `1.13.0` erhöhen, temporäre TSV entfernen.
3. `npm run validate -- --base main` und `npm run check`, dann Skill `session-end`.
