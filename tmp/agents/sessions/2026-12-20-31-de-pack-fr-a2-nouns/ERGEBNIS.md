# Ergebnis – Session 2026-12-20-31-de-pack-fr-a2-nouns – de-Pack: tr.fr für A2 Nomen

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check` grün (337/337 Tests, 8/8 Packs valide, Build + Budgets grün), `npm run validate -- --base main` grün

## Kurzfassung

Alle 205 verbleibenden A2-Karten in `packs/languages/de/categories/nouns.yaml` haben jetzt französische Übersetzungen (`tr.fr`) und Beispielübersetzungen, plus den Kategorienamen `name.fr: Noms`. Damit ist das gesamte A2-Niveau im `de`-Pack für Französisch vollständig abgedeckt (990/990 Karten); die Gesamt-Abdeckung von `tr.fr` im `de`-Pack steigt von 35 % auf 41 % (1223/2949 Karten), die Pack-Version von `1.13.0` auf `1.14.0`.

## Geändert

- `packs/languages/de/categories/nouns.yaml` – 205 A2-Karten um `tr.fr` (Begriff + Beispiel) und `name.fr: Noms` ergänzt
- `packs/languages/de/pack.yaml` – Version `1.13.0` → `1.14.0`, Kopfkommentar aktualisiert
- `CHANGELOG.md` – Eintrag unter `[Unreleased] / Added` ergänzt
- `docs/STATUS.md` – Stand, Pack-Version, `tr.fr`-Abdeckung und nächste Aufgaben aktualisiert

## Entscheidungen

- Keine Architekturentscheidungen; reiner Pack-Inhalt gemäß bestehendem Workflow (`card-translations.mjs`, D89).

## Offen

- Muttersprachler-Review für `tr.fr` im `de`-Pack (zusammen mit `fr`-Pack) steht noch aus.
- Im `de`-Pack fehlen für `tr.fr` noch B1+ (B1: 250, B2: 232, C1: 234, C2: 237) sowie A1-Wortlisten außerhalb der Lernweg-Themen (773 Karten).

## Nächster Schritt

Weitere `fr`-Themen aus `es` (`toilet`, `interjections`, `conjunctions`) im `fr`-Pack ergänzen oder `tr.fr` im `de`-Pack für B1 (250 Karten) fortführen.

## Hinweise für die nächste Session

- A2 im `de`-Pack ist komplett (`0 card(s) without fr` für `--levels A2`). Gesamtstand `tr.fr` im `de`-Pack: A1 218/991, A2 990/990, B1 10/260, B2 5/237, C1 0/234, C2 0/237.
- `de`-Pack liegt bei 190,5/250 KB gzip (Split ab 250 KB, D54) – noch knapp 60 KB Luft vor einem Split.
- `card-translations.mjs` schreibt nur Karten; `name.fr` im Kopf neuer Kategorien weiterhin manuell ergänzen und nach `--apply` die TSV-Datei löschen sowie `npm run format` ausführen.
