<!-- Thanks for contributing! English or German are both fine. -->

## What and why

<!-- What does this change, and why? Link the issue: "Closes #123". -->

## Kind of change

- [ ] Pack (language, add-on, design or UI translation)
- [ ] Code (`src/`, `scripts/`, `schemas/`)
- [ ] Docs or CI

## Checklist

- [ ] `npm run check` is green (packs only: `npm run validate`)
- [ ] Commit messages are conventional commits in English (`feat(packs): …`, `fix(core): …`)
- [ ] Packs: `version` raised, card ids unchanged (removed cards use `retired`), `license`/`authors`/`sources` filled in
- [ ] Packs: machine-translated content is marked here so a fluent speaker can review it
- [ ] Code: no `innerHTML` and friends, no requests to third parties, UI text via `t('key')` (`en.yaml` + `de.yaml`)
- [ ] Code: logic in `src/core/` has tests
- [ ] UI: checked with keyboard and a narrow screen; screenshot attached if the look changed
