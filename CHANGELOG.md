# Changelog

All notable changes to the Free Language Learning App. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/); versions follow [SemVer](https://semver.org/)
(every commit raises the version, ARCHITECTURE §17, D25).

## [Unreleased]

### Added

- Context shift from Leitner box 3 in `#/test` (D99): boxes 0–1 stay single-word recognition, box 2 stays single-word production, and boxes 3–5 switch to the card's example sentence (cloze, or alternating cloze/listening when a device voice is available) whenever `makeGap` finds a clean gap, falling back to production otherwise (`ui/en` and `ui/de` 1.48.0).

## [0.113.0] – 2026-12-20

### Added

- Matching pairs exercise (D98): pair up to 6 distinct target ↔ learner word pairs from existing cards via a new `#match` entry card on `#/practice`. Deduplicates terms and synonym meanings to avoid ambiguity, keeps matched tiles settled in place with `✓`/`✗` marks (no layout shift), supports `Escape` to clear selection, and tracks an optional per-course personal best (`matchBestSec` in `courses`, included in JSON backups, hidden in calm mode) without any countdown pressure (`ui/en` and `ui/de` 1.47.0).
- Sentence builder exercise (word tiles, D97): assemble a card's `example` sentence from shuffled word tiles via a new `#sentence` entry card on `#/practice`. Strips leading/trailing punctuation while keeping internal apostrophes/hyphens and original capitalization, uses steady ghost slots in the tile bank to prevent layout shift, supports `Backspace` undo, and shows `✓`/`✗` marks plus the full punctuated sentence on grading (`ui/en` and `ui/de` 1.46.0).
- Optional weekly goal & daily intensity levels (D96): configurable weekly study-day goal (3–6 days/week, rolling 7-day window via `weekRecap`, shown on `#/learn` and as a `<progress>` bar on `#/progress`, hidden in calm mode) and quick daily intensity switch on `#/learn` (light: 5, normal: 15, ambitious: 30 cards; stays visible in calm mode, applies to flashcards and `#/test`). Both settings are normalized in `settings.js` and included in JSON backups (`ui/en` and `ui/de` 1.45.0).
- Personal mnemonic per card (D95): optional "My mnemonic" text field (up to 280 characters) below the flashcard back with debounced auto-save, stored locally in a new IndexedDB `notes` store (`DB_VERSION = 2`), included in JSON backups (backwards-compatible `BACKUP_VERSION = 1`), and prioritized over pack mnemonics in Crack Hard Words (`ui/en` and `ui/de` 1.44.0).
- Crack hard words (`#/hard`, D94): targeted 5-card mini-round for the toughest words, entered from `#/progress` or `#/practice`, with 3-step progressive scaffolding (listen + example/mnemonic + multiple choice → cloze or first-letter hint → free typing). Three right answers in a row mark a word as "cracked" with a mascot party celebration (skipped in calm mode) and lift its Leitner box via `rateTest("right")`; wrong attempts reset only the round streak (`ui/en` and `ui/de` 1.43.0).
- Gentle comeback after a break (D93): after ≥ 5 inactive days, the course page replaces the due/new count with a friendly restart box offering up to 10 familiar due cards and spreading the remaining overdue backlog across tomorrow to +14 days without touching boxes or stats (also works in calm mode; `ui/en` and `ui/de` 1.42.0).
- Quick round (`#/quick`, D92): ~3-minute surprise mix of 10–12 due cards and 2–3 new words across listening, multiple choice, cloze, typing and verb forms, launched from the course page or `#/practice`.
- German from French (`de` pack 1.19.0): French translations (`tr.fr` and `example.tr.fr`) for all 773 remaining A1 cards across 22 categories — completing 100 % of `tr.fr` across A1–C2 (no native-speaker review yet; 236.6 / 250.0 KB gzip).
- German from French (`de` pack 1.16.0): French translations (`tr.fr`) for all 232 remaining B2 cards across 29 thematic categories — completing 100 % of B2 (237/237 cards, overall coverage 50 % → 57 %, no native-speaker review yet).
- German from French (`de` pack 1.15.0): French translations (`tr.fr`) for all 250 remaining B1 cards across 32 thematic categories — completing 100 % of B1 (260/260 cards, overall coverage 41 % → 50 %, no native-speaker review yet).
- French (`fr` pack 0.4.0): added `toilet` (28 cards, A1–B2), `interjections` (25 cards, A1–A2), and `conjunctions` (25 cards, A1–A2) with German and English translations and examples (no native-speaker review yet).
- German from French (`de` pack 1.14.0): French translations (`tr.fr`) and French category name for all 205 A2 cards in `nouns` — completing 100 % of A2 (990/990 cards, overall coverage 35 % → 41 %, no native-speaker review yet).
- German from French (`de` pack 1.13.0): French translations (`tr.fr`) and French category name for 149 A2 cards in `verbs` (coverage 29 % → 35 %, no native-speaker review yet).
- German from French (`de` pack 1.12.0): French translations (`tr.fr`) and French category names for 170 A2 cards in `adjectives` (109) and `adverbs` (61) (coverage 23 % → 29 %, no native-speaker review yet).
- German from French (`de` pack 1.11.0): French translations (`tr.fr`) and French category names for 222 additional A2 cards across the remaining 13 thematic categories and 5 function-word lists (coverage 16 % → 23 %, no native-speaker review yet).
- German from French (`de` pack 1.10.0): French translations (`tr.fr`) for all 235 A2 cards across the 20 learning-path topics (coverage 8 % → 16 %, no native-speaker review yet).

### Fixed

- Language pack translation fixes in `de` (1.10.1), `fr` (0.3.1), `en` (1.7.1), and `es` (1.7.1): corrected mirrored hints (`halb`, `fortnight`, `donkey's years`), register on `stinksauer`, French translations/examples (`tschuess-tschuess`, `numbers`, `gelangweilt`, `le-delai`, `vouloir`), and grammar notes/elision (`fr/present`, `es/preterite`).

## [0.99.0] – 2026-12-20

### Added

- New topic "Swear words" in Spanish, English and German (level B1): a few common ones with mild examples; the translation shows how rude each one is.

## [0.97.0] – 2026-12-20

### Added

- French goes further: 110 new A2, B1 and B2 words and phrases across the learning-path topics, and two new verb tables to practise, passé composé and imparfait.
- New course "German from French": the A1 words of the learning-path topics (and family conflict) now have French translations.

## [0.95.0] – 2026-12-20

### Added

- French has about three times as many words: numbers up to a million, a new topic for the time of day, and word lists for verbs, nouns, adjectives, adverbs, prepositions and pronouns (A1 and A2).
- New topic "Time of day" in every course: morning, noon, evening, night, telling the time and the days of the week.

### Fixed

- A design picked for another course no longer brings its course-bound names along: with Sol (made for Spanish) the French course showed "Hola" as the A1 level, now the plain level and rank names and the app's own cheers appear.

## [0.92.0] – 2026-12-20

### Added

- French course (A1) for German and English speakers: twelve everyday topics along the learning path and the present tense. Not yet reviewed by a native speaker.

## [0.91.0] – 2026-12-20

### Changed

- The mascot has more to say, and says it more cheekily. Above the flashcard it throws a little party for every fifth word in a row and grins smugly when you get a word back after a miss.

## [0.89.0] – 2026-12-20

### Added

- Your learning path on the learn page: it suggests the topic to start with or go on with, shows the next steps, and one tap learns just that topic. Pack authors set the order with the new optional `path` field.
- Four new topics in German, English and Spanish: housework, meeting people and small talk, family conflict, and dating and going out (24 cards each, A1–B2).
- Contributing guide: content rules for packs (nothing offensive; a few common swear words only in a topic of their own).

## [0.86.0] – 2026-12-20

### Added

- Small reactions in tests and practice rounds: the card gives a short shake on a wrong answer, and the mascot hops in for a streak of right answers. Both stay still with reduced motion and are off in calm mode.
- A real progress page: daily goal and streak, the cards coming up for review over the next seven days, the words you miss most (with their translation) and your statistics.
- The flashcard now sits in the middle of the phone screen, with the mascot above it: it beams when you knew a card and droops a little when you did not.
- More tenses for the verb-forms practice: present perfect in English, the imperfect (pretérito imperfecto) in Spanish and the future (Futur I) in German.

## [0.81.0] – 2026-12-20

### Added

- The app reacts to the moment: a line for every fifth right answer in a row, one for winning a word back after a miss, and a greeting on the course page late at night, early in the morning or after a longer break.

### Changed

- Friendlier, funnier texts for "all done", empty practice, backups, downloads and badge hints.

## [0.80.1] – 2026-12-20

### Fixed

- The install button no longer shows when the app can't be installed or is installed already (a style kept it visible); the store screenshots no longer show it either.
- Listening on Android: speech is no longer dropped right after an earlier one is stopped, and a voice that got stuck while the app was in the background starts again.

### Changed

- Flashcards: the gestures help is a small "?" button; the hint under the card just says "Swipe the card".

## [0.79.1] – 2026-12-20

### Changed

- Flashcards: swipe in four directions – right = knew it, left = again, up = listen to the word and its example, down = take the last rating back – also before turning the card. The same four actions sit as buttons at the card's edges (they light up while you drag); the buttons under the card are gone.
- Flashcards: a counter shows how many cards you knew and how many go again; a "Gestures" button shows the swipes as small animations.
- Flashcards: a rated card flies off before the next one comes in. Keys ↑ (listen) and ↓ (undo) are new.

## [0.77.0] – 2026-12-19

### Fixed

- Android (Chrome): the Install button now disappears once the app is installed, and stays away in the browser tab while the app is installed.

## [0.75.0] – 2026-12-19

### Added

- Link previews and search: a description and its own preview image (logo and name) when the app link is shared in messengers or mail, a short text for search engines, `robots.txt` and `sitemap.xml`.
- Listening in the Practice tab: your device reads a word aloud and you type what you heard, with "Play again" and "Slower". Only shown when the device has a voice for the language.
- Verb forms: German simple past (Präteritum) and English past simple tables.
- "Listen" button in the typed test: hear the word you are asked about. For "How do you say this?" it appears after checking, so it does not give the answer away.
- Pack authors: `npm run validate` warns about every `TODO` left over from `npm run new-pack`.

### Changed

- Verb forms: the table's note now sits under "Question 1 of 10", like the other practice rounds.
- "Recommend the app" in About and in the weekly recap: opens your device's share menu, or copies the link.
- For contributors: `npm run new-pack -- <language|addon|design|ui> <id>` creates a pack that passes the checks right away, and CONTRIBUTING.md has a guide for pack authors.

## [0.63.1] – 2026-12-17

### Fixed

- The install button is back on Android after the app was uninstalled: when the browser offers the install, that now beats the saved "installed" mark.

## [0.63.0] – 2026-12-17

### Fixed

- The install button no longer shows when the app is already installed: the app checks at every start (opened as the installed app, or Chrome and Edge report the install).

## [0.61.0] – 2026-12-17

### Added

- Multiple choice in the Practice tab: see a word, pick its meaning from four answers. Due words come first; it counts towards XP and the daily goal.
- Fill the gap in the Practice tab: an example sentence with the word missing; type it, with the meaning and the translation as help. Counts towards XP and the daily goal.

## [0.59.0] – 2026-12-17

Practise verb forms, hear your cards, and collect ranks and stickers – or switch it all off with calm mode.

### Added

- Verb forms in the Practice tab: pick a table (Spanish present, present perfect and simple past; German present and perfect; English present simple) and type the form for each person. Language packs can bring grammar tables (`grammar/*.yaml`).
- "Listen" and "Example" buttons on flash cards read the word and its example aloud with your device's voices. Speaking speed in the settings; online voices only if you switch them on.
- Pack PRs get a check report in the CI job summary (changed packs, versions, sizes, coverage, problems) and a hint when a new language pack overlaps an existing one. Pack data may no longer contain remote URLs outside `sources`.
- Weekly recap on the learn card: new words, XP and days learned over the last 7 days, with a bar for each day.
- Calm mode in the settings: hides streak, XP, badges, weekly recap and confetti; progress keeps counting.
- A gentle donation hint on the learn card after a 30-day streak, at most once every 90 days; hidden in calm mode.
- Event badges: night owl (practice 10 pm–5 am), early bird (5–7 am) and flawless (a test of 5+ cards without a miss).
- Ranks per course on the learn card, by words met (Curious Visitor to Honorary Local; the Spanish design has its own names, from Tapas Tourist up). Hidden in calm mode.
- Sticker album on the learn card: one sticker per topic and level, collected once every card in it was known at least once. The Spanish design brings its own stickers. Hidden in calm mode.
- Celebrations at the end of a session: the mascot cheers a new rank, a new sticker or the daily goal reached. Hidden in calm mode.
- Optional sounds (Settings → Sounds, off by default): short tones for answers and the end of a session, made on the device. Silent in calm mode.

### Fixed

- Link buttons such as "Test yourself" on the course overview are no longer underlined and their text is centred.
- Menu rows under "More" and in the pack manager no longer touch the card border; menu links show a chevron instead of an underline.
- The badges, stickers and weekly recap sections show an open/closed marker again.
- The sticker album is grouped by topic; topics not started yet fold into one line instead of a long wall of empty slots.

## [0.43.0] – 2026-12-17

Collect badges as you learn.

### Added

- Badges on the learn card: first card, 10/100/1000 words in the last box, 7/30/100/365-day streaks and polyglot. They are computed from your progress, so a backup brings them back.

## [0.42.0] – 2026-12-17

Earn XP and reach your daily goal.

### Added

- XP for every rating and a daily goal (+20 bonus when reached), shown on the learn card and at the end of a session. Pick 20, 50, 100 or 150 XP in Settings (default 50).

## [0.40.0] – 2026-12-16

Keep a streak, choose your topics, and flip cards with a tap.

### Added

- Learn on several days in a row and the learn card counts your streak; every 7 days earn a streak freeze that covers one missed day (at most 2 held).
- Finish a round of flashcards or the typing test and the design's confetti rains down (none if you asked your device for reduced motion).
- Pick the topics you want to learn in the course overview; flashcards and the typing test then ask only those cards. Your progress in the other topics stays saved.
- Tap anywhere on a flashcard to turn it over, and tap again to turn it back, as often as you like; the card turns without animation if you asked for reduced motion.

## [0.36.7] – 2026-12-16

A security fix for the offline mode.

### Security

- The offline service worker now only takes commands from the app's own pages.

## [0.36.1] – 2026-12-16

Bring your progress from ¡Vamos! or Cheerio!, and get a cheer when you're right.

### Added

- Coming from ¡Vamos! or Cheerio!? Settings → Backup → Import now takes their progress file and adds your progress to the Spanish or English course.
- The typing test cheers you on when you're right and softens a wrong answer with a friendly line from the design (Spanish lines in the Spanish design, your own language in the default one).
- For contributors: issue forms (bug, idea, new language), a pull request checklist and a Code of Conduct.

## [0.31.0] – 2026-12-16

Manage your courses offline, back up your progress, and learn about 1,900 more words.

### Added

- Courses and packs (More → Courses and packs): see what is downloaded, its version and size; remove packs, update them, or download everything for offline use.
- Installed packs update in the background at start (can be switched off); old versions are removed.
- After a pack update, a message says what the new version brings. With automatic updates off, a badge on "More" shows how many updates wait.
- Privacy page (More → Privacy): what is stored where, what leaves the device, how to delete it; full statement in `PRIVACY.md`.
- Backup (More → Settings → Backup): export your progress and settings as a file and import it on another device. Once you have learned 20 words, the app reminds you about a backup at most every 30 days.
- About: "Support this app" with a plain donation link. Donating unlocks nothing.
- Spanish, English and German courses get ten new topics by part of speech (nouns, verbs, adjectives, numbers …) with about 1,900 more words at A1/A2, each with an example sentence.

### Fixed

- The app now knows its own version, so a pack that needs a newer app is no longer installed into an old one.

## [0.20.0] – 2026-12-16

First learnable version: pick a course, learn with flashcards and take the typed test, also offline.

### Added

- Works offline: a service worker caches the app and its packs after the first visit.
- New versions install in the background; a notice offers to reload. About → "Check for updates".
- Installable as an app (web app manifest, icons for Android, iOS and desktop).
- "Install" button: one tap in Chrome, Edge and co.; step-by-step help for Safari (iPhone, iPad, Mac), Firefox on Android and Firefox on Windows (143+).
- Screenshots in the install dialog on Android and desktop Chrome (a flashcard of a course).
- The Spanish course has its own look: warm colours and Sol, a cheerful sun, with Spanish cheers and level names.
- Flashcards: swipe a revealed card towards "Good" or "Again" on touch screens (a quick flick is enough, even after the finger rested on the card); the card only moves along without reduced motion. Terms with several forms show as "a, b".
- Theme and UI language are remembered on the device (IndexedDB).
- Learn with flashcards: pick your level once, then review due and new cards (Leitner boxes); progress stays on the device.
- Typed test: new cards ask for the meaning, known ones for the word itself; lenient check (case, punctuation, accents, missing article or one typo counts as "almost"), "I was right" overrides it.
- Settings → "Delete all my data": removes progress, settings and downloaded courses from the device (asks first).
- Designs can bring a mascot (shown in empty states; the app logo otherwise) and their own font, both checked and kept offline.
- Settings → "Design": pick a design yourself or let it match the course. The Spanish design now uses Nunito, a rounded open font (OFL).
- First courses, from ¡Vamos! and Cheerio!: Spanish and English for German speakers, and German for Spanish and English speakers (28 topics, levels A1–C2).
- Choose a course: every language pack in every language it is translated into, with the share of translated cards; the course page lists its topics and cards per level.

### Changed

- The app looks for a new version automatically only when it starts, never while you learn.

## [0.1.0] – 2026-12-15

First public build: the app shell. No course to learn yet.

### Added
- App shell: one page with a strict Content Security Policy, hash router, four tabs (Learn · Practice ·
  Progress · More), settings for theme (system/light/dark) and app language, About and Privacy pages.
- UI languages English and German; the app picks one from the browser languages.
- Default design in the logo colors, light and dark, applied from the design pack's tokens.
- Packs are compiled at build time to content-hashed JSON files plus a registry (`packs/index.json`);
  the app checks the SHA-256 of every pack before using it.
- Pack schemas and validation (`npm run validate`): schema, ids, placeholders, WCAG contrast, SVG
  allowlist, sizes.
- Build with SBOM (CycloneDX 1.6) and size budgets; CI on pull requests; deploy to GitHub Pages on
  release tags.

### Known limitations

- No offline mode and no install yet (service worker and manifest follow).
- Settings are not kept after a reload yet.

[Unreleased]: https://github.com/free-language-learning-app/free-language-learning-app.github.io/compare/v0.113.0...HEAD
[0.113.0]: https://github.com/free-language-learning-app/free-language-learning-app.github.io/compare/v0.99.0...v0.113.0
[0.99.0]: https://github.com/free-language-learning-app/free-language-learning-app.github.io/compare/v0.97.0...v0.99.0
[0.97.0]: https://github.com/free-language-learning-app/free-language-learning-app.github.io/compare/v0.95.0...v0.97.0
[0.95.0]: https://github.com/free-language-learning-app/free-language-learning-app.github.io/compare/v0.92.0...v0.95.0
[0.92.0]: https://github.com/free-language-learning-app/free-language-learning-app.github.io/compare/v0.91.0...v0.92.0
[0.91.0]: https://github.com/free-language-learning-app/free-language-learning-app.github.io/compare/v0.89.0...v0.91.0
[0.89.0]: https://github.com/free-language-learning-app/free-language-learning-app.github.io/compare/v0.86.0...v0.89.0
[0.86.0]: https://github.com/free-language-learning-app/free-language-learning-app.github.io/compare/v0.81.0...v0.86.0
[0.81.0]: https://github.com/free-language-learning-app/free-language-learning-app.github.io/compare/v0.80.1...v0.81.0
[0.80.1]: https://github.com/free-language-learning-app/free-language-learning-app.github.io/compare/v0.79.1...v0.80.1
[0.79.1]: https://github.com/free-language-learning-app/free-language-learning-app.github.io/compare/v0.77.0...v0.79.1
[0.77.0]: https://github.com/free-language-learning-app/free-language-learning-app.github.io/compare/v0.75.0...v0.77.0
[0.75.0]: https://github.com/free-language-learning-app/free-language-learning-app.github.io/compare/v0.63.1...v0.75.0
[0.20.0]: https://github.com/free-language-learning-app/free-language-learning-app.github.io/releases/tag/v0.20.0
[0.1.0]: https://github.com/free-language-learning-app/free-language-learning-app.github.io/releases/tag/v0.1.0
