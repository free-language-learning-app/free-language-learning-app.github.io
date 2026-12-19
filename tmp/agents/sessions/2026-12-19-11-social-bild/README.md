# Session 2026-12-19-11-social-bild – Social-Bild 1200×630

**Auftrag:** Eigenes Social-Bild 1200×630 statt `screenshots/learn-wide.png` als og:image bereitstellen (og:image absolut).
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 3 (optional). Motiv und Text nur nach Freigabe des Maintainers (keine erfundenen Marken, Maskottchen oder Logos).

## Umfang
- Drin: Motiv-Vorschlag mit Maintainer abstimmen; Bild erzeugen (kein Screenshot-Neuaufbau ohne Grund); og:image/twitter:image in `src/index.html` auf absolute URL umstellen; CSP und Pack-Regeln unverändert.
- Nicht drin: Link-Vorschau-Prüfung in einem Messenger (Maintainer, nach Deploy); Pushes und Release.

## Plan
1. Motiv und Textzeile mit dem Maintainer klären (Rückfrage vor dem Bauen).
2. Bild als PNG 1200×630 unter `src/` ablegen, Meta-Tags anpassen, Build prüfen.
3. `npm run check`, dann Skill `session-end` (ERGEBNIS, INDEX, STATUS).
