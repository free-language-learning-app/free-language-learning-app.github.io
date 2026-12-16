# Ergebnis – Session 2026-12-16-25-einstellungen-datenschutz – Einstellungen, Über, Datenschutz

**Status:** ✅ fertig  ·  **Prüfung:** `npm run check` grün (189 Tests, 7 Packs valide, Budgets ok: Shell 54,1/60 KB), `validate --base main` ok, `e2e-sw` grün

## Kurzfassung
`#/privacy` ist jetzt eine vollständige Seite: was wo gespeichert wird, was das Gerät verlässt, wie man löscht, Link auf `PRIVACY.md`. About hat einen Abschnitt „Die App unterstützen“ mit einem einfachen PayPal-Link aus `app.config.json` und einen Link auf Datenschutz. `PRIVACY.md` (Englisch) liegt im Repo-Root, README verlinkt sie.

## Geändert
- `src/core/app-config.js` (neu) – `httpsUrl`, `donateLinks`, `repositoryFile`: Config-URLs nur als reines https (Forks editieren die Datei von Hand)
- `test/core/app-config.test.mjs` (neu) – 3 Tests (javascript:/data:/http/Userinfo werden verworfen)
- `src/app.config.json` – `donate.paypal` (§14)
- `src/ui/views/index.js` – `outLink()` (noopener noreferrer), About + `donateSection`, `privacy` mit 3 Abschnitten
- `packs/ui/en.yaml`, `de.yaml` – 1.12.0, Keys `privacy.*` + `donate.*`
- `PRIVACY.md` (neu), `README.md` (Link), `CHANGELOG.md` (Unreleased)

## Entscheidungen
- Spenden-Links generisch aus `config.donate` (Reihenfolge der Datei); `paypal` mit eigenem Text, sonst `donate.link` mit `{name}`. Ohne gültigen Link fehlt der Abschnitt ganz.
- Keine Aussage „Deinstallieren löscht die Daten“: auf Android nicht verlässlich.
- Keine neue D-Nummer: setzt §12/§14 um.

## Offen
- §14: dezenter Spenden-Hinweis nach Meilensteinen (30-Tage-Serie, max. alle 90 Tage) – braucht Serien, später.
- PRIVACY.md erwähnt Export/Import noch nicht (gibt es noch nicht); beim Backup-Feature ergänzen.

## Nächster Schritt
STATUS Nr. 1: Pack-Updates – Registry-Text `changes` im Toast, Badge „N Updates“.

## Hinweise für die nächste Session
- Screenshots: `tmp/shots/privacy-en-390-both-20261216154032.png`, `tmp/shots/about-en-390-both-20261216154040.png`.
- Neue Datenarten (Stores, Caches, Opt-in-Features mit Netz) → `#/privacy`-Texte UND `PRIVACY.md` mitziehen.
- Externe Links in Views immer über `outLink()` und URLs aus Config über `core/app-config.js`.
