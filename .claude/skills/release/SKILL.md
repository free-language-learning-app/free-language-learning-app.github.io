---
name: release
description: Release the Free Language Learning App – app version (SemVer, CHANGELOG, tag, Pages deploy check) or a pack version (version bump, changes text). Use when the user says "Release", "Version veröffentlichen", "Tag setzen", "neue Version vom Paket".
---

# Release

**Model (Antigravity):** Important task (externally visible tags, Pages deploy, GitHub release) →
run in the main agent (`Gemini Neon (Medium)`).

Args: `app <major|minor|patch>` or `pack <id> <major|minor|patch>`. Starting this skill (the user typed
`/release` or asked for a release) is the consent to commit, tag and push the release: no second question.
Stop and ask instead if `npm run check` fails, the working tree is not clean, or the
branch is not `main`.

## App
1. `git status` clean (ignoring untracked `tmp/agents/sessions/` from `session-start`), on `main`,
   up to date (`git pull --ff-only`). `npm run check` green.
2. Version: already raised by every commit (D25) – the release tags the current `package.json` version
   (`chore(release)` gets no bump). Arg `major|minor|patch` only if the user wants a different jump:
   `node scripts/agent/bump-version.mjs --kind <kind>`. `CHANGELOG.md`: "Unreleased" → `## [x.y.z] – <date>`, a new empty "Unreleased",
   and at the foot the link lines: new `[x.y.z]: …compare/v<prev>...vx.y.z`, `[Unreleased]: …compare/vx.y.z...HEAD`
   (`release-push.mjs` refuses to push without them).
3. `README.de.md` (and other `*.de.md`) synced with the English versions; ROADMAP ticked.
4. Stage only the release files (not `tmp/agents/sessions/`), commit non-interactively with
   `git commit -m "chore(release): vx.y.z"` (always pass `-m` so git never opens an editor), tag
   `git tag vx.y.z`, then run right away **`node scripts/agent/release-push.mjs`** – never `git push`
   by hand. It pushes main and then the tag
   (a plain `git push` sends no tags, and Pages deploys **only** on a pushed `v*` tag, D20), checks the
   tag on origin, waits for the `pages.yml` run and for the live `app.config.json` to show `x.y.z`.
   Exit 1 = the release is **not** done: fix the cause and rerun. Report its last line to the user.
5. Then check by hand: About shows `x.y.z`, an installed instance shows the update toast.
6. GitHub release: `pages.yml` job `release` creates it after the deploy (D37), notes from the CHANGELOG
   section, `sbom.cdx.json` from the deployed artifact attached. Check: `gh release view vx.y.z` lists
   the SBOM. Job failed on the notes? Check locally with `node scripts/build/release-notes.mjs --tag vx.y.z`.

## Pack
1. `npm run validate -- packs/<path>` green; raise `version`; write a short `changes` text (en + de).
2. Commit `feat(packs): <id> x.y.z – <summary>`. It goes live with the next release tag (D20): a
   pack-only release is an app patch release (section App).
3. After the deploy: `packs/index.json` lists the new version; the app shows the pack update.

Finish with skill `session-end`.
