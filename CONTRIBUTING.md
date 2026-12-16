# Contributing to the Free Language Learning App

Thank you! 🌍 This app lives from contributions: languages, designs, translations, code and bug reports.
English or German are both fine in issues and pull requests.

> The project is in an early phase (see [ROADMAP](docs/ROADMAP.md)). The pack tooling (`npm run new-pack`,
> `npm run validate`) arrives in phase 2. Until then, ideas and discussion in issues are very welcome.

## Ways to help

| You want to … | Do this |
|---|---|
| add a language | add a **language pack** (`packs/languages/<lang>/`) |
| add a topic to a language | add an **add-on pack** (`packs/addons/<lang>-<topic>/`) |
| give a language its own look | add a **design pack** (`packs/designs/<id>/`) |
| translate the app | add or complete a **UI pack** (`packs/ui/<locale>.yaml`) |
| fix or build something | code under `src/`, `scripts/`, `schemas/`, see below |
| report a bug or idea | open an [issue](../../issues/new/choose) (security problems: [SECURITY.md](SECURITY.md)) |

## Packs

Formats and examples: [ARCHITECTURE.md §5](docs/ARCHITECTURE.md#5-packs). The short version:

1. Fork the repo and create a branch.
2. `npm install`, then `npm run new-pack -- <language|addon|design|ui> <id>`.
3. Fill in the YAML. With the YAML extension (VS Code) or a JetBrains IDE you get autocompletion and live
   checks from the schemas.
4. `npm run validate` must be green.
5. Open a pull request; the template has a short checklist. Pack-only PRs need no code review, only green checks and one review.

Rules that matter:

- **Packs are data only.** No code, HTML or CSS. Mascots are original SVGs (no copyrighted characters).
- **Card ids never change.** Learners' progress is stored under them.
- **Quality over quantity.** Natural example sentences, translations by meaning, kind humor. If you used a
  machine translation, say so in the PR so a native speaker can review it.
- **Licenses.** Every pack states its `license` and `authors`. Material from elsewhere (e.g. Wiktionary,
  Tatoeba) goes into `sources`, with a compatible license.

## Code

- Plain HTML, CSS and JavaScript modules. **No runtime dependencies**; new dev dependencies need a reason.
- No `innerHTML` and friends; build DOM with `textContent`. No requests to third parties.
- Every JS and CSS file under `src/` starts with the SPDX/copyright header; `node scripts/agent/license-header.mjs --fix` adds it to a new file.
- No literal UI text in code: `t('key')`, with the key in `packs/ui/en.yaml` (+ `de.yaml`).
- Logic goes into `src/core/` with tests (`node:test`). `npm run check` must be green.
- Helper scripts: check [scripts/INDEX.md](scripts/INDEX.md) first, rules in [scripts/README.md](scripts/README.md).
- Small, focused PRs. Conventional commit messages in English (`feat(core): …`, `fix(packs): …`).
  After `npm install`, a git hook raises the app version with every commit and amends it into the commit
  (`feat` → minor, others → patch); you don't need to change `package.json` yourself.
- Using an AI coding agent? It should follow [AGENTS.md](AGENTS.md).

## License of contributions

Code you contribute is licensed under the [Apache License 2.0](LICENSE). Pack content is licensed under the
license stated in the pack. By opening a pull request you confirm that you have the right to contribute it.

## Be kind

Be friendly and patient. Many contributors are learners themselves. Harassment and discrimination are not
tolerated; the details are in the [Code of Conduct](CODE_OF_CONDUCT.md).
