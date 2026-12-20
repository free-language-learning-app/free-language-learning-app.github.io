<p align="center">
  <img src="src/icons/logo.svg" width="144" height="144" alt="Free Language Learning App logo: a flashcard shaped like a speech bubble, with a globe, in front of a second card">
</p>

<h1 align="center">Free Language Learning App</h1>

<p align="center">
  <b>English</b> · <a href="README.de.md">Deutsch</a>
</p>

<p align="center">
  <b>Learn any language. Free forever. Offline. No account, no ads, no tracking.</b><br>
  An open-source language app that lives in your browser, installs on any device<br>
  and celebrates every right answer a little too much. 🎉
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-Apache%202.0-blue.svg" alt="License: Apache 2.0"></a>
  <img src="https://img.shields.io/badge/PWA-installable-5A0FC8?logo=pwa&logoColor=white" alt="Installable PWA">
  <img src="https://img.shields.io/badge/works-offline-0D9488" alt="Works offline">
  <img src="https://img.shields.io/badge/ads%20%26%20tracking-none-0F766E" alt="No ads, no tracking">
  <img src="https://img.shields.io/badge/runtime%20dependencies-0-2563EB" alt="Zero runtime dependencies">
  <img src="https://img.shields.io/badge/status-beta-F59E0B" alt="Status: beta">
  <a href="CONTRIBUTING.md"><img src="https://img.shields.io/badge/PRs-welcome-1D4ED8" alt="Pull requests welcome"></a>
</p>

<p align="center">
  <a href="https://paypal.me/ChristianPlagens"><img src="https://img.shields.io/badge/PayPal-donate-00457C?logo=paypal&logoColor=white" alt="Donate via PayPal"></a>
</p>

> [!NOTE]
> **Beta.** 🌱 You can learn with it today: Spanish, English, German and French courses, offline, on any device.
> It is built in the open, and more arrives with every version. Progress: [ROADMAP](docs/ROADMAP.md).

<p align="center">
  <img src="src/screenshots/learn-wide.png" width="560" alt="The app on a wide screen: a flash card with its answer side, the buttons Again and Good">
  <img src="src/screenshots/learn-narrow.png" width="160" alt="The same flash card on a phone">
</p>

---

## Get the app

