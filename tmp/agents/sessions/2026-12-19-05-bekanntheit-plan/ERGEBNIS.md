# Ergebnis – Session 2026-12-19-05 – Bekanntheit: Gemini-Hinweise bewertet, Reach R1

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check`: fail 0, Build 85 Dateien, precache 70 · `npm run size` grün

## Kurzfassung
Gemini-Tipps zur Bekanntheit bewertet (Maintainer im Chat). ROADMAP hat neuen Abschnitt „Reach“ (R1–R4).
R1 umgesetzt: Link-Vorschau + Suchmaschinen-Grundlagen in `src/index.html`, robots/sitemap, README ehrlich
(„heute“ vs. „bis 1.0“) mit Screenshots.

## Geändert
- `docs/ROADMAP.md` – Abschnitt „Reach – getting known“ R1–R4, R1 abgehakt
- `src/index.html` – `description`, `canonical`, OpenGraph (og:image = `screenshots/learn-wide.png`, absolute URL), `twitter:card`; `<noscript>` mit Kurzbeschreibung
- `src/robots.txt`, `src/sitemap.xml` – neu (eine URL, Hash-Routen)
- `scripts/lib/build.mjs` + `test/scripts/build.test.mjs` – robots.txt/sitemap.xml nicht precachen
- `README.md`, `README.de.md` – Beta-Hinweis, Screenshots oben, „What works today“/„Coming for 1.0“, Kaktus → Sol; Badge „beta“ (nur en, de hat keins)
- `CHANGELOG.md` – Unreleased: Link-Vorschau

## Entscheidungen
- og:image = vorhandener Manifest-Screenshot (liegt unter `screenshots/`, wird nicht precacht) – kein neues Asset nötig
- Kein Social-Account, keine bezahlte Werbung, keine Reddit-Posts über Dritte; alles nach außen = Maintainer (R2, R4)
- Show HN, Verzeichnisse, Stores erst nach 1.0 (R4)

## Offen
- R2 (Maintainer): Topics, Kurzbeschreibung, Labels inkl. `good first issue`, 3–5 Starter-Issues, Search Console/Bing
- Eigenes Social-Bild 1200×630 (Logo + Claim + Karte) statt learn-wide.png – optional

## Nächster Schritt
R3: „App empfehlen“ über `navigator.share` (Kopieren als Ersatz) in About/Wochenrückblick, Texte über `t()`.

## Hinweise für die nächste Session
- Vorschau prüfen nach Deploy: z. B. Link in Signal/WhatsApp einfügen; og:image braucht absolute URL
- Search-Console-Verifizierung: Datei `googleXXXX.html` nach `src/`, ggf. in `isPrecached` ausschließen
- README-Featureliste bei jeder sichtbaren Funktion mitziehen (Gemini hatte den veralteten Kaktus aus dem README)
- Kritik an Gemini: OpenSource.com ist eingestellt; OER-Verzeichnisse brauchen CC-Lizenz der Pack-Inhalte (prüfen)
