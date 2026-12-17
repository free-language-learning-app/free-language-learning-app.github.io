# Ergebnis – Session 2026-12-17-12 – WebAudio-Töne als Opt-in

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check` grün, 349/349 Tests, App-Shell 59,9/60,0 KB gzip; Schalter per `shot` geprüft (de, 390 px), Hörprobe nicht möglich (kein Audio in der Umgebung)

## Kurzfassung
Lernende können in den Einstellungen „Töne“ einschalten (Standard: aus). Dann gibt es kurze Sinustöne bei richtig/fast/falsch im Tipp-Test, bei gewusst/nicht gewusst in Karteikarten und am Rundenende. Im Ruhemodus bleibt alles still.

## Geändert
- `src/core/settings.js` – `sounds: false`, validiert als Boolean
- `src/core/sounds.js` (neu) – Notenfolgen `right`/`almost`/`wrong`/`done`; `soundNotes(settings, kind)` → [] ohne Opt-in, im Ruhemodus, bei unbekannter Art
- `src/ui/sound.js` (neu) – `playSound(settings, kind)`: ein geteilter `AudioContext`, Sinus mit Fade gegen Klicken, Fehler → `console.warn`
- `src/ui/views/flashcards.js` – Ton je Bewertung; letzte Bewertung spielt nur den Rundenend-Ton
- `src/ui/views/test.js` – Ton je Urteil, Rundenend-Ton
- `src/ui/views/index.js` – Schalter `soundsField` unter dem Ruhemodus
- `packs/ui/en.yaml`, `de.yaml` – `settings.sounds`, `settings.soundsHint`; Version 1.28.0 → 1.29.0
- `test/core/sounds.test.mjs` (neu), `test/core/storage.test.mjs` – Tests
- `docs/ARCHITECTURE.md` (§9 + D71), `CHANGELOG.md`, `docs/ROADMAP.md` (Gamification abgehakt)

## Entscheidungen
- Töne opt-in, im Ruhemodus stumm; erzeugt statt Audiodateien (~1 KB); „falsch“ = sanft fallendes Tonpaar, kein Summer → ARCHITECTURE §18 D71

## Offen
- Hörprobe auf echtem Gerät (Lautstärke `VOLUME = 0.12`, Klang) und iOS-Safari (Audio erst nach Geste: `playSound` wird nur aus Klick/Taste aufgerufen)
- App-Shell-Budget ist praktisch voll (59,9/60 KB)

## Nächster Schritt
Sichtprüfung Feier-Box + Sticker-Box und Hörprobe der Töne im Browser.

## Hinweise für die nächste Session
- Budget voll: vor jedem neuen Feature in `src/` erst Platz schaffen oder Budget-Erhöhung (§15) mit dem Maintainer klären.
- Neue Tonart = Eintrag in `TONES` (`core/sounds.js`) + Test in `SOUND_KINDS` anpassen.
- `npm run shot` braucht hier `export CHROME=$(ls ~/.cache/ms-playwright/chromium-*/chrome-linux/chrome)`.
