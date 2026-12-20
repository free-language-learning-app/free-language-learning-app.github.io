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

Everything the app teaches comes from packs: YAML files under `packs/`, checked by the schemas in
`schemas/`. Full formats: [ARCHITECTURE.md §5](docs/ARCHITECTURE.md#5-packs). No JavaScript needed.

| Kind | What it is | Where |
|---|---|---|
| `language` | a course: cards in categories, optional grammar tables | `packs/languages/<locale>/` |
| `addon` | extra categories for an existing course | `packs/addons/<language>-<slug>/` |
| `design` | colors, optional mascot, font and jokes | `packs/designs/<id>/` |
| `ui` | a translation of the app's interface | `packs/ui/<locale>.yaml` |

Before you start a new language pack, check whether one exists for that language: often an addon or a PR
to the existing pack helps more. A regional variant (`pt-BR` next to `pt`) can be its own pack.

### Steps

1. Fork the repo and create a branch.
2. `npm install`, then scaffold: `npm run new-pack -- <language|addon|design|ui> <id> --author <your GitHub handle>`.
   Examples: `language it`, `addon es-travel`, `design sea`, `ui fr`. It writes the minimal files with every
   required field and `TODO` markers; it never overwrites an existing pack.
3. Replace every `TODO` (`npm run validate` warns about each one left). With the YAML extension (VS Code) or a JetBrains IDE you get autocompletion and
   live checks from the schemas.
4. `npm run validate` must be green. `npm run dev` shows your pack in the app.
5. Open a pull request; the template has a short checklist. The pack check in CI posts a summary (version,
   size, translation coverage, overlap with existing packs). Pack-only PRs need no code review, only green
   checks and one review.

### Language packs and addons

- `pack.yaml` lists the course: `locale`, `direction` (`rtl` for Arabic, Hebrew …), `levels` (CEFR A1–C2),
  `translations` (the learner languages your cards translate into), `categories` in the order the app
  shows them, optional `keyboard` (extra keys) and `answerCheck` (punctuation, diacritics, articles).
- Each category is a file `categories/<id>.yaml` with `name`, `emoji` and `cards`. A card has `id`,
  `level`, `term`, `tr` and ideally an `example` sentence; optional `pos`, `gender`, `reading`
  (transliteration for non-Latin scripts).
- **Alternatives are YAML lists**, each a complete answer: `term: [lleno, llena]`, `tr: { de: [voll, satt] }`.
  Not `lleno/a`. The first entry is shown, all are accepted. `(…)` in a translation is a hint.
- Card ids are lowercase-kebab-case, usually the term (`la-cuenta`), and unique within the pack.
- Grammar tables (verb forms) go into `grammar/<id>.yaml` and the `grammar` list
  ([§5.2](docs/ARCHITECTURE.md#52-language-pack)).
- An addon (`addon.yaml`) names the course it `extends`; its id starts with that course's id, and its
  categories must not exist in the course already.

### Designs

- `tokens` hold a light and a dark palette, `radius` and `shadow`. The validator checks WCAG contrast
  (4.5:1 for text, 3:1 for the rest), so try colors with `npm run validate`.
- A mascot is an original SVG (≤ 8 KB, no scripts, no links, no copyrighted characters); a font is a
  self-hosted `.woff2` under OFL-1.1 or Apache-2.0, with its license text in the pack folder.
- `cheers`, `comfort` and `texts` (jokes per UI language) are optional. Keep the humor kind.
  [§5.4](docs/ARCHITECTURE.md#54-design-pack) and `packs/designs/es/` show a complete design.

### UI translations

- `packs/ui/en.yaml` is the reference. The scaffold lists all its keys as comments: translate a line, then
  remove its `# `. Missing keys fall back to English; the pack check shows how complete a translation is.
- Keep every `{placeholder}` as it is; `**bold**` is the only markup. Plurals use `one`/`other`/… like in `en.yaml`.

### Rules that matter

- **Packs are data only.** No code, HTML or CSS, no links except `https://` in `sources`.
- **Card ids never change.** Learners' progress is stored under them. To remove a card, list it under
  `retired: [{ id: old-id, replacedBy: new-id }]` (or `replacedBy: null`).
- **Every change raises `version`:** patch for fixes, minor for new content, major for breaking changes.
  `changes` (optional) says in one sentence what is new; the app shows it in the update message.
- **Quality over quantity.** Natural example sentences, translations by meaning, kind humor. If you used a
  machine translation, say so in the PR so a native speaker can review it.
- **No offensive content.** Cards, examples and humor are kind and fit for all ages: no slurs, no sexual
  content, no violence for fun, no stereotypes as jokes, no jokes about politics or religion. Learners still
  need to understand a few everyday swear words: those belong in a topic of their own, with a mild example
  and a translation that shows how rude the word is. Words that target people for who they are (origin,
  religion, gender, sexuality, disability) never go in, not even there.
- **Licenses.** Every pack states its `license` (CC-BY-SA-4.0, CC-BY-4.0 or CC0-1.0) and `authors` (GitHub
  handles). Material from elsewhere (e.g. Wiktionary, Tatoeba) goes into `sources`, with a compatible license.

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
