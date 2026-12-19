# Ergebnis – Session 2026-12-19-12 – E2E geteiltes Sprach-Pack

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check`: grün; `node scripts/agent/e2e-split.mjs`: 6/6 ✓

## Kurzfassung
Neues E2E `scripts/agent/e2e-split.mjs` prüft den Split-Pfad (D53), obwohl heute kein Pack geteilt wird:
es kompiliert alle Packs mit `compileAll({ splitAbove: 0 })` in eine Kopie von `src/` unter `tmp/e2e-split-site`
und fährt einen Kurs in headless Chrome.

## Geändert
- `scripts/agent/e2e-split.mjs` – neu: Registry hat `translationFiles`; Kurs lädt Basis + nur `tr-<Lernsprache>`; Basis ohne `tr`; Rückseite der Karteikarte zeigt die Übersetzung aus der `tr`-Datei; „Alles offline laden“ speichert alle `tr`-Dateien; Konsole sauber
- `scripts/INDEX.md` – Zeile für `agent/e2e-split.mjs`

## Entscheidungen
- Site-Kopie statt Dev-Server-Option – der Dev-Server liefert einen Ordner mit `packs/` statisch aus, kein neuer Schalter nötig
- `Network.setBypassServiceWorker` – sonst sieht die Seite Pack-Requests des SW nicht vollständig

## Offen
- Nicht in CI (Job `e2e` läuft nur den Smoke). Bei Bedarf dort ergänzen.

## Nächster Schritt
CI-Nachschau nach dem nächsten Push (Job `e2e`, Pack-PR-Bericht).

## Hinweise für die nächste Session
- Gegenprobe gemacht: `loadCourse` ohne `tr`-Datei → Test schlägt fehl (Kurs rendert nicht).
- Split-Schwelle ist `LANGUAGE_FILE_LIMIT` = 250 KB gzip (`scripts/lib/size.mjs`, D54) – nicht 150 KB. de liegt bei 148,9 KB.
- Änderung an `loadCourse`, `withTranslations`, `pack-store` oder `splitByTranslation` → `node scripts/agent/e2e-split.mjs`.
- Chrome wurde hier ohne `CHROME`-Variable gefunden (macOS); der Playwright-Pfad in STATUS gilt nur für Linux/WSL.
