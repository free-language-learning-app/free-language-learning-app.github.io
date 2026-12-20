# Session 2026-12-20-18-franzoesisch-zahlen-zeiten – Französisch-Wortschatz, Kategorien Zahlen und Zeiten

**Auftrag:** Im fr-Pack deutlich mehr französische Wörter; neue Kategorien „Zahlen“ und „Zeiten“ (Tageszeiten wie abends, mittags) in allen Sprach-Packs.
**Quelle:** Nutzerauftrag (Coordinator-Session)

## Umfang
- Drin: fr-Pack (Wörter, Kategorien), Zahlen + Zeiten in es/en/de/fr-Packs, Pack-Versionen anheben.
- Nicht drin: Grammatik-Erweiterung fr (A2, passé composé) → STATUS „Nächste Aufgaben“ Nr. 1.

## Plan
1. Bestehende Kategorie-Struktur in packs/language/*/ per Grep prüfen (IDs, Karten-IDs stabil halten).
2. Kategorien Zahlen und Zeiten in alle Sprach-Packs anlegen, Karten-IDs neu und stabil.
3. fr-Pack um Wörter erweitern, Validierung mit `npm run validate`.
4. `npm run check`, dann Skill `session-end`.
