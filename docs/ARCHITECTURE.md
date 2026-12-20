# Free Language Learning App – Architecture

Status: **draft 0.3** (2026-12-15), nothing is implemented yet. Progress: [ROADMAP.md](ROADMAP.md).
Agents: don't read this file whole: `node scripts/agent/md-outline.mjs docs/ARCHITECTURE.md`, then
`node scripts/agent/md-section.mjs docs/ARCHITECTURE.md "<§>"`.

## Contents

1. [Goals and non-goals](#1-goals-and-non-goals)
2. [Overview](#2-overview)
3. [Tech stack](#3-tech-stack)
4. [Repository layout](#4-repository-layout)
5. [Packs](#5-packs):
   [5.1 Pack kinds](#51-pack-kinds) ·
   [5.2 Language pack](#52-language-pack) ·
   [5.3 Add-on pack](#53-add-on-pack) ·
   [5.4 Design pack](#54-design-pack) ·
   [5.5 UI language pack](#55-ui-language-pack) ·
   [5.6 Build and registry](#56-build-and-registry) ·
   [5.7 Packs in the app](#57-packs-in-the-app)
6. [Updates](#6-updates)
7. [Learner data](#7-learner-data)
8. [Learning methods](#8-learning-methods)
9. [Gamification and rewards](#9-gamification-and-rewards)
10. [UI and UX](#10-ui-and-ux)
11. [UI languages](#11-ui-languages)
12. [Security and privacy](#12-security-and-privacy)
13. [Installability](#13-installability)
14. [Donations](#14-donations)
15. [Size and performance budgets](#15-size-and-performance-budgets)
16. [Quality and testing](#16-quality-and-testing)
17. [Versioning and releases](#17-versioning-and-releases)
18. [Decisions](#18-decisions)
19. [Open questions for the maintainer](#19-open-questions-for-the-maintainer)

## 1. Goals and non-goals

**Goals**

- Free forever and open source (Apache-2.0). No ads, no account, no paywall, no tracking.
- Any language through **packs**, each added by pull request and checked against YAML schemas:
  language packs (with extra categories), add-on category packs, design packs (each course names a default
  design; learners can pick any design for any course, §5.4), UI language packs.
- **Offline-first PWA.** One button installs it to the home screen on all major browsers and systems.
- Simple, friendly UI. A bit funny, with a mascot. Gamification and rewards.
- Learning methods that work, starting with what ¡Vamos!/Cheerio! do: Leitner flashcards, typed tests,
  exercises and speech output.
- The app notices when a new version of the app or of an installed pack is out.
- Small: strict size budgets, minified logo (0.9 KB).
- The UI follows the device language. UI translations are packs too.
- Privacy and security by design. The repository is scanned regularly and the maintainer gets notified.
- PayPal donation link.

**Non-goals for 1.0:** a backend, accounts, cloud sync, public leaderboards, AI chat, ads, app store
builds (maybe later, see §13), packs from third-party URLs (see §12).

## 2. Overview

```text
 Repository (GitHub)                          Device (browser)
 ┌────────────────────────────┐   build      ┌──────────────────────────────────────┐
 │ src/      app shell        │ ───────────▶ │ App shell (precached by sw.js)       │
 │ packs/    *.yaml (data)    │  validate,   │   core/  pure logic, unit-tested     │
 │ schemas/  *.schema.yaml    │  compile,    │   ui/    views and components        │
 │ scripts/  build and checks │  size check  │   sw.js  offline, app updates        │
 └────────────────────────────┘              │ Pack cache (Cache Storage)           │
            │ GitHub Actions                 │   packs/…/<id>-<hash>.json on demand │
            ▼                                │ Learner data (IndexedDB, local only) │
   GitHub Pages (static HTTPS) ◀── fetch ────│   progress, XP, badges, settings     │
     _site/ = src/ + packs/index.json + packs └──────────────────────────────────────┘
```

There is no server-side code. Everything the app needs is static files on GitHub Pages. Learner
data never leaves the device.

## 3. Tech stack

- **Plain HTML, CSS and JavaScript** (ES2022 modules). No framework, no bundler, **no runtime
  dependencies** (D1). The browser loads the modules as they are.
- **Node.js ≥ 22** for tooling (CI uses 24). Dev dependencies run at build time only. They are pinned
  in `package-lock.json` and updated by Dependabot:
  `yaml` (YAML parser, no deps), `ajv` (JSON Schema 2020-12; formats are written as `pattern`, D24),
  `@biomejs/biome` (lint and format, one binary), `axe-core` (accessibility scan, evaluated into the
  page over CDP by `scripts/agent/e2e-smoke.mjs`, D74). A new dependency needs a reason in the PR.
- **Tests:** `node:test` for logic; E2E over the Chrome DevTools Protocol (`scripts/agent/e2e-*.mjs`,
  D74); Playwright only once Firefox and WebKit are tested.
- **Hosting:** GitHub Pages at `https://free-language-learning-app.github.io/` (D19), deployed by
  GitHub Actions on release tags (D20). All URLs are relative, so the app also works under any base
  path (fork previews).
- **Browser baseline:** last 2 versions of Chrome, Edge, Firefox and Safari; iOS/iPadOS Safari ≥ 16.4;
  Samsung Internet. APIs used: ES modules, Service Worker, Cache Storage, IndexedDB, SubtleCrypto,
  `Intl` (PluralRules, DateTimeFormat), constructable stylesheets (`adoptedStyleSheets`, Safari ≥ 16.4),
  `FontFace`, Trusted Types where available, Web Speech API (optional). Dark mode works through
  `prefers-color-scheme` plus a `data-theme` attribute. `light-dark()` is not used because iOS 16 lacks it.
  Optional APIs (Trusted Types, Web Speech) are feature-detected before every use: where they are
  missing, an unguarded call throws.

## 4. Repository layout

```text
AGENTS.md, CLAUDE.md         rules for coding agents (CLAUDE.md imports AGENTS.md)
README.md, README.de.md      project page (English is maintained, German follows at releases)
CONTRIBUTING.md, SECURITY.md contributing guide, vulnerability reporting
src/                         app shell = deployed as-is (plus generated files)
  index.html                 the only page; views are rendered by JS
  sw.js                      service worker (cache, offline, updates)
  manifest.webmanifest       install metadata
  app.config.json            name, donate URL … (forks change only this); no registry URL: the registry
                             is always packs/index.json next to the app, same origin (D4)
  core/                      pure logic, no DOM, all of it unit-tested:
                             answer-check, scheduler (Leitner, later FSRS), session, exercises,
                             gamification, badges, packs (registry, compatibility), i18n, backup,
                             storage/ (stores.js, idb.js, memory.js), settings, migrations
  ui/                        DOM code: router, views/, components/, install, updates, speech, theme
  styles/                    tokens.css (default tokens), base.css (layout and components)
  icons/                     logo.svg (source of truth), generated PNG icons
  screenshots/               manifest screenshots (`npm run shot -- --manifest`) and the link-preview
                             image social.png (`npm run shot -- --social`, D81); not precached
packs/
  languages/<lang>/pack.yaml            language pack: metadata, answer rules, levels
  languages/<lang>/categories/*.yaml    one file per category (the cards)
  languages/<lang>/grammar/*.yaml       optional tables (verb forms, plurals …), data only
  addons/<lang>-<slug>/addon.yaml       extra categories for an existing language
  designs/<id>/design.yaml              look and humor (+ mascot.svg, optional font)
  ui/<locale>.yaml                      UI translation (en.yaml is the reference)
schemas/                     JSON Schema 2020-12 written in YAML: one per pack kind + registry
scripts/                     reusable scripts; catalogue: scripts/INDEX.md, rules: scripts/README.md
  agent/                     session helpers: context, session log, Markdown sections, SVG check/render
  build/                     pipeline behind npm run: dev-server, build, validate-packs, check-size, sbom, new-pack, icons
  lib/                       shared pure modules (Markdown, sessions, SVG allowlist, CLI), tested
test/                        unit tests (mirrors src/core and scripts/lib), e2e/ (Playwright)
docs/                        ARCHITECTURE, ROADMAP, STATUS
.claude/skills/              step-by-step procedures for agents
.agents/skills.json          registers .claude/skills/ for Antigravity (no duplication)
.github/                     workflows, dependabot.yml, CODEOWNERS, templates, FUNDING.yml
```

## 5. Packs

### 5.1 Pack kinds

| Kind | Path | Purpose | Example id |
|---|---|---|---|
| `language` | `packs/languages/es/` | Target language: cards by category and level, answer rules, speech locale, special keys | `es`, `en-GB`, `pt-BR` |
| `addon` | `packs/addons/es-football/` | Extra categories for an existing language pack | `es-football` |
| `design` | `packs/designs/es/` | Look and humor of a course: colors, mascot, cheers, confetti, optional font | `es`, `default` |
| `ui` | `packs/ui/de.yaml` | UI translation, plus answer rules for answers typed in this language | `de`, `en` |

Common header of every pack (the schemas check it):

```yaml
# yaml-language-server: $schema=../../../schemas/language-pack.schema.yaml
schema: 1              # pack format version
id: es                 # BCP 47 for language/ui packs, kebab-case otherwise; unique per kind,
                       # language + addon ids also unique together (§5.3)
kind: language
version: 1.0.0         # SemVer of the content (§17)
minApp: 1.0.0          # oldest app version that can read this pack
name: { en: Spanish, de: Spanisch, es: Español }
license: CC-BY-SA-4.0  # SPDX id from an allowlist (D57)
authors: [github-handle]
sources: []            # attribution for third-party content: { title, url, license }
changes: { en: 20 new food cards } # optional: what this version brings; the update toast shows it (§6)
```

The `$schema` comment gives contributors autocompletion and live validation in VS Code (YAML extension)
and JetBrains IDEs.

### 5.2 Language pack

`packs/languages/es/pack.yaml`:

```yaml
schema: 1
id: es
kind: language
version: 1.0.0
minApp: 1.0.0
name: { en: Spanish, de: Spanisch, es: Español }
locale: es-ES                # speech output and recognition
direction: ltr               # rtl for ar, he, fa …
design: es                   # default design pack
levels: [A1, A2, B1, B2, C1, C2]   # CEFR; a pack may use fewer
translations: [de, en]       # learner languages; the build computes coverage per language
categories: [greetings, restaurant, school]   # order in the UI; files in categories/
path: [greetings, school]    # optional: recommended topic order on the learn page (D88)
grammar: [present]           # optional grammar tables; files in grammar/
keyboard: [á, é, í, ó, ú, ü, ñ, ¿, ¡]        # extra keys below the input field
answerCheck:                 # rules for answers typed in Spanish
  punctuation: "¿¡?!.,;:\"„“«»"
  lenientDiacritics: true    # cafe for café counts as correct, with a hint
  keepDiacritics: [ñ]        # but año ≠ ano
  articles: [el, la, los, las, un, una, unos, unas]   # missing article = "almost"
  typos: 1                   # edit distance that counts as "almost" (0 = off)
license: CC-BY-SA-4.0
authors: [github-handle]
```

`packs/languages/es/categories/restaurant.yaml`:

```yaml
# yaml-language-server: $schema=../../../../schemas/category.schema.yaml
id: restaurant
name: { en: Restaurant, de: Restaurant, es: Restaurante }
emoji: "🥘"
cards:
  - id: la-cuenta            # stable forever: progress is stored under this id
    level: A1
    term: la cuenta
    pos: noun                # optional: noun, verb, adj, adv, phrase, …
    gender: f                # optional
    tr: { de: die Rechnung, en: the bill }
    example:
      text: La cuenta, por favor.
      tr: { de: "Die Rechnung, bitte.", en: "The bill, please." }
  - id: lleno
    level: A2
    term: [lleno, llena]                 # forms of the term: all are accepted and all are shown
    tr: { de: [voll, satt], en: full }   # a list = several accepted answers, the first is shown
```

Conventions: **alternatives are always YAML lists** (D17), in `term` and in every `tr` language. Each
entry is a complete answer: `[der Freund, die Freundin]`, not `der/die Freund/in`; `[lleno, llena]`, not
`lleno/a`. The answer check never splits strings, and the validator warns about `/` in `term` and `tr`.
`(…)` in a translation is a hint and not required ("einladen (bezahlen)"). `reading` holds a
transliteration for non-Latin scripts (ja, zh, ru, ar …). Card ids are `^[a-z0-9]+(-[a-z0-9]+)*$`
and unique within the pack.

**Grammar tables** (optional, data only, used by the "verb forms" exercise):

`packs/languages/es/grammar/present.yaml` (schema `grammar.schema.yaml`):

```yaml
id: present
kind: conjugation
level: A1                    # optional; the exercise offers tables up to the course level
name: { en: Present tense, de: Präsens }
persons: [yo, tú, él/ella, nosotros, vosotros, ellos]
verbs:
  - { verb: hablar, tr: { de: sprechen }, forms: [hablo, hablas, habla, hablamos, habláis, hablan] }
  - { verb: llover, forms: [null, null, llueve, null, null, null] }   # null = no form for that person
```

`persons` are labels in the target language and are never typed. A verb needs one form per person (the
validator checks it) and appears once per table; a form may be a list of alternatives (D17). Optional:
`note` (localized one-line explanation), `tr` per verb (meaning, shown as a hint). The tables have no
stable ids like cards: the exercise ("Practice" tab) counts towards XP and the daily goal, not towards
the Leitner boxes. The build embeds the tables in the pack JSON (`grammar`, in the listed order).

Rule-based grammar (suffix rules) comes later as declarative data. It is never code.

### 5.3 Add-on pack

```yaml
schema: 1
id: es-football
kind: addon
extends: es                 # must exist; categories must not collide with the base pack
version: 1.0.0
minApp: 1.0.0
name: { en: Spanish – Football, de: Spanisch – Fußball }
categories: [football]      # categories/football.yaml, same format as in language packs
license: CC-BY-SA-4.0
authors: [github-handle]
```

Progress keys are `<packId>/<cardId>` (§7), and both language and add-on packs carry cards. So their ids
share one namespace: the validator rejects an add-on id that equals any language id (BCP 47 allows
`es-football` as a language tag), and add-on ids must start with `<extends>-`. A progress key then
always names exactly one pack.

### 5.4 Design pack

```yaml
schema: 1
id: es
kind: design
version: 1.0.0
minApp: 1.0.0
for: [es]                   # made for these courses; any design works with any course
name: { en: Sun & Cactus, de: Sonne & Kaktus }
tokens:                     # only these keys; values are checked (hex colors, numbers)
  light: { bg: "#fff8e1", surface: "#ffffff", ink: "#2a0f0c", muted: "#6e4f45", line: "#2a0f0c",
           accent: "#c60b1e", onAccent: "#ffffff", button: "#ffc400", onButton: "#2a0f0c", cardBack: "#ffd84d" }
  dark:  { bg: "#1c0c0a", surface: "#2a1411", ink: "#fff3e0", muted: "#d6bfa9", line: "#fff3e0",
           accent: "#d93044", onAccent: "#ffffff", button: "#ffc400", onButton: "#2a0f0c", cardBack: "#4a3a00" }
  radius: 22                # px
  shadow: hard              # hard | soft | none
font:                       # optional, self-hosted, OFL-1.1 or Apache-2.0 only
  family: Bricolage Grotesque   # for credits only; the app loads the file under a fixed internal name
  file: bricolage-latin.woff2
  license: OFL-1.1
mascot:
  file: mascot.svg          # ≤ 8 KB, checked at build, shown via <img> only
  name: { en: Paco the cactus, de: Kaktus Paco }
  motto: "¡Menéate, menéate, cactus!"     # in the target language
cheers: ["¡Olé!", "¡Increíble!", "¡Qué crack!", "¡Toma ya!"]   # correct answer
comfort: ["¡Casi!", "¡Ay, no!", "¡Uy!"]                          # wrong answer
confetti: ["🎉", "💃", "🌶️", "🍊", "⭐"]
texts:                      # jokes per UI language (also cheers/comfort lists, D58); missing ones fall back to the UI texts
  de:
    levels: { A1: Hola-Anfänger, A2: Tapas-Tourist, B1: Siesta-Profi, B2: Flamenco-Fan, C1: Fast Einheimisch, C2: Más español que la paella }
    empty: Hier ist es noch so leer wie Madrid im August.
  en:
    levels: { A1: Hola Rookie, A2: Tapas Tourist, B1: Siesta Pro, B2: Flamenco Fan, C1: Almost Local, C2: More Spanish than paella }
license: CC-BY-SA-4.0
authors: [github-handle]
```

The validator computes WCAG contrast, light and dark: text ≥ 4.5:1 for `ink/bg`, `ink/surface`,
`ink/cardBack`, `muted/surface`, `onAccent/accent`, `onButton/button`; non-text ≥ 3:1 (WCAG 1.4.11,
borders, focus ring, progress) for `line/bg`, `line/surface`, `accent/bg`, `accent/surface`. A
contributed design cannot break accessibility.

**How a design reaches the page** (D15, D16): the font and the mascot stay separate files; the build gives
them hashed names (§5.6), never base64 inside the pack JSON. The pure function `core/design.js`
`designCss(tokens)` turns the tokens into CSS text: `:root { --bg: … }`, the dark values under
`@media (prefers-color-scheme: dark)` for `:root:not([data-theme="light"])`, and again for
`[data-theme="dark"]`. It writes only values that match the schema patterns (hex color, number, enum)
and drops everything else. `ui/` puts that text into one `CSSStyleSheet` (`replaceSync`) in
`document.adoptedStyleSheets`, so switching the system theme needs no JavaScript. The font is
downloaded like every pack file and checked against its SHA-256 (§5.7); the verified `ArrayBuffer` goes
to `new FontFace("flla-design", buffer)` + `document.fonts.add()` only while the design is active. A
URL source would skip the hash check, and no pack string ever ends up in CSS. Both are CSSOM, which `style-src 'self'` allows (§12). Fallback, if an
engine ever applies the CSP to constructed sheets: `documentElement.style.setProperty()` plus a
`matchMedia` listener.
`default` is the app's own design in the logo colors (teal to blue). It has no character; its mascot
slot shows the logo's speech-bubble card.

### 5.5 UI language pack

```yaml
schema: 1
id: de
kind: ui
version: 1.0.0
minApp: 1.0.0
name: { de: Deutsch, en: German }
direction: ltr
fallback: en
answerCheck: { articles: [der, die, das, ein, eine, einen], lenientDiacritics: false }
strings:
  nav.learn: Lernen
  home.hello: "Hallo, {name}!"
  streak.days: { one: "{count} Tag am Stück", other: "{count} Tage am Stück" }
license: CC-BY-SA-4.0
authors: [github-handle]
```

- `en.yaml` is the reference: every key is defined there first. Other locales may be partial. The build
  reports coverage, and the app falls back key by key: chosen locale → `fallback` → `en`.
- Placeholders (`{name}`) must match the reference. Plural forms are `Intl.PluralRules` categories.
- Plain text only. `**bold**` is the only markup; the UI renders it into `<strong>` with DOM calls.
- `answerCheck` holds the rules for answers typed in this language (e.g. German articles when someone
  translates Spanish into German).

### 5.6 Build and registry

`npm run build` (also run by CI):

1. **Validate** every pack against its schema (ajv), then run semantic checks: unique ids, `extends`
   exists, placeholders match `en`, contrast (§5.4), SVG allowlist (§12), size limits, license allowlist.
   On PRs, also check against the base branch: card ids may only disappear if they are listed in
   `retired: [{ id, replacedBy }]`, and a changed pack must raise its `version`.
2. **Compile** each pack (with its categories and grammar) to minified JSON:
   `_site/packs/<kind>/<id>-<sha8>.json` (`<kind>` = `languages`, `addons`, `designs`, `ui`; ids are only
   unique per kind). Assets (mascot, font) are copied as they are to `_site/packs/<kind>/<id>/<name>-<sha8>.<ext>`; in the
   compiled design, `mascot`/`font` carry that `url` instead of `file` (D34). Categories are embedded in the pack JSON.
   Every URL contains the content hash, so it is cached forever.
3. Write the **registry** `_site/packs/index.json`:
   `{ schema, app: { version }, packs: [{ id, kind, version, minApp, name, url, bytes,
   sha256, assets: [{ url, bytes, sha256 }], extends, for, levels, coverage: { de: 100, en: 87 },
   changes }] }`. Because every file has its own entry and hash, a pack may consist of several files.
4. Copy `src/`, generate the icons, and write into `sw.js` the content hash of all files (`VERSION`)
   plus the complete precache list (every app shell file with its SHA-256, §6).
5. Write the **SBOM** `_site/sbom.cdx.json` (`scripts/build/sbom.mjs`, §12).
6. **Size check** against the budgets (§15). CI fails if a budget is exceeded.

The build is **deterministic**: no timestamps, sorted keys and file lists. The same sources give
byte-identical output, so `VERSION` and the registry change only when content does, and a rebuild never
shows learners an update. Where a date is wanted (SBOM), it is the commit time (`SOURCE_DATE_EPOCH`).

`npm run dev` serves `src/`, compiles packs on request and turns caching off (network first, like
¡Vamos!).

**Split by learner language (D53).** In the source, every card keeps all its translations
(`tr: { de, en, … }`): easy to write and review, and gzip packs repeated keys well. When a compiled language
pack is larger than its file budget (§15, gzip), the compiler (`splitByTranslation` in
`scripts/lib/compile.mjs`) writes the pack file as a base without `tr` and `example.tr`, plus one file per
learner language, `packs/languages/<id>/tr-<lang>-<sha8>.json` = `{ id, lang, cards: { <cardId>: { tr,
example } } }`. The registry lists them in the entry's `translationFiles: [{ lang, url, bytes, sha256 }]`;
`coverage` still comes from the whole pack. A course loads the base and its learner language only
(`loadCourse` → `withTranslations` in `core/packs.js`); installing or updating a pack stores every file, so
any course of it works offline. Packs under the budget stay one file. If PRs for new learner languages
start to conflict, translations can move into their own source files (`categories/<cat>.<lang>.yaml`)
with the same card ids.

### 5.7 Packs in the app

- **First start:** detect the UI locale (§11) and load its UI pack. `en` is precached as the fallback.
  Then ask which language to learn; the list comes from the registry, with names in the UI language.
  No flags: flags are countries, not languages. Next, a level pick ("I'm new" = A1), then the first
  cards. The language pack and its default design download in the background. The UI says
  "✓ available offline" when done.
- **Integrity:** the app computes SHA-256 of every download (SubtleCrypto) and compares it with the
  registry. If they differ, the file is thrown away and the registry is fetched again (§6).
- **Compatibility:** if `minApp` is newer than the app, the UI says "update the app" and starts the
  app update check.
- **Storage:** pack files in Cache Storage (`flla-packs`), metadata in IndexedDB (`packs` store).
- **Pack manager** (`#/packs`): installed packs with size and version, update, remove, "download
  everything for offline" (D47).

## 6. Updates

- **App:** the build stamps a content hash into `sw.js`. The app checks `sw.js` automatically only at
  start (D28); after that only the "Check for updates" button does. A new version installs in the background and
  waits. A toast says "New version – reload". The app never reloads in the middle of an exercise.
  Settings → About shows the version and has a "Check for updates" button. Same flow as ¡Vamos!
  (`pwa.js`), which already works well. Registration uses `{ updateViaCache: 'none' }`: browsers
  already fetch `sw.js` itself past the HTTP cache (GitHub Pages sends `max-age=600`); `'none'`
  extends that to scripts the service worker imports.
- **Packs:** `packs/index.json` is fetched network-first (`no-cache`) at start only (D28), then compared with the installed packs. With `autoUpdatePacks` (default: on),
  updates download in the background, get verified, and are swapped in after the current exercise.
  With it off, a badge shows "2 updates". The registry text `changes` appears in the toast.
- **Packs never outrun the app:** a release puts the new `index.json` online at once, while returning
  learners still run the old app from the service worker cache. So the updater (automatic or manual)
  only installs packs whose `minApp` ≤ the running app version. A newer pack that needs a newer app keeps
  its installed version and starts the app update check (§5.7); after the reload, the new app installs
  it. The rule lives in `core/` with tests (old app + new registry).
- **Only the latest deploy exists:** GitHub Pages serves only the newest build; files of older builds
  answer 404 afterwards. So the service worker precaches the **complete** app shell while it installs
  (the list with SHA-256 from the build, fetched with `cache: 'reload'` and checked); a 404 or a wrong
  hash fails the install, which the next update check retries. The app never loads shell files lazily
  from the network. A pack download that returns 404 or a wrong hash means the registry the app holds
  is outdated: it fetches `packs/index.json` again (`no-cache`) and retries once with the new URL. If
  that fails too, the installed version stays until the next check.
- **Progress survives updates** because card ids are stable. Retired ids move to `replacedBy`.

## 7. Learner data

Everything stays on the device, in the IndexedDB database `flla`:

| Store | Key | Content |
|---|---|---|
| `settings` | `me` | uiLocale, learnerLang, activeCourse, theme, dailyGoal, speechRate, autoUpdatePacks, onlineVoices, sounds, calmMode |
| `courses` | target language | level, design, chosen categories, createdAt |
| `progress` | `<packId>/<cardId>` | box (or FSRS state), due, seen, right, wrong, lastResult |
| `days` | `YYYY-MM-DD` | xp, exercises, goalReached, freezeUsed |
| `rewards` | reward id | badges, stickers, unlockedAt |
| `notes` | `<packId>/<cardId>` | mnemonic (personal note, D95) |
| `packs` | `<kind>/<id>` (ids are unique per kind only: language `es` and design `es`) | version, sha256, url, installedAt |
| `meta` | `db` | dbVersion, lastBackup |

- After the first session, the app calls `navigator.storage.persist()`. This guards against Safari
  deleting data after 7 days without a visit. Installed apps usually get it.
- **Backup:** export and import as a JSON file (versioned, validated, size-limited). The app reminds
  every 30 days once ≥ 20 words are learned. It can also import ¡Vamos!/Cheerio! backups, mapping
  their words to card ids.
- **Migrations:** `meta.dbVersion` plus pure, tested migration functions.
- **Delete everything:** one button in Settings (with confirmation) clears IndexedDB and the pack cache (D40).
- `core/` uses a storage interface; tests use `storage/memory.js`.

## 8. Learning methods

**For 1.0, everything ¡Vamos!/Cheerio! already do** (their `lernlogik.js` is the reference):

- **Flashcards:** tap anywhere on the card or Space turns it over and back, as often as the learner likes. Four actions,
  each a swipe, a button at the card's edge (✓ ↻ 🔊 ↶) and a key, also before the card was turned (D83): towards "Good" (→)
  = knew it, towards "Again" (←) = again, up (↑) = read term and example aloud, down (↓) = take the last rating back. This
  self-rating can raise a card to box 2 at most; higher boxes must be earned in the test.
- **Typed test with Leitner boxes 0–5:** intervals 0, 1, 2, 4, 7, 30 days. Correct moves a card up a
  box, wrong moves it down, "almost" keeps it. Boxes 0–1 ask for recognition (target → learner
  language), box 2 asks for single-word production (learner → target language), and boxes 3–5
  automatically shift into context (example sentence as cloze or listening when a gap exists, else
  production, D99). Due cards come first: last wrong, then low box, then oldest. If too few are due,
  cards due soon fill up (never box 5).
- **Exercises:** quick round (surprise mix across due + new words), multiple choice, typing, cloze with the example sentence, sentence builder (word tiles), matching pairs, listening, verb forms.
- **Lenient answer check** (rules from the packs, §5.2/§5.5): case, punctuation, accents (correct
  with a hint), missing article (almost), alternatives, one typo (almost). An "I was right" button
  overrides the verdict.
- **Daily goal, streak, review calendar, hard words, statistics.**
- **Speech:** speech output through the Web Speech API with the pack's `locale` and a speed slider.
  The pronunciation check (SpeechRecognition) is **opt-in only**, because Chrome sends the audio to
  Google; the app says so before switching it on.

**Prepared, later (see roadmap):** FSRS as an alternative scheduler, behind the `Scheduler` interface
`next(state, grade, now) → state`. Also: dictation, dialogue packs,
speed round, mixed review across courses, grammar notes per category.

**Adding an exercise type:** a pure generator in `core/exercises/` (with tests), a view in
`ui/views/practice/`, the UI strings, an entry in the practice menu, and an E2E smoke test.

## 9. Gamification and rewards

Principles: motivate, never manipulate. No guilt-trip messages, no notification spam. Streak freezes
are earned, never bought. "Calm mode" (D65) turns off all of it except progress.

- **XP:** correct +10, almost +5, card reviewed +2, daily goal reached +20. The constants live in
  `core/gamification.js`.
- **Daily goal and streak.** One freeze is earned per 7-day streak (at most 2 held). The streak only
  breaks the day after a missed day.
- **Ranks per course** (D68, `core/ranks.js`): by words met, with funny names from the design pack
  ("Tapas Tourist").
- **Badges** are data-driven (`core/badges.js`: id, condition on statistics, i18n key). Examples: first
  card; 10/100/1000 words in box 5; 7/30/100/365 days streak; night owl; early bird; perfect test;
  polyglot (2+ courses); level complete; and a kind "welcome back" after a break.
- **Sticker album** (D69, `core/stickers.js`): one sticker per topic and level of a course, earned once
  every card in it was known at least once. Design packs may ship `stickers` (symbols); otherwise the
  topic's emoji is used.
- **Celebrations** (D70, `core/celebrations.js`, `ui/celebrate.js`): confetti (off with
  `prefers-reduced-motion`); at the session end a box with the mascot (hops once with motion allowed)
  names what is new: rank up, sticker earned, daily goal reached. Before/after snapshot, nothing stored;
  hidden in calm mode.
- **Sounds** (D71, `core/sounds.js`, `ui/sound.js`): opt-in (`settings.sounds`, off by default), short sine
  tones generated with WebAudio (0 KB of audio files) for right/almost/wrong and the session end; silent in calm mode.
- **Weekly recap** (D64): "42 words this week: enough to order dinner and complain about the weather!"
- Everything is local. There are no leaderboards, because there is no server.

## 10. UI and UX

- **One page, hash router:** `#/learn`, `#/test`, `#/practice`, `#/progress`, `#/packs`, `#/settings`,
  `#/about`, `#/privacy`. A bottom tab bar on phones and a top bar on desktop. Four tabs: Learn ·
  Practice · Progress · More.
- **First run under 30 seconds:** language detected → "What do you want to learn?" → level → first
  card. No sign-up screen.
- **Learning path (D88):** below the learn card, "Your learning path" shows the suggested topic and the next
  ones (pack `path`, else category order) with a button that narrows the topic choice to it.
- **Accessibility (WCAG 2.2 AA):** touch targets ≥ 44 px, visible focus, full keyboard and screen
  reader support, `aria-live` for feedback, `prefers-reduced-motion`, light/dark/system theme, text
  zoom, RTL through logical CSS properties (`margin-inline` …). Course content gets `lang` so that
  speech, fonts and hyphenation are right.
- **Design tokens** (CSS custom properties) are the only way a design pack changes the look.
  `base.css` never contains raw colors. They reach the page as one constructed stylesheet with the
  light and dark values; the system theme switches them through CSS alone (§5.4, D15).
- **Humor:** mascot lines, cheers, empty states, rank names. Friendly and self-ironic, never mocking
  the learner. Jokes are localized, not translated word for word.
- **Mascots** come with the language designs (the dancing cactus for Spanish, the guardsman for
  British English …). The default design uses the logo's speech-bubble card.

## 11. UI languages

- **Detection:** `navigator.languages` → the first match among the registry's UI packs (exact, e.g.
  `pt-BR`, then the base language `pt`), else `en`. It can be changed in Settings. The learner language
  (translations on the cards) follows the UI language by default and can differ.
- `t(key, params)` handles plural objects; numbers and dates are formatted with `Intl`.
- `en` and the detected locale are cached. Switching language downloads the UI pack.
- Missing card translations in the learner language: fall back to `en` with a small marker, or hide
  those cards (setting).
- `<html lang dir>` follows the UI pack.

## 12. Security and privacy

**Threat model:** static site, no backend, no secrets in the app. The main risks are malicious content
in pull-requested packs (XSS through strings, SVG or CSS), the supply chain (dev dependencies, GitHub
Actions), and privacy leaks to third parties.

**In the app**

- **Packs are data only:** no JS, HTML or CSS. Strings go into the DOM with `textContent`; `innerHTML`
  and similar sinks are banned (lint rule and review).
- **Content Security Policy** in a `<meta>` tag (GitHub Pages cannot set headers):
  `default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self';
  connect-src 'self'; manifest-src 'self'; worker-src 'self'; base-uri 'none'; form-action 'none';
  require-trusted-types-for 'script'; trusted-types flla-sw`. `img-src` needs no `data:`, because pack
  images are files (D16). There are no inline scripts or styles; design tokens and fonts go through
  CSSOM (§5.4), which `style-src 'self'` allows. `<meta name="referrer" content="no-referrer">`.
- **Trusted Types:** one policy, `flla-sw`, only for the service worker URL; the CSP allows no other
  name. Browsers without Trusted Types ignore both directives, but `trustedTypes.createPolicy()` would
  throw there. So the app creates the policy only `if (globalThis.trustedTypes)` and registers the
  plain string `'./sw.js'` otherwise. An E2E test covers both paths.
- **SVG from packs** passes an allowlist check at build (`scripts/lib/svg.mjs`, also available as
  `scripts/agent/svg-check.mjs`): basic shapes, groups, gradients, clip paths and masks, harmless filter
  primitives (`feDropShadow`, `feGaussianBlur` …), plus presentation attributes. No `script`, `style`,
  `foreignObject`, `image`, `use`, event handlers, `data:`/`javascript:` or external `url()`. SVGs are
  shown only through `<img>`.
- **Limits:** the schema caps string lengths, list sizes and file sizes. The only URLs in packs are
  `https://` source links, rendered as plain links with `rel="noopener noreferrer"`.
- **Integrity:** SHA-256 check of every pack (§5.7).
- **No third-party requests at runtime:** no CDN, no Google Fonts, no analytics (D11). The only
  outbound link is PayPal, a plain link the user taps. Online voices and speech recognition can send
  text or audio to Google, Apple or Microsoft. That is why `onlineVoices` is off by default and the
  pronunciation check is opt-in, each with an explanation.
- **Backup import:** size limit, `JSON.parse`, structural validation, no merging into plain objects
  (prototype-pollution safe: `Object.hasOwn`, `Map`).
- **One origin for the whole organization (D19):** `https://free-language-learning-app.github.io` is
  the origin of every Pages site of the org. A site at `/<other-repo>/` could read the learner's
  IndexedDB and caches, and the service worker (scope `/`) would see its requests. So only this repo
  publishes Pages in the org (org setting: members cannot create Pages sites; other projects get their
  own domain), and the service worker answers only its precache list and `packs/`; every other request
  goes to the network untouched.
- **Clickjacking (residual risk):** `frame-ancestors` and `X-Frame-Options` work only as HTTP headers,
  which Pages cannot set. To keep the risk small, the app renders only a link "open in its own tab" when
  it runs inside a frame (`window.top !== window`), and destructive actions (delete everything, backup
  import) always ask for confirmation.
- A **privacy page** in the app (`#/privacy`) explains what is stored, where, and how to delete it.

**In the repository**

| Measure | What it does | Notifies |
|---|---|---|
| Dependabot (npm + GitHub Actions, weekly, grouped) | update PRs, security alerts | GitHub notification + email |
| CodeQL (JavaScript, on PRs + weekly) | code scanning | Security tab, email |
| `security.yml` (PRs, main, weekly, D38) | Trivy: HIGH/CRITICAL vulnerabilities in `package-lock.json` (dev dependencies included), secrets in the whole checkout | failed check on the PR; failed scheduled run → email |
| OpenSSF Scorecard (weekly) | checks repo hygiene | Security tab |
| Secret scanning + push protection | blocks committed secrets | email |
| Private vulnerability reporting | see SECURITY.md | email |
| SBOM, CycloneDX 1.6 JSON (every build, D21) | lists what the app ships: every file with SHA-256, npm packages (dev-only ones as `excluded`), packs with license and sources (phase 2); states that there are no other runtime dependencies | published at `/sbom.cdx.json`, attached to each GitHub release |

Also: actions pinned to commit SHAs, `permissions:` least privilege per job, `persist-credentials: false`,
`npm ci --ignore-scripts`, no `pull_request_target` with checkout of PR code. CODEOWNERS require a
maintainer review for `src/`, `scripts/`, `schemas/` and `.github/`. Pack-only PRs need green
validation plus one review.

## 13. Installability

Manifest: `id: "/"` (never changes: a new `id` makes installed apps a different app; it resolves
against the origin, so a fork's preview keeps its own), `name` (Free Language Learning App),
`short_name` ("Language App", D57), `start_url: ./`, `scope: ./`, `display: standalone`, theme
colors, icons: SVG + 192 PNG (`any`), 512 PNG (`maskable`) (D29), screenshots (D30; richer install dialog on Android
and desktop Chrome), and shortcuts (Learn, Practice). Apple: `apple-touch-icon` 180 px and
`apple-mobile-web-app-title`.

Install button (`ui/install.js`, based on ¡Vamos! `pwa.js`):

| Platform / browser | How |
|---|---|
| Chrome, Edge, Opera, Samsung Internet, Brave on Android, Windows, macOS, Linux, ChromeOS | `beforeinstallprompt` → one tap |
| Safari on iPhone/iPad (other iOS browsers from 16.4 too) | guided sheet: Share → Add to Home Screen |
| Safari on macOS 17+ | guided sheet: File → Add to Dock |
| Firefox on Android | guided sheet: menu → Install |
| Firefox on Windows (143+) | guided sheet: web apps button in the address bar → taskbar + Start menu |
| Firefox on macOS, Linux, older Windows | no built-in install (checked 2026-12): a hint that the app also works offline in a tab |

`appinstalled` hides the button. Where the browser cannot report it, the sheet has an "Already
installed" button. At every start (D78) the app also checks: running as the installed app (any display
mode but `browser`) → hide and save `installed`; Chromium's `getInstalledRelatedApps()` (manifest
`related_applications` names the app's own manifest) → hide for this session only, so an uninstall brings
the button back. **Later:** Microsoft Store and Google Play through PWABuilder/TWA. In a Play build
the PayPal link must be hidden (Play policy).

## 14. Donations

- `src/app.config.json`: `"donate": { "paypal": "https://paypal.me/ChristianPlagens" }` (forks change it).
- "Support this app" in About. A gentle, dismissible hint after big milestones (e.g. a 30-day
  streak), at most once every 90 days, never during an exercise (D66).
- A plain link (no PayPal SDK, no tracking pixel), `rel="noopener noreferrer"`. Donating unlocks nothing.
- `.github/FUNDING.yml` (Sponsor button on GitHub) and a badge in the README.

## 15. Size and performance budgets

The budgets guard against waste, not against features: when a worthwhile feature needs more, raise the
budget within reason (a D-line in §18, keep the first-visit sum below) instead of squeezing unrelated code.
Bytes that buy nothing (duplicates, unused code, uncompressed data) are still a bug.

Enforced by `scripts/build/check-size.mjs` in CI, measured on the build output (`_site/`, whole-line comments stripped, D51):

| Item | Budget |
|---|---|
| `icons/logo.svg` | ≤ 2 KB (currently 0.9 KB) |
| all PNG icons | ≤ 20 KB |
| screenshots (manifest + `social.png`, all) | ≤ 80 KB |
| app shell (HTML + CSS + JS, gzip) | ≤ 150 KB (D72) |
| UI pack (gzip) | ≤ 15 KB |
| first visit: shell, `en` UI pack, the first language file, one design without font (gzip) | ≤ 500 KB (D72) |
| design pack incl. mascot, without font | ≤ 20 KB |
| font per design (optional, subset woff2; loads after the first cards) | ≤ 80 KB |
| language pack, one file (gzip) | ≤ 250 KB (D54); above that the compiler splits by learner language (§5.6, D53) |
| language pack, all files (gzip) | ≤ 1 MB (D54, D72) |

The file budgets add up to the first-visit budget (150 + 15 + 250 + 20 ≤ 500), so a valid pack can never
break it.

Targets: Lighthouse ≥ 95 in Performance, Accessibility and Best Practices; interactive in under 2 s on
a mid-range phone with a slow connection. The default design uses the system font (0 KB).

## 16. Quality and testing

- `npm run check` runs lint (Biome), unit tests, pack validation and the size check. It runs locally
  before every report and in CI on every PR.
- Every module in `core/` and `scripts/` has unit tests (target: ≥ 90 % of lines in `core/`).
- E2E in CI (job `e2e`, not required): `scripts/agent/e2e-smoke.mjs` walks the main screens of `_site`
  (start, course, flash-card session, test, practice, progress, more, settings, packs, about, privacy)
  and runs axe-core (WCAG 2.x A/AA, light and dark; serious/critical fail) (D74). The other
  `e2e-*.mjs` (offline reload, update toast, install, swipe, design, backup …) run locally per STATUS.
  Planned: Firefox and WebKit, RTL smoke test.
- Pack PRs get a report in the job summary (`scripts/build/pack-report.mjs`): changed packs with version,
  gzip size and coverage, errors, warnings, and an advisory overlap hint when a new language pack teaches a
  language that already has a pack. No PR comments, because those would need write tokens on fork PRs.

## 17. Versioning and releases

- **App:** SemVer in `package.json`. The build hash is shown in About. Releases are tags `vX.Y.Z` with
  an entry in `CHANGELOG.md` (Keep a Changelog) and the SBOM attached (§12); `pages.yml` creates the
  release after the deploy (D37).
- **Deploy only on release tags (D20):** pushes to `main` run `npm run check` and the build, but
  `pages.yml` deploys only for a tag `v*` (plus a manual run). The `github-pages` environment allows
  tags `v*` only. Pack updates ship with the next tag; a pack-only release is an app patch release.
- **Preview without staging:** a fork turns on Pages for itself and serves the app at
  `https://<user>.github.io/<repo>/`, another origin, so learner data stays apart. That works because
  the app uses relative URLs only (`start_url`, `scope`, registry, service worker).
- **Packs:** their own SemVer. Patch = fixes; minor = new cards, categories or translations;
  major = breaking (ids removed without `replacedBy`, which should be rare). CI enforces the bump.
- **Formats:** `schema: 1` in every pack. The build can migrate old schema versions; the app reads the
  versions it knows.

## 18. Decisions

| # | Decision | Why | Rejected alternative |
|---|---|---|---|
| D1 | Vanilla JS, no framework or bundler, zero runtime deps | small, fast, auditable, proven in ¡Vamos! | Preact/Svelte + Vite: nicer DX, more tooling and deps |
| D2 | Packs written in YAML, checked by JSON Schema (in YAML), compiled to JSON | easy to write, editor support, no YAML parser in the browser | JSON only (hard to write); YAML at runtime (+30 KB) |
| D3 | Packs are data only | PRs from strangers stay safe | plugins with JS |
| D4 | Only same-origin, reviewed packs; no third-party pack URLs | supply chain and XSS | open pack URLs |
| D5 | IndexedDB for learner data | async, larger, several courses | localStorage (5 MB, sync) |
| D6 | Leitner first, `Scheduler` interface for FSRS | proven, easy to explain | FSRS from day one |
| D7 | Single page with hash router | one HTML file, simple SW, offline | several pages like ¡Vamos! |
| D8 | English for code and public docs; German session docs | international contributors; the maintainer's working language | everything in German |
| D9 | GitHub Pages + Actions | free, HTTPS, no server | Netlify/Cloudflare (headers, but another account) |
| D10 | Content license per pack, proposed default CC BY-SA 4.0 | allows Wiktionary/Tatoeba material with attribution | Apache-2.0 for content (unusual for text) |
| D11 | No analytics | privacy | GoatCounter (cookie-free, opt-in) |
| D12 | System font by default; fonts only inside design packs | size | one global web font |
| D13 | Reusable scripts in `scripts/` (Node `.mjs`, logic in tested `lib/`), catalogued in `scripts/INDEX.md` | sessions reuse tools instead of rebuilding them; works on every OS | ad-hoc shell commands per session |
| D14 | Plain name "Free Language Learning App" and the maintainer's logo (speech-bubble flashcard with globe); storage prefix `flla` | says what it is, matches the GitHub organization | invented brand name and mascot ("Pollyglot", parrot) |
| D15 | Design tokens become one constructed stylesheet (`adoptedStyleSheets`), built by a pure function from schema-checked values; light/dark switch in CSS | works under `style-src 'self'`, no JS listener for the system theme, unit-testable | `style.setProperty` + `matchMedia` listener (fallback only); a CSS file per design from the build |
| D16 | Pack assets (mascot, font) are separate hashed files listed in the registry; fonts load via `FontFace` | about a third smaller than base64, cached forever, a font loads only when used, `img-src` without `data:` | base64 `data:` URIs inside the pack JSON |
| D17 | Alternative answers are YAML lists of complete answers; no `/` shorthand inside strings | the answer check needs no string tricks; the validator can warn | `lleno/a`, `der/die Freund/in` parsed at runtime |
| D18 | Build in vertical slices: v0.1 is a small app learners can use on Pages; breadth and extras follow (ROADMAP) | real use early; the pack format gets tested before many packs exist | one layer per phase (all packs, then all logic, then all UI) |
| D19 | The app lives at the root URL `https://free-language-learning-app.github.io/` (repo `free-language-learning-app/free-language-learning-app.github.io`, the org's Pages repo; renamed from `github.io` on 2026-12-15), served by GitHub Pages only, no own server; the org publishes no other Pages site on this origin (§12) | short URL for sharing, free, nothing to operate | sub-path `/github.io/`; a custom domain or a server for HTTP headers |
| D20 | Pages deploys only on release tags `v*`; previews run on a fork's own Pages | a push to `main` cannot break the learners' app; no staging server needed | every push to `main` deploys |
| D21 | SBOM as CycloneDX 1.6 JSON from an own script (`scripts/build/sbom.mjs`), deterministic, in every build and release | covers what ships (files, packs), not only npm packages; no dev dependency; same commit → same bytes | `npm sbom` (npm packages only, random serial, timestamp); `@cyclonedx/cyclonedx-npm` (extra dev dependency) |
| D22 | The build stamps `sw.js` only in two marked lines: `const VERSION = "dev"; // @build:version` and `const PRECACHE = []; // @build:precache`; `VERSION` = first 16 hex of SHA-256 over all `src/` file hashes; the precache list leaves out `sw.js`, the SBOM and `packs/` | the dev server serves `sw.js` unchanged; a missing or doubled marker fails the build instead of shipping a stale list | template file `sw.template.js`; injecting a separate `precache.json` (one more request, one more file to keep in sync) |
| D23 | Lint and format with Biome (exact pin); the ban on DOM and code sinks is a GritQL plugin (`scripts/lint/no-dom-sinks.grit`) with its own tests; Biome checks JS/JSON only, Markdown stays hand-formatted | Biome has no built-in `innerHTML` rule outside React; one binary, no ESLint plugin tree | ESLint + `eslint-plugin-no-unsanitized` (many dev packages); a grep script (no AST: flags comments and strings, misses odd spacing) |
| D24 | Schemas are YAML files in `schemas/`, registered under their file name and linked by relative `$ref` (`defs.schema.yaml#/$defs/…`); shared header via `$ref` + `unevaluatedProperties: false`; ajv strict (except `strictRequired`, for maps like `name.en`); no `ajv-formats`, URLs and versions are `pattern`s; Biome does not format `test/fixtures/packs` (copies of the §5 examples) | the same refs work in ajv and in the IDE, without a hosted `$id`; one dev package less; tests fail when docs and schemas drift | absolute `$id` URLs (IDE would fetch them); `ajv-formats` (`uri` also allows `http:` and `javascript:`) |
| D25 | Every commit raises the app version in `package.json` (SemVer from the conventional-commit header via `scripts/agent/bump-version.mjs`: feat → minor, other types → patch, breaking → major, minor while 0.x; `chore(release)` → none); releases only tag and deploy | the version always names the state of the code; the step follows from the commit type, no guessing at release time | bump only at release (maintainer wish: per commit); a git hook (not versioned in `.git/hooks`, would need a dependency or setup step) |
| D26 | Session logs live in `tmp/agents/sessions/` (gitignored, local to the agent machine); only `docs/STATUS.md` stays in the repo as the hand-off. |
| D27 | Packs loaded before the service worker controls the page (first visit) are sent to it as a `CACHE_PACKS` message; the worker accepts only `packs/index.json` and hashed pack paths and stores a pack file only when its SHA-256 matches the 8-hex prefix in its name | the first visit works offline afterwards without a second download path; a corrupt file never sticks in the cache | precaching all UI and design packs at install (grows with every locale); no hash check in the worker |
| D28 | Automatic update checks (app `sw.js`, `packs/index.json`) run only at app start; later only via Settings → About "Check for updates" | maintainer wish: no network activity or update prompts while learning | checks on `visibilitychange` and every 30 min (as in ¡Vamos!) |
| D29 | PNG icons are made by hand with `npm run icons` (headless Chrome, 4× render + downsample, 128-colour palette, own PNG encoder in `scripts/lib/png.mjs`) and committed; no 512 `any` PNG (SVG covers `any`) | Chrome's raw PNGs are 116 KB for 512 px (gradient dithering); this way 16 KB for all, within §15; build and CI stay browser-free; a test ties the PNGs to the logo's hash | PNG optimizer as dev dependency (native binaries); rendering in CI (needs Chrome, not byte-stable across versions); 512 `any` PNG (budget) |
| D30 | Manifest screenshots (narrow 780×1688, wide 1280×800, learn screen, light, English) come from `npm run shot -- --manifest` (CDP, 256-colour palette), are committed and **not precached** | richer install dialog on Android and desktop Chrome; 55 KB that only the online install dialog needs; same browser-free build as D29 | precache them (every install pays); per-locale or dark screenshots (manifest is static, budget) |
| D31 | Storage lives in `core/storage/`: `openIdbStorage(factory)` gets the IDBFactory passed in (no global in core), `createMemoryStorage()` has the same interface (get, put, delete, getAll, clear) and is the fallback when IndexedDB cannot be opened; settings are normalized on every read (`core/settings.js`), the UI saves them without waiting | core stays testable in Node without a fake-IndexedDB dependency; the app keeps working in private modes that block IndexedDB | `fake-indexeddb` dev dependency; localStorage for settings (sync, but a second storage place) |
| D32 | `.gitattributes`: `* text=auto eol=lf` | a global `core.autocrlf=true` (Windows/WSL) checked files out with CRLF, and Biome failed on all of them; LF also keeps shipped bytes (sw.js hashes) the same on every machine | relying on each contributor's git config |
| D33 | Install (§13): `core/install.js` picks the method from the user agent (pure, tested); unknown browsers get **no** button; header button only where it really installs, Firefox on Windows 143+ installs via the address-bar web apps button (steps sheet), the More row gives Firefox on macOS/Linux its offline hint; "Already installed" is kept as setting `installed`; install listeners register synchronously before boot | wrong steps are worse than none; the event can fire before IndexedDB is open; controls toggle via `data-install`, so a late event needs no re-render | button always visible; feature detection only (Safari and Firefox expose nothing to detect) |
| D34 | Compiled packs (§5.6): language/addon JSON embeds its categories as objects in the listed order; a compiled design replaces `mascot.file`/`font.file` with `url` (relative to `packs/`, hashed asset); registry `coverage` of language/addon = % of cards with a `tr` per learner language (addons use the base's `translations`), rounded down | one download per pack until the per-language bundles come; the asset hash is inside the pack bytes, so a new mascot gives the pack a new url and the app needs no name lookup | one file per category; keeping `file` and mapping names in the app |
| D35 | Content of ¡Vamos!/Cheerio! (Q4: yes, authors `carlplagens`, `cplagens`, CC-BY-SA-4.0, old repos in `sources`) is imported by `build/import-legacy.mjs` into `languages/es`, `languages/en` and `languages/de`. **Both directions from the same pairs:** each German ↔ target pair gives a card in the target pack (tr.de) and one in the German pack (tr.es / tr.en); German cards of one category that share a form are merged. Comma and slash lists become answer lists (D17); existing ids are kept on re-import | a Spanish speaker learning German needs a de course, and the pairs already hold it; one script keeps both sides in step when the old apps get new words | tr.en in the es pack via the German pivot (meanings drift); a "reverse" flag in the app (term and tr swapped) – the de course would lack German examples, answer rules and speech locale |
| D36 | The D25 step runs by itself: `core.hooksPath` = `.githooks/` (set by npm `prepare`), whose `post-commit` (Node, `agent/version-hook.mjs`) bumps and amends `package.json` + lock into the commit; skipped during rebase/merge/cherry-pick/revert, for merge commits, `chore(release)`, commits that already change the version, uncommitted edits of those files, or `FLLA_NO_BUMP=1` | nobody has to remember it, also commits from the editor; Node runs on macOS, Linux and Windows | `prepare-commit-msg`/`commit-msg` (index changes there no longer reach the commit, tested); a CI job that pushes version commits (writes to the repo, races with PRs) |
| D37 | The GitHub release is created by `pages.yml` itself: job `release` (tags only, after `deploy`, `contents: write` + `actions: read`) takes the notes from the CHANGELOG section (`build/release-notes.mjs`, fails if tag ≠ `package.json` version or the section is missing) and attaches `sbom.cdx.json` extracted from the run's Pages artifact; a re-run replaces the SBOM | the release carries the byte-identical deployed SBOM without a second build; no npm install and no extra action in the job with the write token | `gh release create` by hand (forgettable); rebuilding in the release job (dev dependencies run with a write token); `upload-artifact`/`download-artifact` (two more pinned actions) |
| D38 | `security.yml` runs Trivy from the release tarball, pinned by version + SHA-256 in the workflow (not `aquasecurity/trivy-action`): vulnerability scan of `package-lock.json` with `--include-dev-deps` (HIGH/CRITICAL, fixable) and secret scan of the checkout; results only in the job log, version check and telemetry off. Replaces the planned `npm audit` + OSV-Scanner | one tool for dependencies and secrets; the action's tags were rewritten in a supply-chain attack, a checksum cannot be | trivy-action by SHA (still runs its composite steps and setup-trivy); SARIF upload to code scanning (needs `security-events: write`); an issue per finding (`issues: write`) |
| D39 | `validate-packs --base <ref>` compares packs with a git ref (`lib/pack-diff.mjs`); CI runs it on PRs against the fetched tip of the base branch (the checkout is the merge commit). Errors: a card id of the base (card or `retired`) that is neither card nor `retired` now, a retired id used again, a changed pack with the same `version`, a lower `version`. "Changed" = parsed YAML (without `version`) + other files byte for byte, so formatting and comments need no bump. A removed pack and UI locales under 100 % of `en` only warn | progress lives under card ids (§7), and the registry `version` drives updates; parsed content keeps `npm run format` from forcing bumps | raw file hashes (every reformat needs a bump); merge-base instead of base tip (misses changes merged into main meanwhile); `fetch-depth: 0` (whole history for one tree) |
| D40 | "Delete everything" clears all IndexedDB stores (not `deleteDatabase`, which blocks while another tab holds the db) and the cache `flla-packs`, then reloads; the shell cache stays. `navigator.storage.persist()` is asked once (answer in `meta.db.persistAskedAt`), not with memory storage | the shell holds only app code, and deleting it breaks offline use until the next app update; Firefox shows a prompt on every `persist()` | deleting every `flla-*` cache; `deleteDatabase` |
| D41 | Design assets at runtime: `core/design.js` `designAssets()` accepts only `designs/<id>/<name>-<sha8>.svg|woff2` urls that the registry lists; the font loads after the first render (`loadAsset` → SHA-256 → `FontFace("flla-design", buffer)`), `--font` puts it before `--font-system` only once loaded; the mascot is an `<img>` (logo as fallback), the service worker caches assets like pack files (8-hex prefix in the name) | a font never blocks the start, no pack string becomes a fetch target or CSS, assets work offline | font as URL source in `FontFace`/CSS; fetching the mascot and showing it as `blob:` (CSP `img-src` without `blob:`) |
| D42 | A course is a language pack × one learner language (`core/courses.js`): the list comes from the registry `coverage` (> 0 %, never the pack's own language), courses in the UI language first; the choice is `settings.course = { id, from }`. `#/learn` shows the course overview (topics and cards per level, only cards translated into `from`) or, without a usable course, the list; `#/courses` changes it. The pack downloads (hash-checked) when the overview opens | courses work offline once opened; packs with partial coverage (de from es, 33 %) are still offered, with the coverage shown | course = pack only, learner language = UI language (hides de-from-es for a German UI); learner language as its own setting |
| D43 | Learning state: Leitner days are local calendar days (`YYYY-MM-DD`, `core/leitner.js`); flashcards rate "good" (one box up, at most box 2, never down) or "again" (one box down, the card comes back at the end of the session); the level asked on the first visit lives in `courses[<packId>].level` and hides lower levels (chosen level first, then higher); a session is 10 cards: due (last wrong, low box, oldest) → new → due soon (never box 5); `requestPersistence()` runs after the first finished session | a card learned at night is due the next morning, not at night; self-rating must not push cards past what the test proves (§8) | 24-hour intervals; "again" back to box 0; level as a filter of one level only |
| D44 | Typed test (`#/test`, `core/answer-check.js`): the rules are the `answerCheck` of the language typed in – the language pack for production (box 2+), the UI pack of the learner language for recognition (box 0–1), defaults if none. Case, extra spaces and the pack punctuation never count; accents with `lenientDiacritics` = right with a hint (except `keepDiacritics`); a missing or different article = almost; typos (OSA distance, a swap = 1) = almost, one per 4 letters of the answer at most; `(…)` optional; best of all alternatives wins. `rateTest`: right +1 up to box 5, wrong −1, almost stays; saved at once, "I was right" re-rates from the state before the question; a wrong card does not come back in the same round | the check must follow the language typed, not the course; short words with one typo are often other words (si/no); re-asking in the round would move a card down twice | rules only from the language pack; a fixed one-typo allowance; Levenshtein without swaps |
| D45 | The design follows the course: a language pack names its design (`pack.design`), the compiler copies it into the pack's registry entry, and the app loads that design for `settings.course` (`core/courses.js` `courseDesign`), `default` without a course or when the design is missing. Changing the course rebuilds the page only when the design changes; the course view waits for it before it opens the course | the design is known from the registry before the language pack downloads; no setting of its own until a design picker exists | design id read from the compiled language pack; a separate `settings.design` |
| D46 | Design picker in Settings: `settings.design` = a design pack id or `null` ("Match the course"); `core/courses.js` `activeDesign` takes the learner's choice while the registry still lists it, else D45. A design font declares its CSS `weight` (a variable font its range, e.g. `200 1000`); `core/design.js` `fontWeight` checks it before it becomes the FontFace descriptor. First font: Nunito (OFL-1.1, latin subset, 39 KB) in `designs/es`, license text next to it (`OFL.txt`) | a learner may like another look than the course's; without the range a variable font gets fake bold; the weight is still a pack string, so it is checked like tokens | design only per course (D45); weight fixed to `normal`; a font pack of its own |
| D47 | Pack manager `#/packs` + pack updates: the installed packs are what Cache Storage `flla-packs` holds (no IndexedDB metadata yet); `core/pack-store.js` compares it with the registry per pack key (kind folder + id): `current`, `update`, `needsApp`, `gone`. Old versions go only once the new one is stored; a pack that needs a newer app keeps its old files and starts the app update check. With `settings.autoUpdatePacks` (default on) the app updates and cleans in the background after the first render. The page downloads (SHA-256 checked) and deletes in the cache itself. The build stamps the app version into `app.config.json` (precached), so the app compares `minApp` with its own version, not the registry's | the cache already holds exactly what works offline, a second list could drift from it; an old app reading `registry.app.version` would take itself for new and the minApp rule would never hold | `packs` store in IndexedDB as the source; app version from `registry.app` |
| D48 | Pack update notes + badge: a pack names what its version brings in the optional header field `changes` (localizedText, replaced with each version); the compiler copies it into the registry. After the background update a toast (`#pack-toast`, closable, in a `#toasts` stack with the app update toast) lists name, version and `changes` of updated packs that have one; "updated" also counts a pack whose new version is stored next to an older one (the course pack the view loaded at start). With `autoUpdatePacks` off, a badge on "More" and its packs row shows "N updates" (`core/pack-store.js` `updateCount`), without the packs in use (`packsInUse`): the app loads those fresh at start anyway | the learner learns why content changed without opening the pack manager; silent updates (no text) stay silent; counting in-use packs raced with the course load (badge 3 instead of 2) | a changelog list per pack (registry grows with every version); a toast for every update, also without text; a badge also with auto-update on |
| D49 | Backup file (`core/backup.js`): JSON `{ format: "flla-backup", version: 1, appVersion, exportedAt, stores }` with the stores `settings`, `courses`, `progress`, `days`, `rewards` as `[{ key, value }]`; `packs` and `meta` stay out. Import checks the whole file first (≤ 5 MiB, ≤ 100 000 entries, key pattern per store, values normalized like on read), then **replaces** these stores and reloads; `settings.installed` stays the device's. `meta.db.lastBackup` / `backupRemindedAt` drive a start toast every 30 days from 20 learned words (box > 0) | one predictable result instead of a merge that cannot know which progress is newer; pack files reload from the registry, device state does not belong on another device | merge per card; including `packs`/`meta`; an encrypted file (the learner keeps it, no secret in the app) |
| D50 | Data migrations (`core/storage/migrate.js`): `meta.db.dbVersion` says the shape of the stored data (separate from the IndexedDB schema version `DB_VERSION`). `MIGRATIONS` is append-only, step n turns version n-1 into n, step 1 is the baseline; steps run through the storage interface and must be idempotent, and `dbVersion` is written after each step. Missing/broken value = 0. Data from a newer app (`newer`) stays untouched. If a step fails, the app closes IndexedDB and runs the session in memory | same code on IndexedDB, memory fallback and in `node:test`; a closed tab resumes at the unfinished step; half-migrated data is never written over by code that expects the new shape | migrations inside `onupgradeneeded` (no async reads through the interface, not testable without a DOM); one transaction over all stores (the interface has none) |
| D51 | The build ships JS and CSS without whole-line comments (`stripComments` in `scripts/lib/build.mjs`): a JS line that is only a `//` comment, outside a multi-line template literal, becomes an empty line; CSS `/* */` comments are blanked; trailing JS comments stay. Line numbers match `src/`. A file the line scanner cannot judge (unbalanced backticks, a quote in a regex) fails the build. Budgets (§15) measure this output | comments were ~18 of 61 KB gzip in the shell; the sources keep their *why* at full length; stack traces still point at the right source line; no dev dependency | lazy views via `import()` (the budget counts every precached shell file, so nothing saved); a minifier (new dev dependency, unreadable shipped code, line numbers lost); shorter comments in the source |
| D52 | The word lists of the old apps (`wortlisten-daten.js` + `beispielsaetze.js`, one list per part of speech) become one category per part of speech (`nouns`, `verbs`, … with `pos`, articles without) in es/en/de. Only words without a card are taken; in source order (roughly common → rare) the first half of each list is A1, the rest A2. The grammar column (stem change, irregular forms) is not imported. Card ids: the first form of a card wins the id lookup (`indexIds`), so cards that share a form keep their ids | maintainer decision 2026-12-16 („alle A1/A2“); the lists are curated basics; no level data in the source | one category per part of speech and level from a frequency list (no offline source); all A1 (lists of up to 391 words in one level) |
| D53 | A language pack whose compiled file is over 150 KB gzip is split by learner language: base without `tr`/`example.tr` + `languages/<id>/tr-<lang>-<sha8>.json` per learner language, listed in the registry under `translationFiles`. The app loads base + the course's language and merges them (`withTranslations`); install, update and "everything offline" store all files of the pack. Under the budget nothing changes. Addons are not split | measured on de (146.5 KB): base 81 KB, +es 22 KB, +en 44 KB, so a course downloads 103–125 KB instead of 147; translations are what grows with every new learner language; the source format stays | split by level (A1+A2 hold ~80 % of the cards, so the first file barely shrinks); splitting always (two requests for every course, even small packs); only the course's language on install (an offline learner switching the learner language would have nothing) |
| D54 | Language pack budgets raised: one file 150 → 250 KB gzip (also the D53 split threshold), all files 300 → 500 KB, first visit 250 → 350 KB | de stood at 146.5/150 KB, so every further word list would have split the pack; the extra ~100 KB on a first visit is acceptable for a course that then works offline, and the split stays for larger packs | keep 150 KB and let D53 split now (two requests per course already for de); 200 KB (little headroom for the next word lists) |
| D55 | Every JS and CSS file under `src/` starts with `SPDX-License-Identifier: Apache-2.0` + `Copyright 2026 The Free Language Learning App contributors`; only in the sources, the build strips it with the other whole-line comments (D51). A test in `npm test` enforces it, `scripts/agent/license-header.mjs --fix` adds it | clear license and origin per file, also when a file is copied alone; "contributors" names no person and covers outside contributions; the shipped files stay small and LICENSE ships with the repo | a header in the shipped files too (~80 bytes × 38 files for a notice the repo already gives); a personal name (privacy, outside contributions) |
| D56 | Progress of ¡Vamos!/Cheerio! comes over as a file: both old apps export `{ format: "vamos-fortschritt" \| "cheerio-fortschritt", version: 1, niveau, woerter }` (button in the old app); Settings → Import recognizes it next to `flla-backup` (`core/legacy-import.js`). Words are found by category + answer form, split by the same `splitAnswers` the build uses (moved to core); progress is **merged** (a card further along here keeps its state), boxes 0–5 map 1:1, due = last practice + interval; the course gets the old level if it has none | the build already put every old word on a card, so the same splitting finds it again (452/452 es, 1052/1052 en checked); merging cannot lose progress made here | card ids in the export (the old apps have none); replacing like D49 (would drop progress of this app) |
| D57 | Maintainer answers 2026-12-16: Q1 `short_name` "Language App"; Q3 packs default to `CC-BY-SA-4.0`, `license` allowlist `CC-BY-SA-4.0`, `CC-BY-4.0`, `CC0-1.0`; Q5 no analytics at all (not even opt-in); Q6 maintainer handle `cplagens` (CODEOWNERS, security reports) | as proposed; analytics would break "nothing leaves the device" | GoatCounter opt-in (Q5) |
| D58 | Tests show a design's lines: a plain right answer gets a random cheer, a wrong one a comfort line before the answer (`core/design.js` `designPhrases`). Top-level `cheers`/`comfort` are in the design's target language and win; a design without a target language (default) gives them per UI language in `texts.<locale>`; with neither, `feedback.cheer`/`feedback.comfort` of the UI pack. "Almost" and the accents hint keep their plain text | a German learner of the default design gets German jokes, the es design keeps its "¡Olé!"; the hint is the point of "almost" | top-level lists per locale (breaks the es pack's shape); cheers in the UI pack only (no design humor) |
| D59 | `codeql.yml` (JavaScript + workflow files, PRs/main/weekly, `security-extended`) and `scorecard.yml` (main/weekly/branch-protection changes) upload SARIF to the Security tab only; Scorecard runs with `publish_results: false` | no third-party service, like `security.yml` (D38); write rights only in the job | publishing to the Scorecard API for a README badge (needs `id-token: write`; later, if wanted) |
| D60 | The streak and held freezes are computed on every read from the `days` store (`core/gamification.js` `streakInfo`, days with ≥ 1 exercise); every rating adds one exercise to the local day | nothing to keep in sync, a backup import or an edited day needs no repair; a few hundred days are cheap to walk | storing `streak`/`freezeUsed` per day (drifts, needs repair after import) |
| D61 | Topic choice per course is stored as `courses.categories` (ids, absent = all topics) and resolved against the pack on every read (`core/courses.js` `activeCategories`): unknown ids are dropped, none left or all picked → all topics; the last ticked topic cannot be unticked | a pack update that renames or removes a topic never leaves an empty session; "all" stays all when new topics arrive | storing excluded ids (new topics would join silently, but a choice of one topic would grow); an empty choice allowed (empty sessions) |
| D62 | XP and daily goal live in the `days` record (`xp`, `goalReached`; no migration, the fields were there): test right +10, almost +5, wrong +2; a flash card "knew it" counts as right, "didn't know" as reviewed (+2); the daily goal is 50 XP (`DAILY_GOAL`, a setting later), reaching it adds +20 once and `goalReached` never goes back; "I was right" only adds the XP difference. Writes to `days` run one after the other per storage (`updateDay` queue). The goal line shows on the learn card and at the end of a session, only after the first XP of the day | quick ratings lose no XP; self-rated cards still earn real XP (no leaderboard, nothing to cheat against); no nagging before the learner starts | XP only from the typed test; goal as a number of cards; a toast when the goal is reached |
| D63 | Badges are computed on every read like the streak (`core/badges.js`: `BADGES` rows id/stat/min, `badgeStats` from all progress + `bestStreak` over the `days` store); first card, 10/100/1000 words in the last box, best streak 7/30/100/365, polyglot (cards rated in 2+ courses). Shown as a closed disclosure on the learn card from the first badge on. Night owl, early bird, perfect test, level complete and "welcome back" wait for event data | nothing stored, a backup import restores them, they cannot drift; a broken streak keeps its badge (best streak, not current) | a `badges` store with unlock dates (needs repair after import); badges from the current streak (lost on a break) |
| D64 | Weekly recap = the last 7 local days up to today, rolling (`weekRecap` in `core/gamification.js`): XP, exercises, new words, days learned, days with the goal reached, one bar per day. "New words" = first rating of a card, counted as `newCards` in the `days` record (`recordExercise(…, isNew)`). Shown as a closed disclosure on the learn card when something was learned in those 7 days | no locale has to decide when a week starts; the `days` record already holds per-day data (D62) and travels in the backup | a calendar week (Monday vs. Sunday start, empty on Monday morning); counting new words from progress (no first-seen date stored) |
| D65 | Calm mode = setting `calmMode` (boolean, default off, `core/settings.js`). It only gates the display: the learn card drops streak, daily goal, badges and weekly recap; the end of a session drops the goal line and confetti. XP, `days` and badges keep being recorded | switching it off later shows the true streak and badges; one switch is easy to explain | a separate switch per reward (more settings than learners want); pausing the recording (streak would break silently) |
| D66 | Donation hint = a quiet line on the learn card (`ui/donate.js`) when the current streak is ≥ `DONATE_STREAK` (30) and the setting `donateHintClosed` (local day or null) is ≥ `DONATE_PAUSE` (90) days back (`core/gamification.js` `showDonateHint`). "Not now" or a link click stores today. Hidden in calm mode and without `donate` links | one milestone that everyone understands; the pause lives in settings, so it travels with backups | a hint at the end of a session (too close to the exercise); counting shown hints (shows again without the learner deciding) |
| D67 | Event badges (nightOwl, earlyBird, perfectTest) = counters `night`, `early`, `perfectTests` in the `days` record, summed by `badgeStats(…, days)`. Night = local hour 22–4, early = 5–6 (`timeOfDay`, hour passed by `recordExercise`); a perfect test = ≥ `PERFECT_TEST_MIN` (5) cards, all right after corrections (`isPerfectTest`, `recordPerfectTest` at the end of the round, also in calm mode) | fits D60: computed on read, travels with backups, no timestamps stored | a separate `rewards` record per event (can drift from the days); storing exercise times (more personal data than a counter) |
| D68 | Ranks per course = "words met" (cards of the course rated at least once, `seen > 0`), thresholds `RANKS` 1/25/100/250/500/1000 → rank 1–6 (`core/ranks.js`, `rankInfo`). Names: design `texts.<locale>.ranks` (list, lowest first), else UI keys `rank.r1`…`rank.r6`, one by one (`rankName`). Line on the learn card, hidden in calm mode | never goes down, so forgetting costs no rank; computed on read like D60/D63 | Leitner boxes or mastered cards (rank could fall); XP per course (XP is stored per day, not per course) |
| D69 | Sticker album: one slot per topic × level of a course (translated, not retired cards); earned when every card has `right > 0` (`core/stickers.js`, `stickerAlbum`). Symbols: design `stickers` (≤ 24, dealt out by slot position), else the topic emoji, else ⭐. Disclosure on the learn card with "?" and cards to go for open slots, hidden in calm mode | never goes down; computed on read like D60/D63/D68; covers all topics, not only the ticked ones | all cards mastered (box 5: months away, could fall); stored unlock dates (would drift from progress) |
| D70 | Celebrations at the session end: snapshot rank, earned stickers and today's `goalReached` when the session starts, compare at the end (`core/celebrations.js`); new steps show in one `role=status` box with the mascot, rank → stickers → goal | nothing stored, so no celebration twice and none replayed by an import; drops into calm mode like D65 | stored "celebrated" flags (drift, backup noise); a modal dialog (interrupts, needs focus handling) |
| D71 | Sounds opt-in: `settings.sounds` (default off), notes per kind (right/almost/wrong/done) in `core/sounds.js`, played by one shared `AudioContext` in `ui/sound.js`; calm mode mutes; the last flashcard rating plays only the end tone | sound in a shared space surprises; generated tones cost ~1 KB and no files; a wrong answer gets a soft falling pair, not a buzzer | audio files (size, precache); on by default |
| D72 | Budgets raised: app shell 60 → 150 KB gzip, first visit 350 → 500 KB, language pack all files 500 KB → 1 MB | the shell stood at 59.9/60 KB after the gamification features, so every UI fix had to save bytes elsewhere; the file budgets still add up below the first-visit budget (150 + 15 + 250 + 20 = 435 ≤ 500); a course loads only its learner language's files (D53) | squeeze the shell further (each fix costs a hunt for bytes); raise the shell only a little (blocks again after the next feature) |
| D73 | Speech output on flash cards: "Listen" (term, first form of a list) and "Example" buttons below the card, shown only when `speechSynthesis` has a voice for the pack `locale` (exact locale, then same language); only device voices (`localService !== false`) unless `onlineVoices`; `speechRate` 0.5–1.5 in Settings; no auto-play | a tap is the user gesture browsers want, and nothing reaches an online service without consent; a hidden button beats one that does nothing | browser default voice for `utterance.lang` (may be an online voice); reading on reveal automatically (surprising, noisy in public) |
| D74 | E2E smoke + accessibility scan in CI over CDP, not Playwright: `scripts/agent/e2e-smoke.mjs` (shared `lib/cdp.mjs`) visits the main screens of `_site` with the real CSP and Trusted Types, evaluates `axe-core` (dev dependency, MPL-2.0, exact version) via `Runtime.evaluate` and fails on serious/critical WCAG 2.x A/AA findings in light and dark (reduced motion, so colour transitions are not measured mid-fade); CI job `e2e` with the runner's Chrome and `--no-sandbox`, not a required check | reuses the tested CDP helpers of seven local E2E scripts; one small package (no deps) instead of Playwright + browser downloads; Chromium covers the smoke run | `@playwright/test` + `@axe-core/playwright` (heavy, browser downloads, a second E2E stack; comes back with Firefox/WebKit); axe as a `<script>` (blocked by the CSP, would need a test build) |
| D75 | Grammar tables as `packs/languages/<id>/grammar/<table>.yaml` (`grammar.schema.yaml`, listed in `pack.grammar`, embedded in the pack JSON, kept in the base file when split). Verb-forms exercise in the Practice tab (`core/grammar.js`, `ui/views/practice.js`): tables up to the course level, 10 random verb × person questions, `answer-check.js` with the target rules; counts XP/daily goal, no Leitner progress | ROADMAP phase 2; tables have no stable ids, so no box progress; the empty Practice tab is the natural home | per-form progress under synthetic ids (ids would have to stay stable forever); a separate route `#/verbs` |
| D76 | Multiple choice in the Practice tab: `core/exercises/multiple-choice.js` (`choiceRound`) + `ui/views/practice/multiple-choice.js`; the cards `selectSession` would pick (due first) of the level and chosen topics, term → meaning in the learner language, 4 options, distractors = first meanings of other level cards, same category first, never a synonym of the asked card; counts XP/daily goal, moves no Leitner box | choosing among 4 is easier than typing, so boxes stay earned in the typed test (§8, like the flash-card cap); due cards first makes it useful review; same-category distractors are not given away by topic | box moves on a right pick (inflates boxes); random distractors from the whole pack (too easy); a separate route |
| D77 | Cloze in the Practice tab: `core/exercises/cloze.js` (`makeGap`, `clozeRound`) + `ui/views/practice/cloze.js`; gap = a card term (hint brackets dropped, also without a leading pack article) found as a whole word in `example.text`, case-insensitive, answer = the sentence's own spelling; only such cards of the level and chosen topics, `selectSession` order; help = first meaning + sentence translation; typed, graded by `checkAnswer` with the pack rules; XP/daily goal, no Leitner box (like D76) | exact matches never blank the wrong word and stay typeable; about 60–70 % of cards qualify, enough for rounds | stem/inflection guessing (großen for groß: error-prone per language); a `cloze` field in the packs (pack work for every card); moving boxes (the sentence gives a lot away) |
| D78 | Install check at start (§13): launched in a display mode other than `browser` saves `installed`; `getInstalledRelatedApps()` with the manifest naming itself in `related_applications` hides the button per session | Android showed "Install" in an installed app's browser tab: `appinstalled` fires only when installing through the app; a saved setting alone could never come back after an uninstall | saving the related-apps answer (stale after uninstall); feature detection only |
| D79 | Listening in the Practice tab: `core/exercises/listening.js` (`listenText`, `listeningRound`) + `ui/views/practice/listening.js`; a device voice (`ui/speech.js`, D73) reads the card term's first form without bracket hints, the learner types it, every form counts; "Play again" and "Slower" (`slowerRate`: three slider steps below the learner's speed); word + meaning shown after grading; entry only while `voiceFor` finds a voice, also when announced late; XP/daily goal, no Leitner box (like D76). Verb forms, cloze and listening share `ui/views/practice/typed-round.js` (counter, input + pack keys, `checkAnswer`, verdict, summary) | needs no pack work and no audio files; same feel and XP in every typed round | recorded audio in packs (size, licences); dictating whole example sentences (too long for beginners, later as an option); a copy of the round per exercise (three copies of the same 100 lines would drift apart) |
| D80 | "Recommend the app" (Reach R3): `ui/share.js` `shareButton` = `navigator.share` (closing the sheet is silent), else text + link to the clipboard, else the link shown; link from `core/app-config.js` `shareUrl`: `homepage` in `app.config.json` (https only), else the current page without route and query; in About (own section) and at the end of the weekly recap only | the one advertising channel a tracker-free app has; quiet places, nothing counted | a prompt after rounds (nagging); share links with a referral id (tracking); sharing the raw `location.href` (route/query of this learner, localhost on previews) |
| D81 | Link-preview image `screenshots/social.png` (1200×630, og:image): logo, app name, short tagline and URL on the default tokens, rendered by `npm run shot -- --social` (CDP, 256 colours), committed, not precached, counted in the screenshots budget | its own aspect for previews (1.91:1) instead of a cropped 1280×800 screenshot; brand-only, so it does not age with the UI; maintainer's choice 2026-12-19 | screenshot of the learn screen (old og:image); logo + screenshot combined |
| D82 | Install state: an install the browser confirms in the session (`appinstalled`, accepted prompt, `getInstalledRelatedApps`) is sticky and beats `beforeinstallprompt` (`detected` in `installMethod`). Chrome Android fires the event again after an install; only a saved flag from an earlier visit still yields to it (uninstall, D78). |
| D83 | Flashcards are driven by four swipes plus matching edge buttons and keys (right/→ knew it, left/← again, up/↑ listen to term + example, down/↓ undo), also on an unturned card; no rating buttons under the card. Undo restores the card's progress and the day record (`removeExercise`); a reached daily-goal bonus stays. A rated card flies off, the next comes after 500 ms. |
| D84 | Situational lines (`core/humor.js`): every 5th right answer in a row in a round gets a `streak` line ({count} = run), a right answer after a miss a `comeback` line, both falling back to cheers; "almost" breaks the run without counting as a miss. The course page greets late at night / early in the morning / after ≥ 7 days away (`night`, `early`, `back` in `texts.<locale>`, else `greet.*` of the UI pack); first visit and calm mode get none. Lines live in the design pack like D58 | the same "Well done!" every time is not funny; context makes a joke land, and rarity keeps it one | a line per answer (wears out); jokes hard-coded in the UI pack only (no design voice) |
| D85 | Reactions in a round (`ui/react.js`): a wrong answer in the typed test, typed rounds and multiple choice shakes the card; a `streak` line (D84) gets the design mascot, hopping. Motion only with `prefers-reduced-motion: no-preference`; calm mode gets neither. Flashcard "again" does not shake | a small, physical echo of the verdict; "again" is a self-rating, not a mistake, and the card already flies off | shaking on every non-right verdict ("almost" is nearly right); a mascot on every cheer (wears out) |
| D86 | Flashcard session layout: on phones the card sits in the middle of the free height below the counter bar (`.flash-session` flex column, `.flash-center` `margin-block: auto`); the design mascot stands above it (`coach()` in `ui/react.js`) and beams after "good", droops after "again" for 1.4 s (pose + ✨/💧 sign, motion only without reduced motion). Decoration only (`aria-hidden`); calm mode keeps the mascot, drops the moods. Without a mascot the logo stands in (D41) | the card in reach of the thumb and in the eye's center; one design asset shows a mood through pose, no extra mascot images needed | mood faces as extra SVGs per design (more pack work, schema change); the card at the top with empty space below |
| D87 | Progress view `#/progress` (`core/progress-stats.js`, `ui/views/progress.js`): today (goal bar, streak, freezes, best streak; hidden in calm mode), review calendar of the current course for 7 days from today with overdue cards counted today, hard words (missed at least as often as known, or missed last; worst first, at most 10, with translation), statistics (cards learned/mastered, right-answer share, cards per box, all-time XP, exercises, days, goal days). Practice-tab rounds do not touch Leitner boxes, so they add no hard words | one page answers "how am I doing, what comes next, what do I keep missing" from data already stored; no new store fields | a heat-map calendar of past days (shows what can't be changed); hard words from practice rounds (would need per-card stats outside Leitner) |
| D88 | Learning path on `#/learn` (`core/learning-path.js`, `pathCard` in `ui/views/course.js`): optional pack field `path` (ids from `categories`, checked by validate) gives the recommended topic order; without it the category order counts. The suggested step is the first started topic (go on), else the first open one (start); "done" = every card at the chosen level and above known once (like stickers). The button sets the topic choice to that one topic (D61), nothing new is stored. New topics are appended to `categories` so sticker slots keep their symbols | the learner gets a clear "start here / go on here" without a new store or a course model; pack authors decide the order, word-class lists stay free | reordering `categories` (moves sticker symbols, D69); a locked linear course (takes away free choice); a recommendation stored per learner |
| D89 | `build/import-legacy.mjs` and `lib/legacy.mjs` removed: the es/en/de packs are edited directly from now on. The old repos (¡Vamos!, Cheerio!) are no source anymore; `sources` in the packs stays (credit). The backup import of old learner files (D56, `core/legacy-import.js`) stays, its theme table is fixed | the maintainer does not need the import; hand-written topics (D88) and the generator would fight over `categories` | keeping the script and teaching it to keep hand-written topics (code nobody runs) |
| D90 | Cheekier mascot voice: design lines may tease (the word, the learner's showing off, the mascot itself), never mock; limits stay CONTRIBUTING "No offensive content". The flashcard mascot (D86) gets two more moods from the same run as D84 (`moodFor` in `core/humor.js`): `party` (🎉, spin) every 5th "good" in a row, `smug` (😎, tilt) on the first "good" after an "again"; undo restores the run | maintainer: reactions were too polite; one run for lines and moods keeps them consistent | new mood images per design (pack work); a mood for every answer kind incl. repeated misses (rubs it in) |
| D91 | A design's course-bound content applies only to the courses in its `for` (no `for` = all): level names, rank names and its own cheers/comfort/streak/comeback lists (target language). Colors, font, mascot, UI-language lines, stickers and confetti stay with any course (D46 unchanged). `designFitsCourse`/`designTextsFor` in `core/design.js`; `ctx.designTexts`/`ctx.phrases` are getters, since a course change with the same design does not re-render | maintainer: Sol chosen, French course showed "Hola" as A1 | drop the design's texts entirely (loses mascot lines); hide the design choice for other courses (D46 promised any design for any course) |
| D92 | Quick round (`#/quick`, `core/exercises/quick-round.js`, `ui/views/quick-round.js`): ~3 min surprise mix of up to 12 items combining due cards + up to 3 fresh words (`selectQuickCards`) across listening (when a voice exists), multiple choice, cloze, typing and 1 verb form (when tables exist), interleaved to avoid repeats. Prominent CTA on `#/learn` and entry on `#/practice`. Consistent with D76: typing items move Leitner boxes (`rateTest`), while choice/cloze/listening/verb count towards XP and daily goal only | removes decision fatigue and adds variety using existing generators with zero pack changes | moving Leitner boxes on multiple choice/cloze (breaks D76); a separate store or pack field |
| D93 | Gentle comeback after a break (`core/comeback.js`, `comebackBox` in `ui/views/course.js`): after ≥ 5 inactive days (`inactiveDays` from `days`, before today's first exercise) with due cards in the active selection, `#/learn` replaces the intimidating due count with a friendly comeback box offering up to 10 most familiar due cards (`selectComeback`); starting spreads the remaining backlog evenly across tomorrow through at most +14 days (`spreadBacklog`, urgent cards first, boxes/stats untouched). Works in calm mode too; suppresses a duplicate `greet.back` line | removes the post-holiday "review mountain" drop-off without new stores, settings, or pack changes | resetting Leitner boxes after a break (punishes memory); hiding the comeback in calm mode (it reduces pressure, not adds it) |
| D94 | Crack hard words (`#/hard`, `core/exercises/hard-words.js`, `ui/views/hard-words.js`): targeted 5-card mini-round for the toughest words (`hardCards` from `core/progress-stats.js`, worst first), entered from `#/progress` (hard-words section CTA) and `#/practice` (entry card when hard words exist). Progressive 3-step scaffolding per word: streak 0 = listen + example/mnemonic + multiple choice (or self-check without distractors), streak 1 = cloze gap (or first-letter masked hint `maskHint` when no gap exists), streak 2 = free production typing. 3 right answers in a row mark a word as "cracked" with mascot `party` celebration (`coach.celebrate()`, skipped in calm mode) and lift its Leitner box once via `rateTest("right")` (D76); "almost" holds the stage, "wrong" resets the word's streak to 0 | turns recurring hard-word frustration into a guided, winnable mini-round with zero pack or store changes | moving Leitner boxes on wrong practice attempts inside the drill (punishes retrying); a separate hard-words store |
| D95 | Personal mnemonic per card (`core/notes.js`, store `notes` in `DB_VERSION = 2`, `ui/views/flashcards.js`): keyed by `<packId>/<cardId>`, value `{ mnemonic }` (trimmed, control chars stripped, ≤ 280 chars; empty deletes the record). Included in JSON backups (`BACKUP_STORES`, `BACKUP_VERSION` stays 1 because older backups default missing `notes` to `[]`). Rendered as a "My mnemonic" input below `.flash-stage` while the card back faces up (outside `<button class="flash-flip">` for valid HTML/a11y, debounced auto-save + flush on blur/flip/rate/undo/cleanup; key shortcuts ignored while typing in fields). Also takes precedence over pack mnemonics in Crack Hard Words (`core/exercises/hard-words.js`) | keeps personal notes independent of Leitner `progress` (undo or pre-review edits never lose notes), preserves swipe geometry and valid button HTML, and rounds out backups | storing `mnemonic` inside `progress` (couples notes with Leitner state and undo); nesting an `<input>` inside `<button class="flash-flip">` (invalid HTML, breaks screen readers) |
| D96 | Optional weekly goal & daily intensity (`core/gamification.js`, `core/settings.js`, `ui/views/course.js`, `ui/views/progress.js`, `ui/views/index.js`, `ui/views/test.js`): `settings.weeklyGoal` (`null` or 3–6 study days) counts active days in the same rolling 7-day window as `weekRecap` (`weeklyGoalInfo`), shown on `#/learn` and as a `<progress>` bar on `#/progress` alongside the daily streak (hidden in calm mode). `settings.intensity` (`light` 5 / `normal` 15 / `ambitious` 30 cards, `sessionSizeFor`) sets the round size for flashcards and `#/test`, controlled via a 3-button quick switch on `#/learn` (stays visible in calm mode) and in `#/settings`; specialized mini-rounds (`#/quick`, `#/hard`, comeback) keep their own fixed sizes | flexible pace without breaking the streak model or locale-dependent week boundaries, zero new stores, automatically included in JSON backups via `normalizeSettings` | calendar-week buckets (locale-dependent Mon/Sun start); changing mini-round sizes (`#/quick`, `#/hard`) |
| D97 | Sentence builder (word tiles) (`core/exercises/sentence-builder.js`, `ui/views/practice/sentence-builder.js`, `#/practice`): cards whose `example.text` tokenizes to 3–12 words (at least 2 distinct) and has a translation in the learner language; leading/trailing punctuation (`\p{P}\p{S}`) is stripped per tile so French standalone `!`/`?` never become stray tiles and edge punctuation does not leak word order, while internal apostrophes/hyphens and original capitalization (German nouns) stay intact; grading compares chosen token strings so identical words are interchangeable, reveals the full punctuated sentence, and counts towards XP/daily goal without moving Leitner boxes (D76) | works immediately on >98% of existing example sentences across all language packs without pack schema changes; one-handed tap UX with steady ghost slots in the bank (no layout shift) and Backspace undo | keeping standalone punctuation tiles; drag-and-drop only (harder one-handed and for keyboard users) |
| D98 | Matching pairs (`core/exercises/matching-pairs.js`, `ui/views/practice/matching-pairs.js`, `#/practice`): two-column board of up to 6 distinct target ↔ learner word pairs (`MATCH_MIN_PAIRS = 3`, `MATCH_PAIRS = 6`), due cards first filled from the active level pool; deduplicates both terms and all synonym meanings so no two pairs on the same board can be ambiguous, and guarantees the right column never aligns identically with the left. Matched tiles stay in place with `✓` and dashed border (no layout shift); counts towards XP/daily goal without moving Leitner boxes (D76). Optional per-course personal best (`matchBestSec` in whole seconds on the `courses` store, automatically backed up, no new store) is recorded only on full 6-pair boards and hidden in calm mode without any live countdown | calm, zero-pressure matching round that works on all existing cards with zero schema or DB-version changes and full keyboard/a11y support (`aria-pressed`, `Escape` deselect, `✓`/`✗` marks) | live ticking stopwatch or countdown timer (adds pressure); a separate store for personal bests; removing matched tiles from the grid (causes layout shift) |
| D99 | Context shift from Leitner box 3 (`CONTEXT_FROM_BOX = 3` in `core/leitner.js`, `testTask` in `core/exercises/context-shift.js`, `ui/views/test.js`): in `#/test`, boxes 0–1 stay single-word recognition, box 2 stays single-word production, and boxes 3–5 switch to the card's `example` sentence whenever `makeGap` finds a clean word gap — alternating between cloze (gapped sentence + sentence translation) and listening (device reads the full example sentence aloud over the gapped sentence, translation revealed after checking or if voice vanishes) when a device voice is available, or cloze alone without voice; cards without a gap (e.g. inflected forms) fall back to single-word production. Verdict, Leitner box movement (`rateTest`), and "I was right" work unchanged | reinforces well-known words in real sentence context with zero pack or store changes, reuses `makeGap` and existing cloze/listening UI styles, and degrades safely without voice or gap | dictating whole example sentences (error-prone on names/punctuation; stays under "Prepared, later"); separate context-mode setting or store |

## 19. Open questions for the maintainer

None at the moment: Q1, Q3, Q5 and Q6 are answered (D57).
