# Ergebnis – Session 2026-12-20-27-de-pack-fr-a2-themen – de-Pack: tr.fr für A2-Themen & Funktionswörter

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check` grün (337 Tests, 8 Packs gültig, `de` 177,8/250 KB gzip); `pack-report.mjs --base main` grün (fr-Abdeckung 16 % → 23 %)

## Kurzfassung

Alle 13 restlichen thematischen A2-Kategorien und alle 5 Funktionswort-Listen im `de`-Pack (222 Karten) haben jetzt französische Übersetzungen (`tr.fr`) samt Beispielsätzen sowie französische Kategorienamen (`name.fr`). Die Pack-Version wurde auf `1.11.0` gehoben.

## Geändert

- `packs/languages/de/categories/{animals,body,celebrations,clothes,colours,cooking,culture,jobs,nature,school,sport,technology,toilet}.yaml` – `tr.fr` + Beispielsätze für alle 83 A2-Karten, `name.fr` ergänzt
- `packs/languages/de/categories/{articles,conjunctions,interjections,prepositions,pronouns}.yaml` – `tr.fr` + Beispielsätze für alle 139 A2-Karten, `name.fr` ergänzt
- `packs/languages/de/pack.yaml` – Version `1.10.1` → `1.11.0`, Kopfkommentar aktualisiert
- `CHANGELOG.md` – Eintrag unter `[Unreleased] → Added`

## Entscheidungen

- Batch-Zuschnitt auf alle 13 restlichen A2-Themenkategorien + alle 5 Funktionswort-Listen (222 Karten), damit alle A2-Themen abgeschlossen sind und nur noch die 4 großen Inhaltswort-Listen (`adjectives`, `adverbs`, `nouns`, `verbs`) offen bleiben.

## Offen

- Restliche 524 A2-Karten im `de`-Pack (`adjectives` 109, `adverbs` 61, `verbs` 149, `nouns` 205), danach B1+.
- Muttersprachler-Review für `tr.fr` steht noch aus.

## Nächster Schritt

`tr.fr` für `adjectives` + `adverbs` (170 A2-Karten) im `de`-Pack per `card-translations.mjs` ergänzen (`name.fr` mitziehen).

## Hinweise für die nächste Session

- Fehlende A2-Karten in `de` noch genau 4 Dateien: `adjectives` (109), `adverbs` (61), `verbs` (149), `nouns` (205) = 524 Karten.
- Bei neuen Kategorien mit `tr.fr` immer auch `name.fr` im Kopf der Kategorie-YAML ergänzen (`card-translations.mjs` setzt nur die Karten).
- `de`-Pack liegt jetzt bei 177,8/250 KB gzip (Split greift erst ab 250 KB, D54).
