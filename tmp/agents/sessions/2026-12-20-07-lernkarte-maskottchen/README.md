# Session 2026-12-20-07-lernkarte-maskottchen – Lernkarte mittig, Maskottchen reagiert

**Auftrag:** (1) Frage beantworten: Braucht der Update-Toast ein neues Release? (2) Karteikarte vertikal mittig im Bildschirm; darüber das Maskottchen (Design-Pack `designs/es`, Sol) mit Emotion bei richtig/falsch.
**Quelle:** Nutzerauftrag (Coordinator-Nachricht, Maintainer Christian)

## Umfang
- Drin: Frage zum Toast beantworten (Antwort aus Code/STATUS, kein Release nötig für die Prüfung selbst, nur ein neuerer live Stand bringt den Toast); Layout der Lernkarte (`ui/views/flashcards.js` + CSS) vertikal zentrieren; Maskottchen-Emotion über der Karte (richtig/falsch) per Design-Asset.
- Nicht drin: Neue Maskottchen-Bilder oder eigene Marke (AGENTS.md: keine erfundenen Maskottchen); Release/Tag (Sache des Maintainers, Skill `release`).

## Plan
1. Lesen: Layout-CSS der Karteikarte, Maskottchen-Anzeige in `ui/react.js` und Design-Assets (Emotionen im Design-Pack prüfen).
2. Karte mittig (Flex, `min-height` des Viewports, logische Properties, Reduced Motion).
3. Maskottchen über der Karte: richtig/falsch-Zustand aus vorhandenen Emotionen; falls keine passende Emotion im Pack, nur Text-Hinweis + Rückfrage.
4. Tests/E2E: `npm run check`, `agent/e2e-reactions.mjs`, Screenshot klein (`npm run shot`).
5. Skill `session-end`.
