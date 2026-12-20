# Pack rules (read only the section you need)

## All packs
- `schema`, `id`, `kind`, `version`, `minApp`, `name`, `license`, `authors` present; `# yaml-language-server: $schema=…` on line 1.
- Data only: no HTML, Markdown links, JS or CSS. Strings plain text (`**bold**` only in ui packs).
- License from the allowlist; third-party material (Wiktionary, Tatoeba …) listed in `sources` with title, URL, license.
- Content is kind, inclusive and fit for all ages (CONTRIBUTING "No offensive content"): no slurs, no sexual content, no stereotypes as jokes, no politics or religion jokes, no brands as mascots. Common swear words only in their own topic, mild example, translation shows the register; never words that target groups.
- Original art only: no copyrighted characters, logos or traced images.

## language
- `id` BCP 47 (`es`, `en-GB`, `pt-BR`); `locale` a real speech locale; `direction` right.
- Card ids: kebab-case ASCII from the term (`la-cuenta`, transliterate non-Latin), unique, **never changed later**.
- Every card: `level`, `term`, `tr` for every language in `translations` (missing ones lower coverage, the build reports it).
- Examples: short, natural, everyday, level-appropriate; translation meaning-for-meaning, not word-for-word.
- Several correct answers → list (`[voll, satt]`); hints in `( )`; `/` only inside a single answer string.
- Categories: 10–60 cards per level and category; emoji fits; names in all `translations`.
- `answerCheck`: articles of the language; `keepDiacritics` for letters that change meaning (ñ, ç, å …).
- Non-Latin scripts: `reading` (romaji, pinyin, transliteration) on every card.

## addon
- `extends` names an existing language pack; category ids must not exist in the base pack.
- Same card rules as language packs. Keep it focused (one topic: football, IT, medicine …).

## design
- `tokens.light` and `tokens.dark` complete; the validator checks contrast ≥ 4.5:1. Don't game it; pick readable colors.
- Mascot SVG: original, ≤ 8 KB, only the allowed elements (§12), `viewBox` set, no text elements (fonts differ).
  Minify by hand: round coordinates, relative path commands, no metadata or editor attributes.
- Font optional: OFL-1.1/Apache-2.0, subset woff2 ≤ 80 KB, license file next to it.
- `cheers`/`comfort` in the target language, short (≤ 20 chars), positive. `texts` per UI language: rank names + empty state; localized jokes.
- Flags may inspire colors but are not used as language symbols.

## ui
- Keys only from `en.yaml`; never invent keys in other locales. New keys: first `en.yaml`, then `de.yaml`.
- Same placeholders as `en` (`{name}`, `{count}`); plural forms for the language's categories (`Intl.PluralRules`).
- Short UI texts (buttons ≤ 20 chars); address the learner informally where the language allows (du, tu, tú).
- `answerCheck` for answers typed in this language (articles, diacritics).
- Native-speaker quality. Machine-translated? Say so in the PR; a native speaker reviews.
