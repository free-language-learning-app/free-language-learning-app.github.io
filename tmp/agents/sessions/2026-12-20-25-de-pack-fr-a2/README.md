# Session 2026-12-20-25-de-pack-fr-a2 – Französisch (tr.fr) für A2-Lernweg-Themen im de-Pack

**Auftrag:** Alle 235 fehlenden A2-Karten der 20 Lernweg-Themen (`path`) im `de`-Pack mit natürlichen französischen Übersetzungen (`tr.fr`) ergänzen.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1

## Umfang

- Drin: `tr.fr` für A2 in allen 20 `path`-Kategorien (`greetings` bis `work`), `de`-Pack `version` 1.9.0 → 1.10.0, `name.fr` in `pack.yaml` prüfen/ergänzen.
- Nicht drin: Restliche A2-Kategorien außerhalb `path` (746 Karten) und B1+ (bleiben in STATUS).

## Plan

1. A2-Lernweg-Karten per `card-translations.mjs --list` nach `tmp/de-fr.tsv` exportieren.
2. Alle 235 Karten natürlich ins Französische übersetzen und per `--apply` einspielen + `npm run format`.
3. `packs/languages/de/pack.yaml` (`version` 1.10.0, Kommentar), `npm run validate -- --base main`, `npm run check`, dann Skill `session-end`.
