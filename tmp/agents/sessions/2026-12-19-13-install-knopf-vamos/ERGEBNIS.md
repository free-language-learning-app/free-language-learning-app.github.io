# Ergebnis – Session 2026-12-19-13 – Install-Knopf Android + ¡Vamos!-Export

**Status:** ✅ fertig  ·  **Prüfung:** kein Code geändert, daher kein `npm run check`; CI-Lauf 50547831233 auf 640a9c5: `check` + `e2e` grün

## Kurzfassung
`e2e` ist jetzt Pflicht-Check auf `main`, neben `check`. Der ¡Vamos!-Export war bereits erledigt: committet, gepusht und auf Pages live. Für die Android-Handprüfung liegt eine Checkliste bereit.

## Geändert
- GitHub Branch Protection `main`: `required_status_checks.checks` = `check` + `e2e` (app 15368, strict) per `gh api -X PATCH …/protection/required_status_checks`
- `CHECKLISTE-ANDROID.md` (dieser Ordner) – Handprüfung Chrome/Firefox Android + ¡Vamos!-Import
- `docs/STATUS.md` – veraltete Aufgaben entfernt

## Entscheidungen
- `e2e` wird Pflicht-Check (Maintainer, 2026-12-19). Wer den Job in `ci.yml` umbenennt, muss die Branch Protection mitziehen.

## Offen
- Die Android-Handprüfung macht der Maintainer (Checkliste).
- Pack-PR-Bericht: erst beim ersten echten Pack-PR prüfbar.

## Nächster Schritt
Ergebnisse der Android-Checkliste auswerten, bei ✗ in `src/ui/install.js` nachbessern.

## Hinweise für die nächste Session
- `../spanish-learning-app`: `feature/oberflaeche` ist vollständig in `main` gemergt. Den Export (`src/app/statistik.js`, Format `vamos-fortschritt`) gibt es auf `main`, Pages-Deploy e964cbf läuft seit 2026-12-15. Hier ist nichts mehr zu tun.
- Dev-Server 46600 war schon beendet, Port 8771 ist frei.
- Pflicht-Checks ansehen: `gh api repos/{owner}/{repo}/branches/main/protection/required_status_checks -q .checks`
