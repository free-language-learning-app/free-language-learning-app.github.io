# Ergebnis – Session 2026-12-15-12-app-shell – App-Shell

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check`: grün, 65 Tests, App-Shell 11,3 KB / 60 KB gzip; Sichtprüfung headless Chrome (de/en, hell/dunkel, 520 + 1100 px)

## Kurzfassung
Es gibt eine App: `src/index.html` (strikte CSP per `<meta>`) lädt `app.js`, das die Registry, UI-Pack (+ `en` als
Fallback) und Design per SHA-256-geprüftem Download holt, Tabs (Lernen · Üben · Fortschritt · Mehr) zeichnet und
per Hash-Router Ansichten zeigt (Willkommen, Üben/Fortschritt leer, Mehr, Einstellungen, Über, Datenschutz).
Der Build kompiliert dafür `ui/*` und `designs/*` zu gehashten JSON-Dateien + `packs/index.json`.

## Geändert
- `scripts/lib/compile.mjs` (pur) + `scripts/build/compile-packs.mjs` (liest packs/, prüft Registry gegen Schema)
- `scripts/build/build.mjs` – schreibt `_site/packs/…`; `dev-server.mjs` – kompiliert `/packs/…` pro Request, wenn die Wurzel kein `packs/` hat
- `src/core/i18n.js` (pickLocale, createTranslator mit Plural/Platzhaltern, localized), `core/design.js` (designCss), `core/packs.js` (compareVersions, isCompatible, findPack, toHex)
- `src/ui/` – `dom.js` (`el()`, blockt `javascript:`/`data:` in URL-Attributen), `router.js`, `theme.js`, `packs.js` (fetch + SHA-256), `shell.js`, `views/index.js`
- `src/app.js`, `src/index.html`, `src/app.config.json` (Repo-URL), `src/styles/tokens.css` + `base.css`
- `packs/ui/en.yaml`, `de.yaml` → 1.1.0: `nav.label`, `nav.skip`, `about.version`, `about.source`
- Tests: `test/core/i18n.test.mjs`, `test/core/design.test.mjs`, `test/scripts/compile.test.mjs`

## Entscheidungen
- Einstellungen (Theme, App-Sprache) vorerst nur im Speicher – IndexedDB-Store `settings` (§7) kommt mit dem Storage-Interface; kein localStorage-Zwischenschritt, der später migriert werden müsste
- `pickLocale` geht die bevorzugten Sprachen der Reihe nach durch (exakt, dann Basissprache): „de-AT, en“ → `de`
- Start-Fehlertext steht als statisches Englisch in `index.html` (ohne UI-Pack gibt es kein `t()`)
- Packs mit `minApp` > App-Version werden bei der UI-Sprachwahl ausgelassen (bei 0.0.0 fiel `de` weg – ab 0.1.0 passt es)
- Skip-Link setzt den Fokus selbst (`#main` würde sonst als Route gelesen)

## Offen
- `sw.js` (Offline, Update-Toast), Manifest + PNG-Icons, `npm run shot`
- Compiler: Sprach-/Addon-Packs mit Kategorien, Design-Assets (Maskottchen, Font)
- Pfeil in „← Zurück“ zeigt bei RTL in die falsche Richtung
- E2E-Test der Trusted-Types-Pfade (§12) erst mit `sw.js`

## Nächster Schritt
`sw.js` mit Precache + Update-Toast, dann Manifest/Icons – damit ist die App installierbar und offline.

## Hinweise für die nächste Session
- Headless Chrome auf macOS hat eine Mindestbreite (~500 px): bei `--window-size=390` wirkt das Layout abgeschnitten – 520 nehmen
- Sichtprüfung: `node scripts/build/dev-server.mjs --root _site --port 8765 &`, dann Chrome `--headless=new --lang=de --virtual-time-budget=4000 --dump-dom|--screenshot`; Dark: `--blink-settings=preferredColorScheme=0`
- Für eine App-Version ≠ package.json nicht `package.json` anfassen und vergessen – `compileAll({ version })` nimmt sie als Option
- Neue Views: `routes` in `src/ui/views/index.js`; Fokus auf `h1[tabindex=-1]` macht der Router
