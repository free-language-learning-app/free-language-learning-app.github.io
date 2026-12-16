#!/usr/bin/env node
// e2e-sw – end-to-end check of the service worker and update flow (ARCHITECTURE §6, §12) in headless
// Chrome over the DevTools protocol: first visit installs and controls, an offline reload still renders,
// settings survive a reload (IndexedDB, §7), the background pack update at start
// stores new pack versions and removes old ones and shows the registry `changes` in a toast (§6, D47), Chrome finds the app installable (§13), a new deploy (changed VERSION) is found by About → "Check for updates", the toast's "Reload" switches
// to it and the old shell cache is gone; a pack that needs a newer app (needsApp) keeps its old version and
// makes the start find the app update by itself. Runs twice: with Trusted Types and with them switched off
// (the plain-string path for browsers without Trusted Types). Works on a copy of _site under tmp/.
//
// Usage:   node scripts/agent/e2e-sw.mjs [--root _site] [--port 8766]
// Example: npm run build && node scripts/agent/e2e-sw.mjs
// Env:     CHROME=/path/to/browser if none is found automatically
// Used by: skills frontend, review, release (changes to sw.js, ui/pwa.js, CSP)
import { createHash } from "node:crypto";
import { cpSync, existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { findBrowser } from "../lib/browser.mjs";
import { cdp, launchChrome, sleep, startDevServer, until } from "../lib/cdp.mjs";
import { fail, helpFrom, repoRoot } from "../lib/cli.mjs";

helpFrom(import.meta.url);
const { values } = parseArgs({
  options: {
    root: { type: "string", default: "_site" },
    port: { type: "string", default: "8766" },
  },
});
const built = resolve(repoRoot, values.root);
if (!existsSync(join(built, "sw.js"))) fail(`${values.root}/sw.js missing – run npm run build first`);
const browser = findBrowser();
if (!browser) fail("no Chrome/Chromium/Edge found – set CHROME=/path/to/browser");

const NEW_VERSION = "e2e00000000000ff";
const NEEDS_APP_VERSION = "e2e00000000000fe";
const port = Number(values.port);
const origin = `http://127.0.0.1:${port}/`;

async function run(site, { trustedTypes }) {
  const label = trustedTypes ? "with Trusted Types" : "without Trusted Types";
  const debugPort = port + (trustedTypes ? 100 : 101);
  const chrome = launchChrome(browser, { debugPort });
  const results = [];
  const check = (name, ok, detail) => results.push({ name, ok: Boolean(ok), detail });
  const swFile = join(site, "sw.js");
  const original = readFileSync(swFile, "utf8");
  const registryFile = join(site, "packs/index.json");
  const registryText = readFileSync(registryFile, "utf8");
  try {
    const page = await cdp(debugPort);
    const { evaluate, send } = page;
    // A browser without Trusted Types has no API (and ignores the CSP directives, see withoutTrustedTypes)
    if (!trustedTypes)
      await send("Page.addScriptToEvaluateOnNewDocument", {
        source:
          "Object.defineProperty(globalThis, 'trustedTypes', { value: undefined, configurable: true });",
      });
    await send("Page.navigate", { url: origin });
    // The page hands its packs to the worker by message (cachePacks): wait until they are in, else it races
    const firstState = () =>
      evaluate(`(async () => navigator.serviceWorker.controller && document.querySelector("#app h1") && {
        tt: !!globalThis.trustedTypes, caches: await caches.keys(),
        packs: (await (await caches.open("flla-packs")).keys()).length })()`);
    const first =
      (await until(async () => ((await firstState())?.packs >= 2 ? firstState() : null))) ??
      (await firstState());
    check("trusted types as expected", first && first.tt === trustedTypes, first);
    check(
      "first visit: worker controls, shell + packs cached",
      first?.caches.some((c) => c.startsWith("flla-shell-")) && first.packs >= 2,
      first,
    );
    // Chrome's own verdict on the manifest and icons (§13); empty list = installable
    const install = (await send("Page.getInstallabilityErrors")).result?.installabilityErrors;
    check("installable (manifest, icons)", Array.isArray(install) && install.length === 0, install);

    // Background pack update at start (§6, D47): every language pack and designs/es get an older version in
    // flla-packs instead of the current one, plus a pack the registry dropped. After a reload the current
    // versions are stored, the old ones and the dropped pack are gone, and no pack file was requested
    // twice by the page (the course pack: view + update share one download)
    // A chosen course, so the start loads its language pack while the update fetches the same new version
    await until(() => evaluate(`!!document.querySelector(".course-row:not([disabled])")`));
    await evaluate(`document.querySelector(".course-row:not([disabled])").click()`);
    await until(() =>
      evaluate(`location.hash === "#/learn" && !document.querySelector("#app [aria-busy=true]")`),
    );
    const seeded = await evaluate(`(async () => {
      const cache = await caches.open("flla-packs"), base = new URL("packs/", document.baseURI);
      const registry = await (await cache.match(new URL("index.json", base))).json();
      const old = registry.packs.filter((p) => p.kind === "language" || p.url.startsWith("designs/es-"));
      const fake = ["languages/zz-00000000.json"];
      for (const p of old) {
        for (const f of [p, ...(p.assets ?? [])]) await cache.delete(new URL(f.url, base));
        fake.push(p.url.replace(/-[0-9a-f]{8}\\.json$/, "-00000000.json"));
      }
      fake.push("designs/es/mascot-00000000.svg");
      for (const f of fake) await cache.put(new URL(f, base), new Response("{}"));
      return { fake, want: old.flatMap((p) => [p, ...(p.assets ?? [])].map((f) => f.url)) };
    })()`);
    // Every language pack gets a `changes` text in the served registry (no hash of its own): the update
    // at start must show it in the pack toast
    const served = JSON.parse(registryText);
    for (const p of served.packs) if (p.kind === "language") p.changes = { en: `e2e notes ${p.id}` };
    writeFileSync(registryFile, JSON.stringify(served));
    const requests = new Map();
    page.on("Network.requestWillBeSent", ({ request }) => {
      const path = request.url.split("/packs/")[1];
      if (path && path !== "index.json") requests.set(path, (requests.get(path) ?? 0) + 1);
    });
    await send("Page.reload");
    const cachedNow = () =>
      evaluate(`(async () => (await (await caches.open("flla-packs")).keys())
        .map((r) => r.url.split("/packs/")[1]))()`);
    const updated = await until(async () => {
      const paths = await cachedNow();
      return seeded.want.every((u) => paths.includes(u)) && !seeded.fake.some((u) => paths.includes(u))
        ? paths
        : null;
    }, 15000);
    page.on("Network.requestWillBeSent", null);
    check("pack update at start: new versions stored, old and dropped removed", updated, {
      seeded,
      cached: updated ?? (await cachedNow()),
    });
    const twice = [...requests].filter(([, n]) => n > 1);
    check("pack update: no pack file requested twice", twice.length === 0, twice);
    const notes = await until(() => evaluate(`document.getElementById("pack-toast")?.textContent`));
    const languages = served.packs.filter((p) => p.kind === "language").map((p) => `e2e notes ${p.id}`);
    check(
      "pack update: the toast shows the registry changes",
      notes && languages.every((text) => notes.includes(text)),
      notes,
    );
    await evaluate(`document.querySelector("#pack-toast button")?.click()`);
    check("pack toast closes", !(await evaluate(`!!document.getElementById("pack-toast")`)), null);
    writeFileSync(registryFile, registryText);

    // autoUpdatePacks off (§6): old language packs stay and the badge on "More" counts them. The course
    // pack is the exception: the view at start loads its new version itself.
    await send("Page.navigate", { url: `${origin}#/packs` });
    await until(() => evaluate(`!!document.querySelector("#app input[type=checkbox]")`));
    await evaluate(`document.querySelector("#app input[type=checkbox]").click()`);
    await sleep(300); // the write is not awaited by the UI
    await evaluate(`(async () => {
      const cache = await caches.open("flla-packs"), base = new URL("packs/", document.baseURI);
      const registry = await (await cache.match(new URL("index.json", base))).json();
      for (const p of registry.packs.filter((p) => p.kind === "language")) {
        await cache.delete(new URL(p.url, base));
        await cache.put(new URL(p.url.replace(/-[0-9a-f]{8}.json$/, "-00000000.json"), base), new Response("{}"));
      }
    })()`);
    await send("Page.reload");
    const badge = await until(() =>
      evaluate(`(() => { const b = document.querySelector(".tab-badge:not([hidden])");
        return b && { count: b.textContent, text: document.querySelector(".tab .visually-hidden").textContent }; })()`),
    );
    const waiting = String(served.packs.filter((p) => p.kind === "language").length - 1);
    check("autoUpdatePacks off: the badge counts the waiting updates", badge?.count === waiting, {
      badge,
      waiting,
    });
    await send("Page.navigate", { url: `${origin}#/packs` });
    await until(() => evaluate(`!!document.querySelector("#app input[type=checkbox]")`));
    await evaluate(`document.querySelector("#app input[type=checkbox]").click()`);
    await sleep(300);

    // Settings go to IndexedDB (§7): dark theme + German must survive the (offline) reload below
    await send("Page.navigate", { url: `${origin}#/settings` });
    await until(() => evaluate(`!!document.querySelector('input[name="theme"][value="dark"]')`));
    await evaluate(`(() => { const s = document.getElementById("ui-language"); s.value = "de";
      s.dispatchEvent(new Event("change")); })()`);
    await until(() => evaluate(`document.documentElement.lang === "de"`));
    await evaluate(`document.querySelector('input[name="theme"][value="dark"]').click()`);
    await sleep(300); // the write is not awaited by the UI

    await page.offline(true);
    // No ignoreCache: a hard reload bypasses the service worker. "#app h1": Chrome's own offline page has an h1 too
    await send("Page.reload");
    await sleep(500);
    const off = await until(() =>
      evaluate(`document.querySelector("#app h1") && { h1: document.querySelector("#app h1").textContent,
        lang: document.documentElement.lang, theme: document.documentElement.dataset.theme }`),
    );
    check("offline reload renders the app", off?.h1, off);
    check("settings kept across reload (IndexedDB)", off?.lang === "de" && off.theme === "dark", off);
    await page.offline(false);

    writeFileSync(
      swFile,
      original.replace(/const VERSION = "[0-9a-f]+";/, `const VERSION = "${NEW_VERSION}";`),
    );
    await send("Page.navigate", { url: `${origin}#/about` });
    await until(() => evaluate(`!!document.querySelector("main button")`));
    await evaluate(`document.querySelector("main button").click()`);
    const toast = await until(() => evaluate(`document.getElementById("update-toast")?.textContent`));
    check("About → check for updates shows the toast", toast, toast);

    // The marker tells the reloaded page from the old one: the cache switch alone comes before the reload
    await evaluate(`globalThis.e2eOld = true; document.querySelector("#update-toast button")?.click()`);
    const after = await until(() =>
      evaluate(`(async () => { const c = (await caches.keys()).filter((n) => n.startsWith("flla-shell-"));
        return !globalThis.e2eOld && !document.querySelector("#app [aria-busy=true]") && document.querySelector("#app h1")
          && !document.getElementById("update-toast") && c.length === 1 && c[0]; })()`),
    );
    check(
      "reload runs the new version, old shell cache removed",
      after === `flla-shell-${NEW_VERSION}`,
      after,
    );

    // A pack that needs a newer app (§6, needsApp): the registry lists a new version of a language pack
    // (not the course's) with a minApp above this app, and a new deploy is waiting. The start must not
    // download that version and must keep the old one, and the app update check must find the deploy.
    const languageUrls = served.packs.filter((p) => p.kind === "language").map((p) => p.url);
    await until(async () => {
      const paths = await cachedNow();
      return languageUrls.every((u) => paths.includes(u));
    }, 15000);
    const course = await evaluate(`new Promise((resolve, reject) => {
      const open = indexedDB.open("flla");
      open.onerror = () => reject(open.error);
      open.onsuccess = () => {
        const get = open.result.transaction("settings").objectStore("settings").getAll();
        get.onsuccess = () => { resolve(get.result[0]?.course?.id ?? null); open.result.close(); };
      };
    })`);
    const target = served.packs.find((p) => p.kind === "language" && p.id !== course);
    const newUrl = target.url.replace(/-[0-9a-f]{8}\.json$/, "-0000abcd.json");
    const needing = JSON.parse(registryText);
    Object.assign(
      needing.packs.find((p) => p.url === target.url),
      { url: newUrl, minApp: "999.0.0" },
    );
    writeFileSync(registryFile, JSON.stringify(needing));
    writeFileSync(
      swFile,
      original.replace(/const VERSION = "[0-9a-f]+";/, `const VERSION = "${NEEDS_APP_VERSION}";`),
    );
    const asked = [];
    page.on("Network.requestWillBeSent", ({ request }) => asked.push(request.url));
    await send("Page.reload");
    const appToast = await until(
      () => evaluate(`document.getElementById("update-toast")?.textContent`),
      15000,
    );
    page.on("Network.requestWillBeSent", null);
    check("needsApp: the start finds the app update by itself", appToast, {
      course,
      target: target.url,
    });
    const kept = await cachedNow();
    check(
      "needsApp: old version kept, new version neither requested nor stored",
      kept.includes(target.url) && !kept.includes(newUrl) && !asked.some((u) => u.endsWith(newUrl)),
      {
        target: target.url,
        newUrl,
        requested: asked.filter((u) => u.includes("/packs/")),
      },
    );
    writeFileSync(registryFile, registryText);
    // The marker tells the reloaded page from the old one: the cache switch alone comes before the reload
    await evaluate(`globalThis.e2eOld = true; document.querySelector("#update-toast button")?.click()`);
    const switched = await until(() =>
      evaluate(`(async () => { const c = (await caches.keys()).filter((n) => n.startsWith("flla-shell-"));
        return !globalThis.e2eOld && !document.querySelector("#app [aria-busy=true]") && document.querySelector("#app h1")
          && !document.getElementById("update-toast") && c.length === 1 && c[0]; })()`),
    );
    check("needsApp: reload runs the new app", switched === `flla-shell-${NEEDS_APP_VERSION}`, switched);
    // Expected while offline: failed requests, and the manifest screenshots, which are not precached (D30)
    const expected = /ERR_INTERNET_DISCONNECTED|\/screenshots\/[\w-]+\.png \(Download error/;
    const problems = page.problems.filter((p) => !expected.test(p));
    check("no errors in the console", problems.length === 0, problems.slice(0, 3));
    page.close();
  } catch (error) {
    check("run", false, error.message);
  } finally {
    writeFileSync(swFile, original);
    writeFileSync(registryFile, registryText);
    await chrome.close();
  }
  for (const r of results)
    console.log(`${r.ok ? "✓" : "✗"} ${label}: ${r.name}${r.ok ? "" : ` – ${JSON.stringify(r.detail)}`}`);
  return results.every((r) => r.ok);
}

// Emulates a browser without Trusted Types: it ignores the two CSP directives. They come out of the
// copied index.html, and its hash in the precache list of sw.js follows, or the install would fail.
function withoutTrustedTypes(site) {
  const html = join(site, "index.html");
  const before = readFileSync(html);
  const after = Buffer.from(
    before.toString("utf8").replace(/; require-trusted-types-for 'script'; trusted-types flla-sw/, ""),
  );
  if (after.equals(before)) throw new Error("index.html: Trusted Types directives not found in the CSP");
  const hash = (data) => createHash("sha256").update(data).digest("hex");
  writeFileSync(html, after);
  const sw = join(site, "sw.js");
  writeFileSync(sw, readFileSync(sw, "utf8").replace(hash(before), hash(after)));
}

const site = join(repoRoot, "tmp/e2e-site");
rmSync(site, { recursive: true, force: true });
cpSync(built, site, { recursive: true });
let ok = false;
let server;
try {
  server = await startDevServer(site, port);
  const withTT = await run(site, { trustedTypes: true });
  withoutTrustedTypes(site);
  ok = withTT && (await run(site, { trustedTypes: false }));
} catch (error) {
  console.log(`✗ ${error.message}`);
} finally {
  server?.kill();
  rmSync(site, { recursive: true, force: true });
}
process.exit(ok ? 0 : 1);
