#!/usr/bin/env node
// e2e-split – checks a language pack split by learner language (D53) in headless Chrome. Today every pack
// is under the split limit (D54), so the script compiles the packs with splitAbove: 0 into a copy of src/
// under tmp/: every language pack becomes a base file + one tr-<lang> file per learner language. Checked:
// the registry lists translationFiles; starting a course loads the base and only the course's learner
// language (no other tr file); the turned flash card shows that language's translation (merged by
// withTranslations); "Download everything for offline" stores every tr file (installed = any course works
// offline); clean console.
//
// Usage:   node scripts/agent/e2e-split.mjs [--port 8775]
// Env:     CHROME=/path/to/browser if none is found automatically.
// Used by: skills frontend, review (after changes to loadCourse, pack-store or the compiler's split)
import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { parseArgs } from "node:util";
import { compileAll } from "../build/compile-packs.mjs";
import { findBrowser } from "../lib/browser.mjs";
import { cdp, jsLiteral, launchChrome, sleep, startDevServer, until } from "../lib/cdp.mjs";
import { fail, helpFrom, repoRoot } from "../lib/cli.mjs";

helpFrom(import.meta.url);
const { values } = parseArgs({ options: { port: { type: "string", default: "8775" } } });
const browser = findBrowser();
if (!browser) fail("no Chrome/Chromium/Edge found – set CHROME=/path/to/browser");
const port = Number(values.port);
const origin = `http://127.0.0.1:${port}`;
const debugPort = port + 100;

const failures = [];
const check = (ok, label) => {
  console.log(`${ok ? "✓" : "✗"} ${label}`);
  if (!ok) failures.push(label);
};

// The site: src/ plus the packs compiled split; the dev server serves a folder with packs/ as it is
const site = join(repoRoot, "tmp/e2e-split-site");
rmSync(site, { recursive: true, force: true });
cpSync(join(repoRoot, "src"), site, { recursive: true });
const { files, registry } = compileAll({ splitAbove: 0 });
for (const [path, data] of files) {
  mkdirSync(dirname(join(site, path)), { recursive: true });
  writeFileSync(join(site, path), data);
}
const json = (url) => JSON.parse(files.get(`packs/${url}`).toString("utf8"));
const languages = registry.packs.filter((p) => p.kind === "language");
check(
  languages.length > 0 && languages.every((p) => p.translationFiles?.length > 0),
  `registry: ${languages.length} language packs, each with translationFiles`,
);
const trUrls = new Set(languages.flatMap((p) => p.translationFiles.map((f) => f.url)));

const chrome = launchChrome(browser, { debugPort });
let server;
try {
  server = await startDevServer(site, port);
  const page = await cdp(debugPort);
  const { send, evaluate, on } = page;
  await send("Page.addScriptToEvaluateOnNewDocument", {
    source: `Object.defineProperty(navigator, "languages", { get: () => ["en"] });`,
  });
  // Without the service worker in between, every pack request of the page shows up here
  await send("Network.setBypassServiceWorker", { bypass: true });
  const requested = [];
  on("Network.requestWillBeSent", ({ request }) => {
    const path = new URL(request.url).pathname;
    if (path.startsWith("/packs/")) requested.push(path.slice("/packs/".length));
  });
  const settle = () =>
    until(() =>
      evaluate(
        `!!document.querySelector("main h1, main h2") && !document.querySelector("[aria-busy='true']")`,
      ),
    );
  const click = async (selector) => {
    const found = await until(() =>
      evaluate(`(() => { const n = document.querySelector(${jsLiteral(selector)});
        if (!n || n.hidden) return false; n.focus(); n.click(); return true; })()`),
    );
    if (!found) throw new Error(`no visible element matches ${selector}`);
    await sleep(150);
    await settle();
  };

  await send("Storage.clearDataForOrigin", { origin, storageTypes: "all" });
  await send("Page.navigate", { url: `${origin}/#/learn` });
  if (!(await settle())) throw new Error("learn page did not render");
  await click(".course-row");
  await click("#choose-level ~ ul .course-row");
  await click("#learn-now ~ .flash-actions .button");
  if (!(await until(() => evaluate(`!!document.querySelector(".flash-front .flash-term")?.textContent`))))
    throw new Error("no flash card");

  // Which course: the language pack whose base was requested, and its tr file that came along
  const course = languages.find((p) => requested.includes(p.url));
  check(Boolean(course), `course pack base loaded (${course?.url ?? "none"})`);
  const loadedTr = requested.filter((u) => trUrls.has(u));
  const own = course?.translationFiles.find((f) => loadedTr.includes(f.url));
  check(
    Boolean(own) && loadedTr.length === 1,
    `only the course's learner language loaded: ${loadedTr.join(", ") || "none"}`,
  );

  if (course && own) {
    await click(".flash-flip");
    const { term, answer } = await evaluate(`({
      term: document.querySelector(".flash-front .flash-term").textContent,
      answer: document.querySelector(".flash-answer").textContent })`);
    const first = (v) => (Array.isArray(v) ? v[0] : v);
    const base = json(course.url);
    const part = json(own.url);
    const card = base.categories
      .flatMap((c) => c.cards)
      .find((c) => first(c.term) && term.includes(first(c.term)) && part.cards[c.id]);
    const tr = card ? [part.cards[card.id].tr].flat() : [];
    check(!base.categories.some((c) => c.cards.some((k) => k.tr)), "base file holds no translations");
    check(
      tr.length > 0 && tr.some((w) => answer.includes(w)),
      `card “${term}” shows the ${own.lang} translation (“${answer}”)`,
    );
  }

  // Installed for offline: every learner language of the pack, not only the course's
  await send("Page.navigate", { url: `${origin}/#/packs` });
  await settle();
  await click("main button.button.secondary");
  const stored = await until(
    () =>
      evaluate(`caches.open("flla-packs").then((c) => c.keys()).then((ks) =>
        ks.map((r) => new URL(r.url).pathname.replace(/^\\/packs\\//, "")))
        .then((ps) => ${jsLiteral([...trUrls])}.every((u) => ps.includes(u)) && ps.length)`),
    15000,
  );
  check(Boolean(stored), `"Download everything" stores all ${trUrls.size} translation files`);

  if (page.problems.length) check(false, `console: ${page.problems.slice(0, 3).join(" · ")}`);
  page.close();
} catch (error) {
  check(false, error.message);
} finally {
  server?.kill();
  await chrome.close();
  rmSync(site, { recursive: true, force: true });
}
console.log(failures.length ? `${failures.length} failed` : "all split-pack cases pass");
process.exit(failures.length ? 1 : 0);
