# Session 2026-12-20-22-schimpfwoerter – Thema „Schimpfwörter“

**Auftrag:** Thema „swear words“ in de/en/es (Lernsprachen laut Pack-Kurs): wenige gängige Schimpfwörter, je ein mildes Beispiel, Register (z. B. „(vulgär)“) in der Übersetzung zeigen.
**Quelle:** Nutzerauftrag (weiter mit Topic „swear words“); STATUS „Nächste Aufgaben“ Nr. 2

## Umfang
- Drin: Thema-Kategorie in den Sprach-Packs (de, en, es), Karten mit mildem Beispiel und Register-Hinweis; Ausschluss gezielter Beleidigungen (Herkunft, Religion, Geschlecht, Sexualität, Behinderung) laut CONTRIBUTING „No offensive content“.
- Nicht drin: Schimpfwörter in fr (kommt später, eigene Übersetzungs-Runde); `path`-Änderung; Muttersprachler-Review (im Bericht vermerken).

## Plan
1. Bestehende Kategorien-Struktur der Packs prüfen (Grep, keine Komplettlektüre), Kartenschema mit stabilen Ids anlegen.
2. Karten in de, en, es ergänzen; Version je Pack anheben (minor); Register in `tr`/Notiz zeigen.
3. `npm run validate`, `npm run check`, dann Skill `session-end`.
