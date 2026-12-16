# Session 2026-12-16-05-release-sbom – SBOM an den GitHub-Release

**Auftrag:** STATUS-Aufgabe 1 (§17): Bei einem Release-Tag `v*` legt `pages.yml` den GitHub-Release an
und hängt `sbom.cdx.json` an – dieselbe Datei, die deployt wird. Notes aus dem CHANGELOG-Abschnitt.

**Plan:**
- `scripts/lib/changelog.mjs` (`releaseNotes`) + Tests; `scripts/build/release-notes.mjs` (Tag = package.json-Version?)
- `pages.yml`: Job `release` nach `deploy`, nur bei Tags, SBOM aus dem Pages-Artefakt (kein neues Action)
- Skill `release` Schritt 6 anpassen, INDEX.md
