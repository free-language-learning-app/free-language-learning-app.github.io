# Ergebnis – Session 2026-12-20-30-de-pack-fr-a2-verbs – Französisch-Übersetzungen für A2-Verben im de-Pack

**Status:** ✅ fertig  ·  **Prüfung:** `npm run validate -- --base main` (8 Packs valid) & `npm run check` grün (Lint 0 Fehler, 337/337 Tests, Build & Budgets grün, `de` 185,3/250 KB gzip)

## Kurzfassung

Alle 149 A2-Karten in `packs/languages/de/categories/verbs.yaml` haben jetzt französische Übersetzungen (`tr.fr`) samt Beispielsatz-Übersetzungen und den Kategorienamen `name.fr: Verbes`. Die `fr`-Abdeckung im `de`-Pack steigt von 29 % auf 35 % (1018/2949 Karten; A2: 785/990). Die Pack-Version wurde auf `1.13.0` erhöht.

## Geändert

- `packs/languages/de/categories/verbs.yaml` – `tr.fr` + Beispielsatz-Übersetzungen für alle 149 A2-Verben ergänzt, `name.fr: Verbes` gesetzt.
- `packs/languages/de/pack.yaml` – Version `1.12.0` → `1.13.0`, Kopfkommentar um `verbs` ergänzt.
- `CHANGELOG.md` – Eintrag unter „Unreleased“ ergänzt.
- `docs/STATUS.md` – Stand, Abdeckung (35 %), Größe (185,3/250 KB) und nächste Aufgabe (`nouns`, 205 A2-Karten) aktualisiert.

## Entscheidungen

- Nur `verbs` (149 Karten) in dieser Session bearbeitet, `nouns` (205 Karten) bleibt für die nächste Session (saubere Batch-Größe).

## Offen

- Im `de`-Pack fehlt auf A2 nur noch `nouns` (205 Karten + `name.fr: Noms`); danach B1+ und weitere `fr`-Themen aus `es`.
- Muttersprachler-Review für `fr` im `de`-Pack weiterhin offen.

## Nächster Schritt

Die letzten 205 A2-Karten in `packs/languages/de/categories/nouns.yaml` mit `tr.fr` und `name.fr: Noms` versehen (`node scripts/build/card-translations.mjs --pack de --lang fr --list --levels A2 --categories nouns --out tmp/de-fr-nouns.tsv`).

## Hinweise für die nächste Session

- A2 im `de`-Pack ist bis auf `nouns` (205 Karten) komplett (785/990). `name.fr: Noms` im Dateikopf von `nouns.yaml` manuell ergänzen – `card-translations.mjs` schreibt nur Karten.
- `de`-Pack liegt jetzt bei 185,3/250 KB gzip (Split ab 250 KB, D54); mit `nouns` (~5–6 KB extra) bleibt noch deutlich Luft.
- Vor `--apply` kurz `tmp/de-fr-nouns.tsv` auf saubere Tabs prüfen, nach `--apply` die temporäre Datei löschen und `npm run format` laufen lassen.
