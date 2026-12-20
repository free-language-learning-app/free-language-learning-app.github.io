# Session 2026-12-20-33-de-pack-fr-b1 – de-Pack: tr.fr für B1

**Auftrag:** Französische Übersetzungen (`tr.fr`) für alle noch fehlenden 250 B1-Karten im `de`-Pack ergänzen und das Pack auf Version `1.15.0` anheben.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1

## Umfang

- Drin: `tr.fr` für alle 250 fehlenden B1-Karten im `de`-Pack via `card-translations.mjs`, Pack-Version auf `1.15.0` anheben, `npm run format`, `npm run validate -- --base main`, `npm run check`.
- Nicht drin: `tr.fr` für A1 (Rest), B2, C1, C2 im `de`-Pack (nächste Sessions).

## Plan

1. `tmp/de-fr-b1.tsv` prüfen und alle 250 B1-Karten ins Französische übersetzen.
2. Mit `card-translations.mjs --apply` anwenden, TSV löschen, `packs/languages/de/pack.yaml` auf `1.15.0` heben, `npm run format`.
3. `npm run validate -- --base main` und `npm run check`, dann Skill `session-end`.
