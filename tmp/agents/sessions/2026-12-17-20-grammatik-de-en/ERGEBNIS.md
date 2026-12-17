# Ergebnis – Session 2026-12-17-20 – Grammatik-Tabellen de/en

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check`: grün, 367 Tests, 0 Fehler; `npm run validate`: 7 Packs gültig

## Kurzfassung
Zwei neue Verbformen-Tabellen: Deutsch Perfekt (10 Verben, mit haben und sein) und Englisch Present simple (erste Grammatik-Tabelle im en-Pack, 10 Verben inkl. to be/to have).

## Geändert
- `packs/languages/de/grammar/perfect.yaml` – neu, A2, Formen „habe gemacht“ / „bin gegangen“
- `packs/languages/de/pack.yaml` – `grammar: [present, perfect]`, version 1.2.0 → 1.3.0
- `packs/languages/en/grammar/present.yaml` – neu, A1, Formen ohne Pronomen (works, goes, studies)
- `packs/languages/en/pack.yaml` – `grammar: [present]` vor `answerCheck`, version 1.1.0 → 1.2.0
- `CHANGELOG.md` – Unreleased-Eintrag Verbformen um die neuen Tabellen ergänzt

## Entscheidungen
- en-Personen: `you` und `you (plural)` getrennt, damit die Tabelle 6 Zeilen wie es/de hat – Formen sind identisch, das schadet nicht.
- Keine Pronomen und keine Kurzformen (I'm) in den Formen – gleiches Muster wie es/de.

## Offen
- Nichts aus dieser Aufgabe. Im Browser nicht angesehen (reine Pack-Daten, Schema + Checks grün).

## Nächster Schritt
Nächste Übungsart im Tab „Üben“ (Multiple Choice) oder weitere Tabellen (de Präteritum, en past simple).

## Hinweise für die nächste Session
- Neue Tabelle: Datei `grammar/<id>.yaml`, Id in `pack.yaml` `grammar`, `version` heben, `npx biome check --write <pack-ordner>`, `npm run validate`, `npm run check`.
- en-Pack hatte vorher keine `grammar`-Zeile und keinen `grammar/`-Ordner; beides ist jetzt da.
