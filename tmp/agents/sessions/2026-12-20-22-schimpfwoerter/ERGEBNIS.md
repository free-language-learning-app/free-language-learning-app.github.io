# Ergebnis – Session 2026-12-20-22 – Thema „Schimpfwörter“

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check`: grün (fail 0, 8 Packs valide, Budgets ok; de-Pack 165,7/250 KB gzip)

## Kurzfassung

Neue Kategorie `swear-words` (🤬, „Schimpfwörter“ / „Swear words“ / „Palabrotas“) in es, en und de, je 13 Karten, alle B1. Register steht in Klammern in der Übersetzung, z. B. „Scheiße! (vulgär)“, „Shut up! (rude)“, „¡Mierda! (vulgar)“. Nicht im `path`.

## Geändert

- `packs/languages/{es,en,de}/categories/swear-words.yaml` – neu, je 13 Karten mit Beispiel
- `packs/languages/{es,en,de}/pack.yaml` – Kategorie nach `dating`; Versionen es 1.7.0, en 1.7.0, de 1.9.0
- `CHANGELOG.md` – Unreleased; `docs/ROADMAP.md` – Punkt abgehakt

## Entscheidungen

- Alle Karten B1, damit die Regel „10–60 Karten je Niveau und Kategorie“ hält und Anfänger sie nicht zuerst sehen.
- Inhalt: Ausrufe (Scheiße, Verdammt noch mal, Mist), milde Personenwörter (Idiot, Dummkopf, Blödmann, Nervensäge), unhöflich (Halt die Klappe, Hau ab), stinksauer, dazu „Schimpfwort“ und „fluchen“. Bewusst weggelassen: sexuelle Wörter (fuck, joder, coño), religiöse (hostia), gruppenbezogene Beleidigungen, starke Personen-Beleidigungen (Arschloch, gilipollas).
- Beispiele mild: meist gegen sich selbst oder Dinge (Schlüssel verloren, Handy ist Mist).
- Milde Ausrufe, die schon in `interjections` stehen (caramba, madre mía, blimey, gosh, verdammt, Mensch, Donnerwetter), nicht doppelt angelegt.
- fr bekommt die Kategorie nicht (kein `tr.fr`, kein fr-Pack-Eintrag) – eigene Runde später.

## Offen

- Muttersprachler-Review der Register-Angaben (es: „Mecachis“/„Ostras“ als Spanien-Varianten markiert).
- In der App auf Chrome Android nicht angesehen (nur Daten, Validator + Build grün).

## Nächster Schritt

Französisch: `tr.fr` im de-Pack für A2 (STATUS „Nächste Aufgaben“ 1).

## Hinweise für die nächste Session

- Kommas in YAML-Flow-Maps (`{ de: Mist! (mild, Spanien) }`) brechen die Map → Wert quoten. „/“ in `tr` warnt → Liste.
- `npm run format` (Biome) bricht lange Flow-Maps um – normal.
- Id-Duplikate je Pack: `grep -h "^  - id:" packs/languages/<l>/categories/*.yaml | sort | uniq -d`; Interjektionen vorher prüfen, viele Ausrufe stehen dort schon.
