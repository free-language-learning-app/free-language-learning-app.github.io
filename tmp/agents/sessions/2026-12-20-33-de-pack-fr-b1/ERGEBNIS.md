# Ergebnis – Session 2026-12-20-33-de-pack-fr-b1 – de-Pack: tr.fr für B1

**Status:** ✅ fertig  ·  **Prüfung:** `npm run validate -- --base main` (8 Packs gültig) + `npm run check` grün (Biome 0 Fehler, 337 Tests, Build `_site/` 95 Dateien, `de` 197,7/250 KB gzip)

## Kurzfassung

Alle 250 noch fehlenden B1-Karten im `de`-Pack (über 32 Themenkategorien) haben jetzt französische Übersetzungen (`tr.fr`) samt Beispielsätzen. Damit ist B1 im `de`-Pack zu 100 % abgedeckt (260/260), die Gesamtabdeckung von `tr.fr` steigt von 41 % auf 50 % (1473/2949 Karten). Das `de`-Pack wurde auf Version `1.15.0` angehoben.

## Geändert

- `packs/languages/de/categories/*.yaml` (32 Dateien) – `tr.fr` für alle 250 fehlenden B1-Karten ergänzt
- `packs/languages/de/pack.yaml` – Version `1.14.0` → `1.15.0`, Kopfkommentar um B1 ergänzt
- `CHANGELOG.md` – Eintrag für `de` 1.15.0 unter „Unreleased“ ergänzt

## Entscheidungen

- Keine neuen Architekturentscheidungen; bewährter Workflow über `card-translations.mjs` (`--list` → TSV → `--apply`) beibehalten.

## Offen

- `tr.fr` im `de`-Pack noch offen für: B2 (232 Karten), C1 (234), C2 (237) und A1-Rest (773, v. a. Wortartenlisten).
- Muttersprachler-Review für `tr.fr` im `de`-Pack (wie bei den bisherigen FR-Batches).

## Nächster Schritt

`tr.fr` im `de`-Pack für B2 ergänzen (`node scripts/build/card-translations.mjs --pack de --lang fr --list --levels B2 --out tmp/de-fr-b2.tsv`, 232 Karten).

## Hinweise für die nächste Session

- B1 im `de`-Pack ist komplett (`0 card(s) without fr` für `--levels B1`). Gesamtstand `tr.fr` im `de`-Pack: A1 218/991, A2 990/990, B1 260/260, B2 5/237, C1 0/234, C2 0/237 (1473/2949 = 50 %).
- `de`-Pack liegt bei 197,7/250 KB gzip (Split ab 250 KB, D54) – noch gut 52 KB Luft vor einem Split.
- Nach `--apply` die TSV-Datei unter `tmp/` löschen und `npm run format` ausführen.
