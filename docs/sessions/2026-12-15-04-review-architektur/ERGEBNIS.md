# Ergebnis – Session 2026-12-15-04-review-architektur – Review von ARCHITECTURE.md + SBOM

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check`: grün, 15 Tests · `npm run sbom` zweimal byte-gleich

## Kurzfassung
Alle 13 Befunde aus `docs/REVIEW.md` sind in ARCHITECTURE eingearbeitet (draft 0.3, D19–D21).
Auf Wunsch des Maintainers gibt es zusätzlich ein SBOM der Web-App: `npm run sbom` schreibt
`_site/sbom.cdx.json` (CycloneDX 1.6, deterministisch, ohne Abhängigkeit).

## Geändert
- `docs/ARCHITECTURE.md` – §3 Hosting, §4 kein Registry-URL in `app.config.json`, §5.1/§5.3 gemeinsamer
  ID-Namensraum Sprache+Addon, §5.4 Kontrast (`cardBack`, 3:1 für `line`/`accent`), Font als geprüfter
  ArrayBuffer, §5.6 kein `generated`, deterministischer Build, Precache-Liste, SBOM-Schritt, §5.7/§6 404 bzw.
  Hash-Fehler → Registry neu laden, §7 `packs`-Schlüssel `<kind>/<id>`, §12 Org-Origin, Clickjacking, SBOM-Zeile,
  §13 Manifest-`id: "/"`, §15 Budgets passen zusammen, §17 Deploy nur bei Tags, Fork-Vorschau, §18 D19–D21, §19 Q2 raus
- `scripts/lib/sbom.mjs` + `scripts/build/sbom.mjs` – SBOM-Erzeugung; 4 Tests in `test/scripts/lib.test.mjs`
- `package.json` – `homepage`, `repository`, Script `sbom`
- `scripts/INDEX.md`, `docs/ROADMAP.md`, `.claude/skills/release/SKILL.md` (SBOM an Release, Pack-Release per Tag)
- `docs/REVIEW.md` – alle Befunde abgehakt
- GitHub: Repo `github.io` → `free-language-learning-app.github.io` umbenannt (Auftrag des Maintainers), `origin` angepasst;
  Pages-API meldet jetzt `https://free-language-learning-app.github.io/`

## Entscheidungen
- Root-URL, nur GitHub Pages, kein Server; die Org veröffentlicht keine anderen Pages-Seiten → D19
- Deploy nur bei Tags `v*`, Vorschau über Pages eines Forks; Pack-Updates gehen mit dem nächsten Tag live → D20
- SBOM mit eigenem Script statt `npm sbom` (nur npm-Pakete, Zufalls-Serial, Verzeichnisname als Name) → D21
- SBOM ohne `serialNumber`, Zeitstempel = Commit-Zeit (`SOURCE_DATE_EPOCH`, sonst `git log`) – Reproduzierbarkeit
- Dateien als verschachtelte `components` der App (Assembly), npm-Dev-Pakete mit `scope: excluded`
- Budget: Sprachpaket je Datei ≤ 150 KB, gesamt ≤ 300 KB; UI-Pack ≤ 15 KB → Erstbesuch passt in 250 KB
- Clickjacking: im Frame nur ein Link „in eigenem Tab öffnen“; Rest als Restrisiko dokumentiert

## Offen
- Packs als `data`-Komponenten im SBOM (Lizenz, Autoren, `sources`) – mit dem Compiler (Phase 2)
- `build.mjs` soll das SBOM mit `--root _site` schreiben (Schritt 5 in §5.6)
- Volle Schema-Validierung mit ajv nicht gelaufen (npx-Download wurde blockiert); Felder, Enums und
  Hash-Muster per Skript gegen `bom-1.6.schema.json` abgeglichen

## Nächster Schritt
`scripts/build/build.mjs` + `check-size.mjs` (STATUS Aufgabe 1), dabei das SBOM in den Build hängen.

## Hinweise für die nächste Session
- `npm run sbom -- --out -` gibt das SBOM auf stdout aus; `--root _site` sobald es einen Build gibt.
- `npm sbom` nicht nochmal prüfen: liefert `name: github.io` (Ordnername), Typ `library`, Zufalls-Serial.
- Lizenz-IDs: `licensesOf` nimmt einfache Tokens als SPDX-`id`; ein Token außerhalb der SPDX-Liste würde
  das Schema verletzen. Bei Biome & Co. (MIT/Apache) kein Problem.
- Nur ein Repo namens `<org>.github.io` liegt an der Wurzel; jedes andere wäre `/<repo>/`. Die alte Pages-Adresse
  `/github.io/` leitet GitHub nicht weiter (war nie deployt, also egal).
