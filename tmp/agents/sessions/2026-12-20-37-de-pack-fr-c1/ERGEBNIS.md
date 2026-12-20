# Ergebnis – Session 2026-12-20-37-de-pack-fr-c1 – de-Pack: Französisch für C1

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check`: grün (Lint 5 bestehende Warnungen / 0 Fehler, 337/337 Tests, 8/8 Packs valide, Build 95 Dateien, `de` 212,5 / 250,0 KB gzip)

## Kurzfassung
Alle 234 C1-Karten des `de`-Packs in 28 Kategorie-Dateien wurden mit französischen Übersetzungen (`tr.fr`: Begriff + Beispielsatz) ergänzt. Das `de`-Pack ist auf Version `1.17.0` gehoben; insgesamt sind nun 1939/2949 Karten (66 %) auf Französisch übersetzt (A2/B1/B2/C1 zu 100 %).

## Geändert
- `packs/languages/de/categories/*.yaml` (28 Dateien) – `tr.fr` für alle 234 C1-Karten ergänzt (`card-translations.mjs --apply`)
- `packs/languages/de/pack.yaml` – Version `1.16.0` → `1.17.0` und Kopfkommentar um `C1` ergänzt

## Entscheidungen
- Keine neuen Architektur-Entscheidungen.

## Offen
- `tr.fr` im `de`-Pack für C2 (237 Karten) und A1-Wortlisten (773 Karten).
- `de`-Pack liegt bei 212,5 / 250,0 KB gzip (~37,5 KB Reserve vor Split nach D54).

## Nächster Schritt
`tr.fr` im `de`-Pack für C2 (237 Karten) per `card-translations.mjs --list --levels C2` exportieren und übersetzen.

## Hinweise für die nächste Session
- Export: `node scripts/build/card-translations.mjs --pack de --lang fr --list --levels C2 --out tmp/de-fr-c2.tsv`
- Einspielen: `--apply tmp/de-fr-c2.tsv`, danach `tmp/de-fr-c2.tsv` löschen.
- Prüfung: `npm run format` (Biome), `npm run validate -- --base main`, `npm run check`.
- Vor dem Split-Limit (250 KB gzip nach D54) die Größe des `de`-Packs nach C2 genau beobachten (~37,5 KB frei).
