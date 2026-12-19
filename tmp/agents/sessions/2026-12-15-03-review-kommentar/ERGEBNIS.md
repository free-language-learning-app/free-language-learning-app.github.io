# Ergebnis – Session 2026-12-15-03-review-kommentar – Externen Review-Kommentar einarbeiten

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check`: grün, 11 Tests (nur Doku geändert)

## Kurzfassung
Externen Architektur-Kommentar geprüft: fast alles stichhaltig, nichts ganz verworfen, zwei Punkte mit korrigierter
Begründung. ARCHITECTURE auf draft 0.2 (D15–D18), ROADMAP als vertikale Scheibe neu geordnet: Phase 2 = lauffähige v0.1.

## Bewertung
| Punkt | Urteil | Übernommen als |
|---|---|---|
| A Tokens/CSP | richtig, Lücke im Dokument | §5.4/§10: `designCss()` in core → ein `CSSStyleSheet` in `adoptedStyleSheets`, Dark per `@media` (D15). Eigene Ergänzung: Werte nochmal gegen Muster prüfen |
| A Fonts/Maskottchen | richtig | eigene gehashte Dateien, Registry `assets[]`, `FontFace` mit festem Namen `flla-design` (kein Pack-Text in CSS), `img-src` ohne `data:` (D16) |
| B Trusted Types | richtig | §12: Policy nur `if (globalThis.trustedTypes)`; zusätzlich `trusted-types flla-sw` |
| C minApp-Race | richtig, war nur für Erstinstallation geregelt | §6: Updater installiert nur `minApp` ≤ App, sonst App-Update-Check |
| C updateViaCache | halb richtig: `sw.js` selbst umgeht den HTTP-Cache schon per Default | §6 mit korrekter Begründung (nur importierte Scripts) |
| D Übersetzungen | richtig, später | §5.6 „Later“, §15, ROADMAP „Later“; Quellformat bleibt |
| E Alternativen | Listen gab es schon für `tr` | auch `term` als Liste, keine `/`-Kurzformen, Validator warnt (D17) |
| F §1 vs §5.4 | richtig | §1 angepasst |
| Q1–Q5 | deckt sich mit unseren Vorschlägen | Q2: „vor dem ersten Pages-Deploy“; Q3: Allowlist CC-BY-SA-4.0/CC-BY-4.0/CC0-1.0 vorgeschlagen. README trennt Code-/Pack-Lizenz schon |
| MVP-Reihenfolge | wichtigster Punkt | ROADMAP Phasen 2–5 neu (D18) |

## Geändert
- `docs/ARCHITECTURE.md` – §1, §2 (Diagramm-Pfad, Ausrichtung repariert), §3, §5.2, §5.4, §5.6 (Pfade `packs/<kind>/…`), §6, §10, §12, §15, §18 D15–D18, §19 Q2/Q3
- `docs/ROADMAP.md` – Phase 1 schlanker (+ dependabot, Repo-Umbenennung), Phase 2 v0.1, Phase 3 v0.2, Phase 4 v0.3, Phase 5 1.0
- `AGENTS.md`, `.claude/skills/frontend`, `.claude/skills/new-pack`, `scripts/INDEX.md` – Phasen-Verweise (shot/icons → 2, E2E → 3, new-pack.mjs → 3)

## Entscheidungen
- Pack-Dateien nach Art getrennt (`_site/packs/<kind>/<id>-<sha8>.json`) – Ids sind nur je Art eindeutig (`es` = Sprache und Design)
- CSP + Trusted Types ab v0.1 statt erst in der Härtung – nachträglich einbauen ist teurer
- CodeQL/OSV/Scorecard, CODEOWNERS, Vorlagen → Phase 3; Dependabot bleibt in Phase 1 (hält gepinnte SHAs aktuell)

## Offen
- Q1–Q6 weiter beim Maintainer; Q2 (Umbenennung) jetzt vor `pages.yml` nötig
- Commit der Sessions 02 und 03 steht aus

## Nächster Schritt
`scripts/build/build.mjs` + `scripts/build/check-size.mjs` (Phase 1).

## Hinweise für die nächste Session
- Phasen sind neu nummeriert; ältere Session-Dokus nennen noch die alten Nummern (nicht umschreiben).
- Phase 2: früh in Chromium, Firefox und WebKit prüfen, dass `adoptedStyleSheets` unter der CSP greift; Fallback steht in §5.4.
- Registry-Schema gleich mit `assets[]` anlegen, dann ist der spätere Split pro Lernsprache ohne Formatbruch möglich.
- markdownlint meldet in ROADMAP „Überschrift ohne Leerzeile“ – derselbe Stil wie vorher, bewusst gelassen.
