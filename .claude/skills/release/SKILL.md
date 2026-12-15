---
name: release
description: Release the Free Language Learning App – app version (SemVer, CHANGELOG, tag, Pages deploy check) or a pack version (version bump, changes text). Use when the user says "Release", "Version veröffentlichen", "Tag setzen", "neue Version vom Paket".
---

# Release

Args: `app <major|minor|patch>` or `pack <id> <major|minor|patch>`. Every push and tag only after
asking the user.

## App
1. `git status` clean, on `main`, up to date (`git pull --ff-only`). `npm run check` green.
2. Version in `package.json`; `CHANGELOG.md`: "Unreleased" → `## [x.y.z] – <date>`, a new empty "Unreleased".
3. `README.de.md` (and other `*.de.md`) synced with the English versions; ROADMAP ticked.
4. Commit `chore(release): vx.y.z`, tag `vx.y.z`. **Ask**, then push commit + tag.
5. Watch the deploy: `gh run watch` (Pages workflow). Then check the live site: About shows the new
   version, and an installed instance shows the update toast.
6. Optional: `gh release create vx.y.z --notes-from-tag` or with the CHANGELOG section (ask first).

## Pack
1. `npm run validate -- packs/<path>` green; raise `version`; write a short `changes` text (en + de).
2. Commit `feat(packs): <id> x.y.z – <summary>`; it goes live with the next deploy of `main`.
3. After the deploy: `packs/index.json` lists the new version; the app shows the pack update.

Finish with skill `session-end`.
