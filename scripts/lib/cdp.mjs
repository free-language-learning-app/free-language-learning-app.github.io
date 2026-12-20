// Headless Chrome over the DevTools protocol (CDP) with Node's own fetch + WebSocket, no puppeteer:
// start the browser, talk to its page, start the dev server. Used by e2e-sw and shot.
import { execFileSync, spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { repoRoot } from "./cli.mjs";

function ignoreExisting(create) {
  try {
    create();
  } catch (error) {
    if (error.code !== "EEXIST") throw error;
  }
}

// A value as a JS literal for Runtime.evaluate. JSON.stringify alone lets "</script>" and the
// line separators U+2028/U+2029 through (CodeQL js/bad-code-sanitization).
const UNSAFE_IN_CODE = {
  "<": "\\u003C",
  ">": "\\u003E",
  "/": "\\u002F",
  "\u2028": "\\u2028",
  "\u2029": "\\u2029",
};
export const jsLiteral = (value) =>
  JSON.stringify(value).replace(/[<>/\u2028\u2029]/g, (c) => UNSAFE_IN_CODE[c]);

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
  // No exists-check first (CodeQL js/file-system-race): create and accept "already there"
  mkdirSync(join(dir, "fonts"), { recursive: true });
  ignoreExisting(() => symlinkSync(WINDOWS_EMOJI, join(dir, "fonts/seguiemj.ttf")));
  ignoreExisting(() =>
    writeFileSync(
      conf,
      `<?xml version="1.0"?><!DOCTYPE fontconfig SYSTEM "fonts.dtd"><fontconfig>
<include ignore_missing="yes">/etc/fonts/fonts.conf</include><dir>${join(dir, "fonts")}</dir>
<cachedir>${join(dir, "cache")}</cachedir></fontconfig>`,
      { flag: "wx" },
    ),
  );
  return { ...process.env, FONTCONFIG_FILE: conf };
}

const cleanups = new Set();
let hooksRegistered = false;

function registerCleanup(fn) {
  cleanups.add(fn);
  if (hooksRegistered) return;
  hooksRegistered = true;
  const runAll = () => {
    for (const cleanup of [...cleanups]) {
      cleanups.delete(cleanup);
      try {
        cleanup();
      } catch {
        // best-effort teardown on process exit
      }
    }
  };
  process.on("exit", runAll);
  for (const sig of ["SIGINT", "SIGTERM"]) {
    process.on(sig, () => {
      runAll();
      process.exit(128 + (sig === "SIGINT" ? 2 : 15));
    });
  }
}

const isAlive = (child) => child.exitCode === null && child.signalCode === null;

function waitForExit(child, timeoutMs) {
  if (!isAlive(child)) return Promise.resolve();
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      child.off("exit", done);
      resolve();
    }, timeoutMs);
    const done = () => {
      clearTimeout(timer);
      resolve();
    };
    child.once("exit", done);
  });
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
  const removeProfile = () => {
    try {
      rmSync(profile, { recursive: true, force: true });
    } catch {
      // ignore busy files during teardown
    }
  };
  const forceCleanup = () => {
    if (isAlive(chrome)) chrome.kill("SIGKILL");
    removeProfile();
  };
  registerCleanup(forceCleanup);
  let closed = false;
  return {
    chrome,
    async close() {
      if (closed) return;
      closed = true;
      cleanups.delete(forceCleanup);
      if (isAlive(chrome)) {
        chrome.kill("SIGTERM");
        await waitForExit(chrome, 2000);
        if (isAlive(chrome)) {
          chrome.kill("SIGKILL");
          await waitForExit(chrome, 500);
        }
      }
      removeProfile();
    },
  };
}

// Connects to the first page of the browser on debugPort. problems collects exceptions, console
// errors/warnings and log errors, so a caller can assert a clean console.
export async function cdp(debugPort) {
  // Right after start Chrome may answer with an empty list, before its first tab exists: wait for a page
  const page = await until(async () =>
    (await (await fetch(`http://127.0.0.1:${debugPort}/json`)).json()).find((t) => t.type === "page"),
  );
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
    // Only call what this module registered itself (CodeQL js/unvalidated-dynamic-method-call)
    const reply = msg.id ? pending.get(msg.id) : undefined;
    if (typeof reply === "function") reply(msg);
    const listener = msg.method ? listeners.get(msg.method) : undefined;
    if (typeof listener === "function") listener(msg.params);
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
  const url = `http://127.0.0.1:${port}/`;
  // A server left over on this port would answer the probe below while ours dies with EADDRINUSE:
  // the test would then silently run against foreign (stale) files.
  if (
    await fetch(url).then(
      () => true,
      () => false,
    )
  )
    throw new Error(`port ${port} is already in use – stop the old server or pass --port`);
  const server = spawn(
    process.execPath,
    [join(repoRoot, "scripts/build/dev-server.mjs"), "--root", root, "--port", String(port)],
    { stdio: "ignore" },
  );
  const forceStop = () => {
    if (isAlive(server)) server.kill("SIGKILL");
  };
  registerCleanup(forceStop);
  let exited = false;
  server.on("exit", () => {
    exited = true;
    cleanups.delete(forceStop);
  });
  const up = await until(async () => exited || (await fetch(url)).ok);
  if (!up || exited) {
    server.kill();
    throw new Error(exited ? "dev server exited on start" : "dev server did not start");
  }
  return server;
}
