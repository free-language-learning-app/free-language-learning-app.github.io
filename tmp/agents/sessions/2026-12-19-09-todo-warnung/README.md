# Session 2026-12-19-09-todo-warnung – Warnung bei übrigen TODO in Pack-Daten

**Auftrag:** `validate-packs` warnt, wenn ein aus `new-pack` erzeugtes `TODO` (Platzhalter-Karte) noch in den Pack-Daten steht. Test in `new-pack.test.mjs` erweitern.
**Quelle:** STATUS „Nächste Aufgaben“ Nr. 3 (Nr. 1 und 2 warten auf Handprüfung bzw. CI-Ereignisse und Maintainer)

## Umfang
- Drin: Warnung in `build/validate-packs.mjs` / `lib/packs.mjs` (Warnung, kein Fehler); Test; ggf. `scripts/INDEX.md` nur bei neuer Option.
- Nicht drin: Änderungen an bestehenden Pack-Inhalten, Install-Knopf, ¡Vamos!-Export.

## Plan
1. Stellen finden: `grep -n "TODO" scripts/build/new-pack.mjs scripts/lib/packs.mjs` (Gerüst-Wortlaut prüfen).
2. Warnung ergänzen, Test in `test/scripts/new-pack.test.mjs` erweitern (Scratch-Kopie, `packs/` nicht ändern).
3. `npm run check`, dann Skill `session-end`.
