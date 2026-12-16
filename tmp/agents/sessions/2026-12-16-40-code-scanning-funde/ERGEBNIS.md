# Ergebnis – Session 2026-12-16-40 – Code-Scanning-Funde

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check` grün (295 Tests); `e2e-sw` grün, `e2e-swipe` grün, `e2e-backup` grün (1. Lauf flaky: Manifest-Screenshot), `e2e-design` 2 Fehler wie auf `main`

## Kurzfassung
Alle 15 offenen CodeQL-Funde im Code behoben statt geschlossen (1× `src/sw.js`, 14× `scripts/`).
SECURITY.md hat jetzt einen Link zum Melde-Formular (Scorecard „no linked content“, Score 4).
Die übrigen Scorecard-Funde sind Repo-Eigenschaften, kein Code.

## Geändert
- `src/sw.js` – `message` nur bei `event.origin === self.location.origin` (#22); Test-Harness `test/sw/sw.test.mjs` mit `location`/`origin` + Test „fremder Origin wird ignoriert“
- `scripts/lib/cdp.mjs` – `jsLiteral()` (JSON + `<>/` U+2028/9 escaped) für Code in `Runtime.evaluate` (#7–11); `typeof … === "function"` vor Aufruf aus Maps (#14/15); Emoji-Font ohne exists-Check (`wx`, EEXIST ignorieren, #20)
- `scripts/build/shot.mjs`, `scripts/agent/e2e-{swipe,design,backup}.mjs` – `jsLiteral` statt `JSON.stringify` in Code-Strings
- `scripts/lib/svg.mjs` – Kommentare entfernen bis stabil (#13); Test in `test/scripts/lib.test.mjs`
- `scripts/build/dev-server.mjs` – URL im Log ohne Steuerzeichen (#16); Pack-Compile-Fehler nur ins Terminal, Antwort generisch (#12)
- `scripts/build/validate-packs.mjs` – `readTree` mit Dirent-Typen statt exists/stat (#21)
- `scripts/build/import-legacy.mjs` – `readIfThere()` statt `existsSync` vor Schreiben (#19)
- `scripts/agent/session-close.mjs` – INDEX.md über ein `a+`-Handle anlegen/lesen/anhängen (#17/18)
- `SECURITY.md` – Advisory-Link; `CHANGELOG.md` Unreleased/Security

## Entscheidungen
- Funde beheben statt im Security-Tab schließen – Änderungen klein, kein Begründungsaufwand später. Keine D-Nummer nötig.

## Offen
- Ob CodeQL alle Funde als behoben erkennt, zeigt erst der Lauf auf `main` (v. a. `jsLiteral`, `\p{Cc}`-Regex im Log). Rest dann gezielt nachziehen oder begründet schließen.
- Scorecard offen: Maintained (Repo jung), CodeReview (Ein-Personen-Projekt), Fuzzing, SAST (wird mit CodeQL-Läufen besser), CIIBestPractices (Badge bei bestpractices.dev – Maintainer).

## Nächster Schritt
Nach Merge: `gh api 'repos/{owner}/{repo}/code-scanning/alerts?state=open' --jq '.[].number'` – sind 7–22 weg?

## Hinweise für die nächste Session
- Code für `Runtime.evaluate` immer mit `jsLiteral()` aus `scripts/lib/cdp.mjs` bauen, nie `JSON.stringify`.
- Biome verbietet `\x00-\x1f` in Regex (noControlCharactersInRegex) → `\p{Cc}` mit `u`-Flag.
- sw-Tests: `fire()` setzt `origin` per Default auf SCOPE-Origin; fremde Origins explizit übergeben.
- `e2e-backup` kann am Manifest-Screenshot flaken (Download error) – einmal wiederholen.
- Nachtrag nach Merge (#6): CodeQL schloss 7–22, Scorecard SecurityPolicy zu. Neu #23 log-injection: `req.method` war unbereinigt → ganze Logzeile bereinigt (Branch `fix/log-injection`).
