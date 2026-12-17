# Session 2026-12-17-16-sprachausgabe-karten – Sprachausgabe auf Karten

**Auftrag:** Karteikarten bekommen Sprachausgabe per Web Speech API (`speechSynthesis`), mit Tempo-Regler. Opt-in, Standard aus. Keine Online-Stimmen, nichts verlässt das Gerät.
**Quelle:** Nutzerauftrag (ROADMAP Zeile 66; Roadmap nicht gelesen, Auftrag ist vollständig)

## Umfang
- Drin: Logik in `src/core/` (Tempo-Werte, Einstellung), Schalter + Tempo-Regler in Einstellungen, Vorlesen der Karte in `ui/views/flashcards.js`, Texte in `packs/ui/en.yaml` + `de.yaml`, Tests in `test/`.
- Nicht drin: Spracherkennung, Online-Stimmen, Vorlesen in Tipp-Test (kommt in STATUS als nächste Aufgabe, falls gewünscht).

## Plan
1. Bestand prüfen: `core/sounds.js` / `ui/sound.js` (Töne, D71) als Muster für Opt-in-Setting und Ruhemodus; `ui/` nach `speechSynthesis` nur per Grep.
2. Core: Einstellung `settings.speech` + `settings.speechRate` (Tests), Stimme nur lokal (`getVoices()`), kein Netz.
3. UI: Lautsprecher-Button auf der Karte, Regler in Einstellungen, Ruhemodus beachten, keine Sprachausgabe bei fehlender API.
4. Tests: `node --test`, Swipe-Änderung an Karteikarte → `node scripts/agent/e2e-swipe.mjs`.
5. `npm run check`, dann Skill `session-end`.
