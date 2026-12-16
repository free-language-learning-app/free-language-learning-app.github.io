// Headless Chrome over the DevTools protocol (CDP) with Node's own fetch + WebSocket, no puppeteer:
// start the browser, talk to its page, start the dev server. Used by e2e-sw and shot.
import { execFileSync, spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { repoRoot } from "./cli.mjs";

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Waits until fn() returns a truthy value (polling), → that value or null after the timeout
export async function until(fn, timeout = 8000) {
  for (const end = Date.now() + timeout; Date.now() < end; await sleep(150)) {
    const value = await fn().catch(() => null);
    if (value) return value;
  }
  return null;
}

const WINDOWS_EMOJI = "/mnt/c/Windows/Fonts/seguiemj.ttf";

// WSL often has no colour emoji font, so emojis render as boxes in screenshots (DejaVu's black-and-
// white ones are not used by Chrome). Then Chrome gets a fontconfig file whose extra font folder
// tmp/emoji-font/ holds only a link to the Windows emoji font: scanning all of C:/Windows/Fonts
// takes ~20 s. → env for spawn
function emojiFontEnv() {
  if (process.env.FONTCONFIG_FILE || !existsSync(WINDOWS_EMOJI)) return process.env;
  try {
    if (execFileSync("fc-list", [":color=true"], { encoding: "utf8" }).trim()) return process.env;
  } catch {
    return process.env; // no fontconfig: nothing to extend
  }
  const dir = join(repoRoot, "tmp/emoji-font");
  const conf = join(dir, "fonts.conf");
  if (!existsSync(conf)) {
    mkdirSync(join(dir, "fonts"), { recursive: true });
    symlinkSync(WINDOWS_EMOJI, join(dir, "fonts/seguiemj.ttf"));
    writeFileSync(
      conf,
      `<?xml version="1.0"?><!DOCTYPE fontconfig SYSTEM "fonts.dtd"><fontconfig>
<include ignore_missing="yes">/etc/fonts/fonts.conf</include><dir>${join(dir, "fonts")}</dir>
<cachedir>${join(dir, "cache")}</cachedir></fontconfig>`,
    );
  }
  return { ...process.env, FONTCONFIG_FILE: conf };
}

// Starts the browser with a throwaway profile under tmp/; → { chrome, close() } (close also removes the profile)
export function launchChrome(browser, { debugPort, size = "520,900", lang = "en", args = [] }) {
  const profile = mkdtempSync(join(repoRoot, "tmp/chrome-profile-"));
  const chrome = spawn(
    browser,
    [
      "--headless=new",
      `--remote-debugging-port=${debugPort}`,
      `--user-data-dir=${profile}`,
      "--no-first-run",
      "--no-default-browser-check",
      `--window-size=${size}`,
      `--lang=${lang}`,
      ...args,
      "about:blank",
    ],
    { stdio: "ignore", env: emojiFontEnv() },
  );
  return {
    chrome,
    async close() {
      chrome.kill();
      await sleep(300);
      rmSync(profile, { recursive: true, force: true });
    },
  };
}

// Connects to the first page of the browser on debugPort. problems collects exceptions, console
// errors/warnings and log errors, so a caller can assert a clean console.
export async function cdp(debugPort) {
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
  const listeners = new Map(); // CDP event method → handler (e.g. Fetch.requestPaused)
  ws.onmessage = (e) => {
    const msg = JSON.parse(e.data);
    if (msg.id) pending.get(msg.id)?.(msg);
    if (msg.method) listeners.get(msg.method)?.(msg.params);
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
  // on(method, fn) sets the one handler of a CDP event; fn null removes it
  const on = (method, fn) => (fn ? listeners.set(method, fn) : listeners.delete(method));
  return { send, evaluate, offline, on, problems, close: () => ws.close() };
}

// Starts scripts/build/dev-server.mjs for root on port and waits until it answers; → the child process
export async function startDevServer(root, port) {
  const server = spawn(
    process.execPath,
    [join(repoRoot, "scripts/build/dev-server.mjs"), "--root", root, "--port", String(port)],
    { stdio: "ignore" },
  );
  if (!(await until(async () => (await fetch(`http://127.0.0.1:${port}/`)).ok))) {
    server.kill();
    throw new Error("dev server did not start");
  }
  return server;
}
