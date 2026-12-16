# Ergebnis – Session 2026-12-16-31-wortlisten-import – Wortlisten-Import

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check` grün, 280 Tests, 7 Packs gültig, 0 Warnungen; Re-Import zweimal „0 new“, keine verlorenen Ids

## Kurzfassung
Die Wortlisten beider alten Apps (wortlisten-daten.js + beispielsaetze.js) sind jetzt je Wortart eine Kategorie
in es/en/de (nouns, verbs, adjectives, articles, pronouns, numbers, adverbs, prepositions, conjunctions,
interjections; mit `pos`, Artikel ohne). Nur Wörter ohne Karte; je Liste erste Hälfte A1, Rest A2.
es +465 (917 Karten, 18 Kat.), en +1403 (2455, 38), de +1482 (2817, 38).

## Geändert
- `scripts/lib/legacy.mjs` – `WORD_CLASSES`, `readWordLists`, `expandEnding` („pequeño, -a“), `expandSlashArticles` („der/die X“, in `splitAnswers`), `indexIds`
- `scripts/build/import-legacy.mjs` – liest zusätzlich wortlisten-daten.js + beispielsaetze.js, Id-Lookup über `indexIds`
- `test/scripts/legacy.test.mjs` – 5 neue Tests
- `packs/languages/{es,en,de}/` – 10 neue Kategorien je Pack; Version es 1.0.1→1.1.0, en/de 1.0.0→1.1.0; Kopfkommentare
- `docs/ARCHITECTURE.md` D52 · `scripts/INDEX.md` · `docs/ROADMAP.md` · `CHANGELOG.md` · `.gitignore` (`tmp/english-learning-app/`)

## Entscheidungen
- Niveau „alle A1/A2“ (Maintainer 2026-12-16): Quellreihenfolge ist grob häufig → selten, daher erste Hälfte A1, Rest A2 → D52
- Grammatik-Spalte (Stammwechsel, unregelmäßig, Plural) nicht importiert: kein Schema-Feld
- Wörter mit `thema` (= schon Karte) übersprungen; gleiche Wörter in zwei Wortarten = zwei Karten (Id mit Kategorie-Suffix)

## Offen
- de-Pack 146,5 / 150 KB gzip: die nächste Erweiterung reißt das Budget → Compiler-Split nach Niveau/Lernsprache (§5.6) nötig
- Grammatik-Infos aus den Wortlisten (z. B. „e → ie“) brauchen erst ein Schema (Grammatik-Tabellen, ROADMAP)

## Nächster Schritt
STATUS Nr. 2 bleibt extern blockiert (Exportknopf in den alten Apps); sonst Pack-Split für das Budget vorbereiten.

## Hinweise für die nächste Session
- Re-Import: `node scripts/build/import-legacy.mjs --es ../spanish-learning-app --en tmp/english-learning-app [--dry-run]`. spanish-learning-app auf Branch `feature/oberflaeche`; en-Klon fehlt? `git clone --depth 1 https://github.com/carlplagens/english-learning-app tmp/english-learning-app`.
- Zweiter Lauf muss überall „0 new“ zeigen. Falle (behoben): Karten mit geteilter Form („der, die, das“ und „die“) tauschten Ids; `indexIds` lässt jetzt die erste Form jeder Karte gewinnen.
- Neue Wortart in den alten Apps → Import bricht ab, bis `WORD_CLASSES` eine Zeile hat. Neue Endung außer „-a“/„-as“ → `expandEnding` wirft.
- Nach `npm run format` sind Objekt-Literale umgebrochen: Ersetzungen per Script auf die formatierte Form ausrichten.
