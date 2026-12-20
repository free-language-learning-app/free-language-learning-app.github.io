# Ergebnis – Session 2026-12-20-29-de-pack-fr-a2-adj-adv – de-Pack: tr.fr für A2 Adjektive & Adverbien

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check` grün (337/337 Tests, 8 Packs gültig, Build + Budgets ok, `de` 181,6/250 KB gzip); `npm run validate -- --base main` grün

## Kurzfassung
Alle 170 fehlenden A2-Karten in `adjectives` (109) und `adverbs` (61) des `de`-Packs haben jetzt französische Übersetzungen (`tr.fr`) samt Beispielübersetzungen sowie französische Kategorienamen (`Adjectifs`, `Adverbes`). Die `fr`-Abdeckung im `de`-Pack steigt von 23 % auf 29 % (869/2949 Karten), Version auf `1.12.0` angehoben.

## Geändert
- `packs/languages/de/categories/adjectives.yaml` – `tr.fr` + Beispielübersetzungen für 109 A2-Karten, `name.fr: Adjectifs`
- `packs/languages/de/categories/adverbs.yaml` – `tr.fr` + Beispielübersetzungen für 61 A2-Karten, `name.fr: Adverbes`
- `packs/languages/de/pack.yaml` – Version `1.11.0` → `1.12.0`, Kopfkommentar aktualisiert
- `CHANGELOG.md` – Eintrag unter Unreleased
- `docs/STATUS.md` – Stand, Paketversion und nächste Aufgaben aktualisiert

## Entscheidungen
- Aufteilung in einen Batch (`adjectives,adverbs` = 170 Karten) statt alle 524 restlichen A2-Karten auf einmal – hält Kontext und Review-Größe klein.

## Offen
- Restliche A2-Karten im `de`-Pack: `verbs` (149) und `nouns` (205) = 354 Karten; danach B1+ und fehlende `fr`-Themen aus `es`.
- Muttersprachler-Review für `tr.fr` im `de`-Pack weiterhin offen.

## Nächster Schritt
`tr.fr` für A2-Verben (149) im `de`-Pack ergänzen: `node scripts/build/card-translations.mjs --pack de --lang fr --list --levels A2 --categories verbs --out tmp/de-fr-verbs.tsv` → füllen → `--apply`, `name.fr: Verbes` ergänzen, `de`-Pack auf `1.13.0` heben.

## Hinweise für die nächste Session
- In `de` fehlen noch 354 A2-Karten in genau 2 Dateien: `verbs` (149) und `nouns` (205); am besten in 2 separaten Sessions/Batches bearbeiten.
- `name.fr` im Kopf von `verbs.yaml` (`Verbes`) und `nouns.yaml` (`Noms`) nicht vergessen – `card-translations.mjs` setzt nur die Karten.
- `de`-Pack liegt bei 181,6/250 KB gzip (Split ab 250 KB, D54).
