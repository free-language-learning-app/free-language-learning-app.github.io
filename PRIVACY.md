# Privacy

**Short version:** the Free Language Learning App has no account, no server-side storage, no analytics,
no cookies and no ads. What you learn stays in your browser on your device.

This statement covers the app at <https://free-language-learning-app.github.io/>. Forks that host their
own copy are responsible for their own deployment.

## What is stored, and where

Everything is stored **locally in your browser**, only on the device you use:

| What | Where | Why |
|---|---|---|
| Settings (app language, theme, design) | IndexedDB (`flla`) | so the app looks the way you chose |
| Courses, learning progress, learning days, rewards | IndexedDB (`flla`) | so you can continue where you stopped |
| Downloaded language packs | Cache Storage (`flla-packs`) | so your courses work offline |
| The app's own files | Cache Storage (`flla-shell-…`) | so the app starts offline |

The app may ask the browser to keep this data persistent (`navigator.storage.persist()`), so the
browser does not clear it when space runs low. Nothing of this is sent anywhere.

**Backup file.** Only if you choose **Settings → Backup → Export my data**, the app creates a JSON file
with your settings, courses, learning progress, learning days and rewards, and your browser saves it
where you choose. The file never leaves your device unless you move it yourself; anyone who gets it can
read your progress. Importing a file replaces the data on this device. Once you have learned 20 words,
the app reminds you about a backup at most every 30 days.

## What leaves your device

- **Nothing about you.** No progress, settings, answers or identifiers are sent to anyone.
- **The app's own files.** The app loads its code and language packs from its own website (GitHub
  Pages) when you open it, install a course or check for updates. Like any website, GitHub receives
  the technical data of these requests (IP address, browser, time). See
  [GitHub's privacy statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement).
  The app adds nothing to these requests and sends no referrer (`no-referrer`).
- **No third parties.** No CDN, no external fonts, no analytics, no trackers, no ads. A strict Content
  Security Policy blocks connections to any other site.
- **Links you tap.** Links to the source code or to a donation page (PayPal) are plain links. They
  open the other site only when you tap them; from then on that site's privacy policy applies.
- **Opt-in features.** Features that would send text or audio to a provider (online voices,
  pronunciation check) are off by default. If they arrive, they will explain what is sent and to whom
  before you switch them on.

## Deleting your data

- In the app: **More → Settings → Delete all my data.** This deletes your progress, settings and
  downloaded courses from this device.
- In your browser: delete the site data for `free-language-learning-app.github.io`.

Since there is no server-side copy, there is nothing for us to delete or hand out on request.

## Donations

Donations go through PayPal. The app only links to PayPal; it does not load PayPal code and learns
nothing about whether or how much you donate. Donating unlocks nothing.

## Changes and contact

Changes to this statement are tracked in this repository's history. Questions: open an issue. Security
problems: please report them privately as described in [SECURITY.md](SECURITY.md).
