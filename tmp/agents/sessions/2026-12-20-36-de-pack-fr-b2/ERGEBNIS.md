# Ergebnis – Session 2026-12-20-36 – de-Pack: tr.fr für B2 ergänzt

**Status:** ✅ fertig · **Prüfung:** `npm run check` grün (337/337 Tests, 8 Packs gültig, `_site/` 95 Dateien)

## Kurzfassung
Alle 232 fehlenden B2-Karten im `de`-Pack wurden über 29 Kategorie-Dateien hinweg mit französischen Übersetzungen (`tr.fr` für Begriff und Beispielsatz) ergänzt. Damit ist B2 im `de`-Pack vollständig übersetzt (237/237 Karten; `tr.fr` insgesamt 1705/2949 = 57 % laut Pack-Report). Die Pack-Version von `de` wurde auf `1.16.0` gehoben.

## Geändert
- `packs/languages/de/categories/*.yaml` (29 Dateien) – `tr.fr` (Begriff + Beispielsatz) für 232 B2-Karten via `scripts/build/card-translations.mjs` (`--list` → TSV → `--apply`, TSV gelöscht) ergänzt
- `packs/languages/de/pack.yaml` – `version` `1.15.0` → `1.16.0` und Kopfkommentar um B2 ergänzt
- `CHANGELOG.md` – Unreleased-Eintrag für `de` 1.16.0 ergänzt

## Entscheidungen
- Keine neuen Architekturentscheidungen; bestehender Workflow über `scripts/build/card-translations.mjs` beibehalten.

## Offen
- `tr.fr` im `de`-Pack: A1 218/991 (773 fehlend), A2 990/990, B1 260/260, B2 237/237, C1 0/234, C2 0/237 → gesamt 1705/2949 (57 % laut `pack-report.mjs`).
- Muttersprachler-Review für `tr.fr` im `de`-Pack steht weiterhin aus.

## Nächster Schritt
`tr.fr` im `de`-Pack ab C1 ergänzen (234 fehlende C1-Karten; danach C2: 237 Karten; danach A1-Wortlisten: 773 Karten).

## Hinweise für die nächste Session
- Nächster Export: `node scripts/build/card-translations.mjs --pack de --lang fr --list --levels C1 --out tmp/de-fr-c1.tsv` (TSV nach `--apply` wieder löschen).
- Größe im Blick behalten: `packs/languages/de-059deabe.json` liegt bei **204,7 / 250,0 KB gzip** (~45 KB Luft bis zum Split nach D54).
- Formatierung mit `npm run format` (Biome); 5 vorbestehende Warnungen sind bekannt und unkritisch.
