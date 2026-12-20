# Session 2026-12-20-29-de-pack-fr-a2-adj-adv – de-Pack: tr.fr für A2 Adjektive & Adverbien

**Auftrag:** Französische Übersetzungen (`tr.fr`) für die 170 fehlenden A2-Karten in `adjectives` (109) und `adverbs` (61) des `de`-Packs ergänzen, inkl. `name.fr` in den Kategorie-Köpfen und Minor-Bump.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1

## Umfang
- Drin: `tr.fr` für A2 in `adjectives` und `adverbs` (170 Karten), `name.fr` prüfen/ergänzen, `de`-Pack Minor-Version erhöhen (`1.11.0` → `1.12.0`).
- Nicht drin: `verbs` (149) und `nouns` (205) A2 sowie B1+ (bleiben als nächste Batches in STATUS).

## Plan
1. `tmp/de-fr-adj-adv.tsv` prüfen und präzise französische Übersetzungen eintragen.
2. Per `card-translations.mjs --apply` anwenden, `name.fr` in `adjectives.yaml`/`adverbs.yaml` prüfen/ergänzen, `pack.yaml` Version anheben, temporäre TSV entfernen.
3. `npm run check` & `npm run validate -- --base main`, dann Skill `session-end`.
