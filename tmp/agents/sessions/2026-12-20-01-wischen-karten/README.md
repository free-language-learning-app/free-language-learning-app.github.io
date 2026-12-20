# Session 2026-12-20-01-wischen-karten – Wischgesten für Karteikarten

**Auftrag:** Auf dem Telefon die Karteikarten per Wischen steuern: links = gewusst + nächste Karte, rechts = nicht gewusst (+ Nochmal), oben = anhören (immer mit Beispielsatz), unten = Vorschlag. Dazu Zähler gewusst/nicht gewusst und ein Hilfe-Knopf, der die Gesten zeigt.
**Quelle:** Nutzerauftrag (Coordinator-Session, IDE-Datei CHECKLISTE-ANDROID.md nur Kontext)

## Umfang
- Drin: Gesten-Mapping auf `core/swipe.js` + Karteikarten-View (`ui/views/flashcards.js`), Zähler, Hilfe-Knopf mit Gesten-Erklärung, Vorschlag für Wischen nach unten (nur als Vorschlag, nicht implementiert, sofern nicht entschieden), E2E-Anpassung `e2e-swipe.mjs`.
- Nicht drin (Roadmap): eigene Wörter hinzufügen/abfragen, Google-Translate-Anbindung (widerspricht Offline/keine Drittanfragen, nur als Idee prüfen), Schreibübung.

## Plan
1. Ist-Stand Gesten lesen (`core/swipe.js`, Karteikarten-View per Grep/Zeilenbereich), Mapping Links/Rechts/Oben entwerfen (Core zuerst, UI nur DOM).
2. Zähler + Hilfe-Dialog, neue UI-Keys in `packs/ui/en.yaml` und `de.yaml`, kein Literaltext.
3. Tests: `node --test`; `node scripts/agent/e2e-swipe.mjs`, `e2e-speech.mjs`; `npm run build && node scripts/agent/e2e-smoke.mjs`.
4. `npm run check`, dann Skill `session-end` (Roadmap-Ideen als Einträge notieren).

## Hinweise
- Wischen nach oben/unten kollidiert mit Scrollen: `touch-action` und Schwellwerte prüfen.
- Sprachausgabe (`core/speech.js`) existiert bereits (D73); „oben = anhören“ wiederverwenden.
