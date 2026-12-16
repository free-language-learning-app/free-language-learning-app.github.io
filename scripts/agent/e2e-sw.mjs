#!/usr/bin/env node
// e2e-sw – end-to-end check of the service worker and update flow (ARCHITECTURE §6, §12) in headless
// Chrome over the DevTools protocol: first visit installs and controls, an offline reload still renders,
// Chrome finds the app installable (§13), a new deploy (changed VERSION) is found by About → "Check for updates", the toast's "Reload" switches
// to it and the old shell cache is gone. Runs twice: with Trusted Types and with them switched off
// (the plain-string path for browsers without Trusted Types). Works on a copy of _site under tmp/.
//
// Usage:   node scripts/agent/e2e-sw.mjs [--root _site] [--port 8766]
// Example: npm run build && node scripts/agent/e2e-sw.mjs
// Env:     CHROME=/path/to/browser if none is found automatically
// Used by: skills frontend, review, release (changes to sw.js, ui/pwa.js, CSP)
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { findBrowser } from "../lib/browser.mjs";
import { fail, helpFrom, repoRoot } from "../lib/cli.mjs";

helpFrom(import.meta.url);
const { values } = parseArgs({
  options: { root: { type: "string", default: "_site" }, port: { type: "string", default: "8766" } },
});
const built = resolve(repoRoot, values.root);
if (!existsSync(join(built, "sw.js"))) fail(`${values.root}/sw.js missing – run npm run build first`);
const browser = findBrowser();
if (!browser) fail("no Chrome/Chromium/Edge found – set CHROME=/path/to/browser");

const NEW_VERSION = "e2e00000000000ff";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const port = Number(values.port);
const origin = `http://127.0.0.1:${port}/`;

// Waits until fn() returns a truthy value (polling), → that value or null after the timeout
async function until(fn, timeout = 8000) {
  for (const end = Date.now() + timeout; Date.now() < end; await sleep(150)) {
    const value = await fn().catch(() => null);
    if (value) return value;
  }
  return null;
}

async function cdp(debugPort) {
  const targets = await until(async () => (await fetch(`http://127.0.0.1:${debugPort}/json`)).json());
  const page = targets?.find((t) => t.type === "page");
  if (!page) throw new Error("no browser page");
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r, j) => {
    ws.onopen = r;
    ws.onerror = j;
  });
  let id = 0;
  const pending = new Map();
  const problems = [];
  ws.onmessage = (e) => {
    const msg = JSON.parse(e.data);
    if (msg.id) pending.get(msg.id)?.(msg);
    if (msg.method === "Runtime.exceptionThrown")
      problems.push(msg.params.exceptionDetails.exception?.description ?? msg.params.exceptionDetails.text);
    if (msg.method === "Runtime.consoleAPICalled" && ["error", "warning"].includes(msg.params.type))
      problems.push(msg.params.args.map((a) => a.value ?? a.description).join(" "));
    if (msg.method === "Log.entryAdded" && msg.params.entry.level === "error")
      problems.push(msg.params.entry.text);
  };
  const send = (method, params = {}) =>
    new Promise((r) => {
      pending.set(++id, r);
      ws.send(JSON.stringify({ id, method, params }));
    });
  const evaluate = async (expression) =>
    (await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true })).result?.result
      ?.value;
  for (const domain of ["Runtime", "Log", "Network", "Page"]) await send(`${domain}.enable`);
  const offline = (on) =>
    send("Network.emulateNetworkConditions", {
      offline: on,
      latency: 0,
      downloadThroughput: -1,
      uploadThroughput: -1,
    });
  return { send, evaluate, offline, problems, close: () => ws.close() };
}

async function run(site, { trustedTypes }) {
  const label = trustedTypes ? "with Trusted Types" : "without Trusted Types";
  const profile = mkdtempSync(join(repoRoot, "tmp/e2e-profile-"));
  const debugPort = port + (trustedTypes ? 100 : 101);
  const args = [
    "--headless=new",
    `--remote-debugging-port=${debugPort}`,
    `--user-data-dir=${profile}`,
    "--no-first-run",
    "--window-size=520,900",
    "--lang=en",
  ];
  const chrome = spawn(browser, [...args, "about:blank"], { stdio: "ignore" });
  const results = [];
  const check = (name, ok, detail) => results.push({ name, ok: Boolean(ok), detail });
  const swFile = join(site, "sw.js");
  const original = readFileSync(swFile, "utf8");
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
    const first = await until(() =>
      evaluate(`(async () => navigator.serviceWorker.controller && document.querySelector("h1") && {
        tt: !!globalThis.trustedTypes, caches: await caches.keys(),
        packs: (await (await caches.open("flla-packs")).keys()).length })()`),
    );
    check("trusted types as expected", first && first.tt === trustedTypes, first);
    check(
      "first visit: worker controls, shell + packs cached",
      first?.caches.some((c) => c.startsWith("flla-shell-")) && first.packs >= 2,
      first,
    );
    // Chrome's own verdict on the manifest and icons (§13); empty list = installable
    const install = (await send("Page.getInstallabilityErrors")).result?.installabilityErrors;
    check("installable (manifest, icons)", Array.isArray(install) && install.length === 0, install);

    await page.offline(true);
    await send("Page.reload", { ignoreCache: true });
    await sleep(500);
    const off = await until(() => evaluate(`document.querySelector("h1")?.textContent`));
    check("offline reload renders the app", off, off);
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

    await evaluate(`document.querySelector("#update-toast button")?.click()`);
    const after = await until(() =>
      evaluate(`(async () => { const c = (await caches.keys()).filter((n) => n.startsWith("flla-shell-"));
        return !document.getElementById("update-toast") && c.length === 1 && c[0]; })()`),
    );
    check(
      "reload runs the new version, old shell cache removed",
      after === `flla-shell-${NEW_VERSION}`,
      after,
    );
    check("no errors in the console", page.problems.length === 0, page.problems.slice(0, 3));
    page.close();
  } catch (error) {
    check("run", false, error.message);
  } finally {
    writeFileSync(swFile, original);
    chrome.kill();
    await sleep(300);
    rmSync(profile, { recursive: true, force: true });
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
const server = spawn(
  process.execPath,
  [join(repoRoot, "scripts/build/dev-server.mjs"), "--root", site, "--port", String(port)],
  {
    stdio: "ignore",
  },
);
let ok = false;
try {
  if (!(await until(async () => (await fetch(origin)).ok))) throw new Error("dev server did not start");
  const withTT = await run(site, { trustedTypes: true });
  withoutTrustedTypes(site);
  ok = withTT && (await run(site, { trustedTypes: false }));
} catch (error) {
  console.log(`✗ ${error.message}`);
} finally {
  server.kill();
  rmSync(site, { recursive: true, force: true });
}
process.exit(ok ? 0 : 1);
