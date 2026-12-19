# Session 2026-12-19-06-vorlesen-tipptest – Vorlesen im Tipp-Test

**Auftrag:** Im Tipp-Test (`#/test`) den Vorlesen-Knopf („Anhören“) wie auf der Karteikarte anbieten, nur wenn eine Gerätestimme für das Pack-`locale` vorhanden ist; Sprechgeschwindigkeit aus `settings.speechRate`.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 3 (optional).

## Umfang
- Drin: Vorlesen-Knopf im Tipp-Test (`ui/speech.js` wiederverwenden), E2E-Erweiterung in `agent/e2e-speech.mjs`, axe hell/dunkel auf der Tipp-Frage.
- Nicht drin: Online-Stimmen (bleiben Opt-in wie bisher), Änderungen an `core/speech.js` nur falls nötig.

## Plan
1. `src/ui/views/` Tipp-Test und `ui/speech.js` lesen (Grep, nicht ganz öffnen); `core/speech.js` Schnittstelle prüfen.
2. Knopf einbauen, Texte als `t()`-Keys in `packs/ui/en.yaml` und `de.yaml`.
3. `e2e-speech.mjs` erweitern, `npm run check`, dann Skill `session-end`.
