---
name: release
description: Release the Free Language Learning App – app version (SemVer, CHANGELOG, tag, Pages deploy check) or a pack version (version bump, changes text). Use when the user says "Release", "Version veröffentlichen", "Tag setzen", "neue Version vom Paket".
---

# Release

Args: `app <major|minor|patch>` or `pack <id> <major|minor|patch>`. Every push and tag only after
asking the user.

## App
1. `git status` clean, on `main`, up to date (`git pull --ff-only`). `npm run check` green.
2. Version: already raised by every commit (D25) – the release tags the current `package.json` version
   (`chore(release)` gets no bump). Arg `major|minor|patch` only if the user wants a different jump:
   `node scripts/agent/bump-version.mjs --kind <kind>`. `CHANGELOG.md`: "Unreleased" → `## [x.y.z] – <date>`, a new empty "Unreleased".
3. `README.de.md` (and other `*.de.md`) synced with the English versions; ROADMAP ticked.
4. Commit `chore(release): vx.y.z`, tag `vx.y.z`. **Ask**, then push both, as two separate commands,
   because a plain `git push` does not send tags and Pages deploys **only** on a pushed `v*` tag (D20):
   `git push origin main` and then `git push origin vx.y.z`.
   Check that the tag reached GitHub: `git ls-remote --tags origin vx.y.z` must print a line.
   A tag that exists only locally means no deploy, and installed apps stay on the old version.
5. Watch the deploy: `gh run list --workflow pages.yml --limit 1` must show a run for `vx.y.z`, then
   `gh run watch <id> --exit-status`. Check the live site: `curl -s "https://free-language-learning-app.github.io/app.config.json?x=$RANDOM"`
   shows `"version": "x.y.z"`, About shows it, and an installed instance shows the update toast.
   The release is not done until this check passes.
6. GitHub release: `pages.yml` job `release` creates it after the deploy (D37), notes from the CHANGELOG
   section, `sbom.cdx.json` from the deployed artifact attached. Check: `gh release view vx.y.z` lists
   the SBOM. Job failed on the notes? Check locally with `node scripts/build/release-notes.mjs --tag vx.y.z`.

## Pack
1. `npm run validate -- packs/<path>` green; raise `version`; write a short `changes` text (en + de).
2. Commit `feat(packs): <id> x.y.z – <summary>`. It goes live with the next release tag (D20): a
   pack-only release is an app patch release (section App).
3. After the deploy: `packs/index.json` lists the new version; the app shows the pack update.

Finish with skill `session-end`.