**👉 [free-language-learning-app.github.io](https://free-language-learning-app.github.io/)**

Open the link in any modern browser and start learning, no download and no account needed. To keep
it as an app, tap **Install** at the top. Chrome, Edge and other Chromium browsers install it with one
tap; on iPhone, iPad and Mac (Safari) the app shows you the few steps. It works offline after the
first visit.

## Why this app?

Most language apps give you a choice: free, with ads and trackers, or good, behind a paywall.
This one does neither.

- 💸 **Free. All of it.** No premium tier, no hearts to buy, no "unlock with Pro".
- 🔒 **Private.** No server, no account. Your progress never leaves your device.
- ✈️ **Offline.** Learn on the plane, on the underground, in a cave.
- 📲 **Installable with one tap.** Android, iPhone, iPad, Windows, macOS, Linux and ChromeOS.
- 🧩 **Open.** Every language, every design and every UI translation is a pack, and anyone can add
  one with a pull request.

## What works today

### Learn

- 🃏 Flashcards you flip and swipe, with example sentences, speech output and personal mnemonics
- ✍️ Typed tests with spaced repetition (Leitner boxes: again after 1, 2, 4, 7 and 30 days)
- 🎯 Exercises: quick round, sentence builder, matching pairs, crack hard words, verb forms, multiple choice, cloze and listening; pick the topics you want to learn
- 🧭 A suggested learning path through everyday topics: time, shopping, small talk, dating, chores and more; swear words are a separate topic, if you dare
- 📊 A progress view: today's goal, reviews for the next 7 days, your hard words
- 🤝 Friendly answer checking: forgot the accent? Correct, with a hint. Missing article or one typo?
  Almost. Still sure you were right? Tap "I was right".
- 📚 Courses: Spanish, English and German, levels A1 to C2, for English and German speakers; French (A1 to B2, new);
  German for French speakers (A1 to C2)

### Stay motivated

- 🔥 Daily goal, optional weekly goal and intensity levels, streaks (with freezes you earn, not buy), XP and funny ranks
- 🌱 Gentle comeback after a longer break: restart with 10 familiar cards and spread the backlog over the next days
- 🏅 Badges and a sticker album, confetti, a weekly recap, optional sounds
- 🧘 Calm mode for anyone who'd rather skip the fireworks

### Feel at home

- 🌍 Follows your device's language: English and German so far, and the UI is translatable
- 🎨 Courses can have their own look and mascot: Sol, a cheerful sun, for Spanish
- 🌗 Light and dark mode
- 💾 Backup export and import; one tap deletes all your data
- 🔔 Tells you when a new version of the app or of a pack is out
- 📣 Recommend the app with one tap: share sheet on phones, copy the link elsewhere

## Coming for 1.0

- 🇬🇧 A British English course with its own design (a royal guard who really should stand still)
- 🌐 UI in French, Spanish and Italian
- ♿ A full accessibility pass: keyboard, screen reader, text zoom, right-to-left scripts
- 📈 Later: more languages and levels, more exercise types; see the [ROADMAP](docs/ROADMAP.md)

## How it works

```mermaid
flowchart LR
  P["packs/*.yaml<br/>languages · add-ons · designs · UI"] -->|checked against schemas/| B[build]
  S["src/<br/>app shell"] --> B
  B --> G[GitHub Pages]
  G -->|app + pack list| D[Your browser]
  D -->|only the packs you need| C[(Offline cache)]
  D --> L[(Your progress<br/>on your device only)]
```

| Pack | What it contains | Example |
|---|---|---|
| 🗣️ Language | cards by category and level, answer rules, speech settings | Spanish, British English |
| ➕ Add-on | extra categories for a language | Spanish – Football |
| 🎨 Design | colors, mascot, cheers, jokes, confetti | "Sol" for Spanish |
| 💬 UI language | translation of the app itself | German, French |

The app downloads only what you use and checks every pack's checksum. A pack is plain data:
no code, no HTML.

## Add your language 🌍

Know a language? Share it with everyone. Packs are written in YAML, and your editor autocompletes and
checks them against the [schemas](docs/ARCHITECTURE.md#5-packs):

```yaml
# packs/languages/es/categories/restaurant.yaml
id: restaurant
name: { en: Restaurant, de: Restaurant, es: Restaurante }
emoji: "🥘"
cards:
  - id: la-cuenta
    level: A1
    term: la cuenta
    tr: { en: the bill, de: die Rechnung }
    example:
      text: La cuenta, por favor.
      tr: { en: "The bill, please.", de: "Die Rechnung, bitte." }
```

Fork → `npm run new-pack -- language it` → fill it in → `npm run validate` → pull request.
Details: [CONTRIBUTING.md](CONTRIBUTING.md). (The pack tooling arrives in phase 2 of the roadmap.)

## Privacy and security

- **Nothing to leak:** no server, no account, no cookies, no analytics, no third-party scripts or fonts.
- **Your data, your device:** progress is stored in your browser (IndexedDB). Export it as a file,
  import it on another device, delete everything with one tap.
- **Locked down:** strict Content Security Policy, no `innerHTML`, packs checked against schemas,
  sanitized and verified by checksum.
- **Watched:** Dependabot, CodeQL, `npm audit`, OSV-Scanner and OpenSSF Scorecard run automatically;
  findings reach the maintainer.
- **Opt-in only:** features that would send data off the device (online voices, pronunciation
  check) stay off until you switch them on, with an explanation.

Details: [PRIVACY.md](PRIVACY.md). Found a vulnerability? Please report it privately: [SECURITY.md](SECURITY.md).

## Development

Plain HTML, CSS and JavaScript modules. No framework, no runtime dependencies. Node.js ≥ 22 for the
tooling (from phase 1):

```bash
npm install          # dev tools only: YAML parser, schema validator, linter, tests
npm run dev          # local server with live packs
npm run check        # lint, unit tests, pack validation, size budgets
npm run build        # static site in _site/
```

| Document | Content |
|---|---|
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Packs, data, offline, updates, security, decisions |
| [docs/ROADMAP.md](docs/ROADMAP.md) | What's done, what's next |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Packs, code, rules for pull requests |
| [SECURITY.md](SECURITY.md) | Reporting vulnerabilities |
| [scripts/INDEX.md](scripts/INDEX.md) | Every helper script and what it is for |
| [AGENTS.md](AGENTS.md) | Rules for AI coding agents (this project is built with Claude Code) |

## Support

The Free Language Learning App is and stays free. If it helps you, you can say thanks:

- 💙 [PayPal](https://paypal.me/ChristianPlagens)
- ⭐ Star the repository, report bugs, translate the UI, or add a language

Donating unlocks nothing. Everyone gets everything.

## Credits

This app grew out of **¡Vamos!** (Spanish) and **Cheerio!** (British English), two small web apps that
showed learning can be fun, work offline and need no server at all.

## License

Code: [Apache License 2.0](LICENSE). Language content: each pack states its own license in its
`pack.yaml`.
