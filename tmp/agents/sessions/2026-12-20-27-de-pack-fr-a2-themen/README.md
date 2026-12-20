# Session 2026-12-20-27-de-pack-fr-a2-themen – de-Pack: tr.fr für A2-Themen & Funktionswörter

**Auftrag:** Französische Übersetzungen (`tr.fr`) im `de`-Pack für die 13 restlichen A2-Themenkategorien und die 5 Funktionswort-Listen (222 Karten) ergänzen.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 1

## Umfang
- Drin: `animals`, `body`, `celebrations`, `clothes`, `colours`, `cooking`, `culture`, `jobs`, `nature`, `school`, `sport`, `technology`, `toilet` (83 Karten) + `articles`, `conjunctions`, `interjections`, `prepositions`, `pronouns` (139 Karten) = 222 A2-Karten; `de` Version auf 1.11.0.
- Nicht drin: restliche A2-Wortlisten (`adjectives`, `adverbs`, `nouns`, `verbs`, 524 Karten) und B1+ (nächste Sessions).

## Plan
1. `tmp/de-fr.tsv` (222 Karten) sauber ins Französische übersetzen (Bedeutungen + Beispielsätze).
2. Per `card-translations.mjs --apply` einspielen, `npm run format`, `de` Version heben, `tmp/de-fr.tsv` löschen.
3. `npm run check` + `npm run validate -- --base main`, dann Skill `session-end`.
