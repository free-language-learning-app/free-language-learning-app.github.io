# Ergebnis – Session 2026-12-20-38-de-pack-fr-c2 – de-Pack: Französisch C2

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check` grün (Lint: 0 Fehler, 5 bestehende Warnungen; 337/337 Tests; 8 Packs gültig; `_site/` 95 Dateien, Shell 83,7 / 150,0 KB gzip)

## Kurzfassung
Alle **237 C2-Karten** im `de`-Pack wurden in 28 Kategoriedateien mit französischen Übersetzungen (`tr.fr` + `example.tr.fr`) versehen. Die Pack-Version wurde in `packs/languages/de/pack.yaml` von `1.17.0` auf `1.18.0` gehoben. `tr.fr` steht damit bei **73 %** (2176/2949); offen sind nur noch 773 A1-Wortlisten-Karten.

## Geändert
- `packs/languages/de/pack.yaml` – Version `1.17.0` → `1.18.0`, Kopfkommentar um C2 ergänzt
- `packs/languages/de/categories/*.yaml` (28 Dateien) – `tr.fr` und `example.tr.fr` für alle 237 C2-Karten ergänzt (`animals`, `body`, `celebrations`, `city`, `clothes`, `colours`, `cooking`, `culture`, `family`, `feelings`, `free-time`, `goodbyes`, `greetings`, `health`, `home`, `jobs`, `nature`, `restaurant`, `school`, `shopping`, `sport`, `technology`, `time`, `toilet`, `traffic`, `travel`, `weather`, `work`)

## Entscheidungen
- Keine Architektur-Entscheidung nötig.

## Offen
- 773 A1-Wortlisten-Karten im `de`-Pack ohne `tr.fr`.
- Muttersprachler-Review für `tr.fr` im `de`-Pack (zusammen mit `fr`-Pack).

## Nächster Schritt
Die verbleibenden 773 A1-Wortlisten-Karten in `de` auf Französisch übersetzen – dabei vorher Größe und möglichen Split nach D54 prüfen.

## Hinweise für die nächste Session
- **Größenbudget beachten:** `language de` v1.18.0 liegt bei **221,4 / 250,0 KB gzip** (+8,9 KB durch C2; nur noch **~28,6 KB Reserve**). Die verbleibenden 773 A1-Wortlisten-Karten könnten an die 250-KB-Grenze stoßen → Split nach D54 im Blick behalten oder A1-Wortlisten in zwei Chargen bearbeiten und jeweils `node scripts/build/pack-report.mjs` prüfen.
- Abdeckung `de` nach dieser Session: `en 83 %, es 34 %, fr 73 %` (0 C2-Karten ohne `fr` übrig).
- Workflow: `node scripts/build/card-translations.mjs --pack de --lang fr --list --levels <LEVEL> --out tmp/...tsv` und `--apply tmp/...tsv`, danach temporäre TSV löschen, `npm run format` (Biome), `npm run validate -- --base main`, `npm run check`.
