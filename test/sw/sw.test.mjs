// src/sw.js in a node:vm sandbox with fake caches, fetch and registration (ARCHITECTURE §6, §12, D19)
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";
import { stampServiceWorker } from "../../scripts/lib/build.mjs";

const SOURCE = readFileSync(new URL("../../src/sw.js", import.meta.url), "utf8");
const SCOPE = "https://example.test/app/";
const hash = (text) => createHash("sha256").update(text).digest("hex");

function fakeCaches() {
  const stores = new Map();
  const key = (r) => (typeof r === "string" ? r : (r.url ?? r.href));
  const open = async (name) => {
    if (!stores.has(name)) stores.set(name, new Map());
    const store = stores.get(name);
    return {
      match: async (r) => store.get(key(r))?.clone(),
      put: async (r, response) => void store.set(key(r), response),
    };
  };
  return {
    stores,
    api: { open, keys: async () => [...stores.keys()], delete: async (n) => stores.delete(n) },
  };
}

// files: url → body text (missing = 404); offline → fetch rejects
function load({ files = {}, stamp = null, offline = false } = {}) {
  const listeners = {};
  const requests = [];
  const caches = fakeCaches();
  const state = { skipped: false, claimed: false, offline };
  const fetch = async (input) => {
    const request = input instanceof Request ? input : new Request(input.url ?? input);
    requests.push(request);
    if (state.offline) throw new TypeError("offline");
    const body = files[request.url];
    return body === undefined ? new Response("", { status: 404 }) : new Response(body);
  };
  const self = {
    registration: { scope: SCOPE },
    location: new URL(SCOPE),
    addEventListener: (type, fn) => {
      listeners[type] = fn;
    },
    skipWaiting: () => {
      state.skipped = true;
    },
    clients: {
      claim: async () => {
        state.claimed = true;
      },
    },
  };
  const source = stamp ? stampServiceWorker(SOURCE, stamp) : SOURCE;
  vm.runInNewContext(source, { self, caches: caches.api, fetch, crypto, Request, Response, URL });
  // Fire an event; → { promise of waitUntil, response promise or null }
  const fire = (type, props = {}) => {
    let waited = Promise.resolve();
    let responded = null;
    listeners[type]({
      origin: new URL(SCOPE).origin, // messages come from the app's own pages unless a test says otherwise
      ...props,
      waitUntil: (p) => {
        waited = p;
      },
      respondWith: (p) => {
        responded = p;
      },
    });
    return { waited, responded };
  };
  const get = (path, mode = "cors") => fire("fetch", { request: { method: "GET", url: SCOPE + path, mode } });
  return { fire, get, caches, requests, state, files };
}

const shell = { "index.html": "<!doctype html>", "app.js": "console.log(1)" };
const stampFor = (files, version = "v1") => ({
  version,
  precache: Object.entries(files).map(([url, body]) => ({ url, sha256: hash(body) })),
});
const served = (files) => Object.fromEntries(Object.entries(files).map(([p, b]) => [SCOPE + p, b]));

test("install precaches every shell file with cache: 'reload' and checks its hash", async () => {
  const sw = load({ files: served(shell), stamp: stampFor(shell) });
  await sw.fire("install").waited;
  assert.deepEqual([...sw.caches.stores.get("flla-shell-v1").keys()].sort(), [
    `${SCOPE}app.js`,
    `${SCOPE}index.html`,
  ]);
  assert.ok(sw.requests.every((r) => r.cache === "reload"));
});

test("install fails on a 404 or a wrong hash (Pages keeps only the newest deploy)", async () => {
  const missing = load({ files: served({ "index.html": shell["index.html"] }), stamp: stampFor(shell) });
  await assert.rejects(missing.fire("install").waited, /app\.js: HTTP 404/);
  const changed = load({ files: served({ ...shell, "app.js": "changed" }), stamp: stampFor(shell) });
  await assert.rejects(changed.fire("install").waited, /app\.js: SHA-256 mismatch/);
});

test("shell files and navigations to the start page come from the cache", async () => {
  const sw = load({ files: served(shell), stamp: stampFor(shell) });
  await sw.fire("install").waited;
  sw.state.offline = true;
  assert.equal(await (await sw.get("app.js").responded).text(), shell["app.js"]);
  assert.equal(await (await sw.get("", "navigate").responded).text(), shell["index.html"]);
});

test("everything else goes to the network untouched (D19)", async () => {
  const sw = load({ files: served(shell), stamp: stampFor(shell) });
  assert.equal(sw.get("other.js").responded, null);
  assert.equal(
    sw.fire("fetch", {
      request: { method: "GET", url: "https://example.test/other-repo/", mode: "navigate" },
    }).responded,
    null,
  );
  assert.equal(
    sw.fire("fetch", { request: { method: "GET", url: "https://elsewhere.test/app/app.js" } }).responded,
    null,
  );
  assert.equal(sw.fire("fetch", { request: { method: "POST", url: `${SCOPE}app.js` } }).responded, null);
});

test("the unstamped dev worker leaves the shell to the network", () => {
  const sw = load();
  assert.equal(sw.get("index.html", "navigate").responded, null);
});

test("pack files are cached only when their bytes match the hash in the name", async () => {
  const body = '{"id":"en"}';
  const good = `packs/ui/en-${hash(body).slice(0, 8)}.json`;
  const bad = "packs/ui/de-00000000.json";
  const sw = load({ files: served({ [good]: body, [bad]: body }) });
  assert.equal(await (await sw.get(good).responded).text(), body);
  await (await sw.get(bad).responded).text();
  const packs = sw.caches.stores.get("flla-packs");
  assert.ok(packs.has(SCOPE + good));
  assert.ok(!packs.has(SCOPE + bad));
  sw.state.offline = true;
  assert.equal(await (await sw.get(good).responded).text(), body);
});

test("design assets are cached like pack files, by the hash in their name", async () => {
  const svg = "<svg/>";
  const good = `packs/designs/es/mascot-${hash(svg).slice(0, 8)}.svg`;
  const bad = "packs/designs/es/font-00000000.woff2";
  const sw = load({ files: served({ [good]: svg, [bad]: "x" }) });
  assert.equal(await (await sw.get(good).responded).text(), svg);
  await (await sw.get(bad).responded).text();
  const packs = sw.caches.stores.get("flla-packs");
  assert.ok(packs.has(SCOPE + good));
  assert.ok(!packs.has(SCOPE + bad));
  // translation files of a split language pack (D53) are pack files too
  const json = "{}";
  const tr = `packs/languages/de/tr-en-${hash(json).slice(0, 8)}.json`;
  const sw2 = load({ files: served({ [tr]: json }) });
  assert.equal(await (await sw2.get(tr).responded).text(), json);
  assert.ok(sw2.caches.stores.get("flla-packs").has(SCOPE + tr));
  // other extensions or deeper paths are not pack files
  assert.equal(sw.get(`packs/designs/es/mascot-${hash(svg).slice(0, 8)}.js`).responded, null);
  assert.equal(sw.get(`packs/designs/es/x/mascot-${hash(svg).slice(0, 8)}.svg`).responded, null);
});

test("the registry is network first, the stored copy serves offline", async () => {
  const sw = load({ files: served({ "packs/index.json": '{"v":1}' }) });
  assert.equal(await (await sw.get("packs/index.json").responded).text(), '{"v":1}');
  sw.state.offline = true;
  assert.equal(await (await sw.get("packs/index.json").responded).text(), '{"v":1}');
});

test("CACHE_PACKS stores the packs of the first visit and ignores other paths", async () => {
  const body = '{"id":"en"}';
  const pack = `packs/ui/en-${hash(body).slice(0, 8)}.json`;
  const sw = load({ files: served({ [pack]: body, "packs/index.json": "{}", "secret.json": "x" }) });
  await sw.fire("message", {
    data: { type: "CACHE_PACKS", paths: ["packs/index.json", pack, "secret.json", 42] },
  }).waited;
  assert.deepEqual([...sw.caches.stores.get("flla-packs").keys()].sort(), [
    `${SCOPE}packs/index.json`,
    SCOPE + pack,
  ]);
});

test("activate removes older shell caches, keeps packs, and claims the clients", async () => {
  const sw = load({ stamp: stampFor({}, "v2") });
  for (const name of ["flla-shell-v1", "flla-shell-v2", "flla-packs", "other"])
    await sw.caches.api.open(name);
  await sw.fire("activate").waited;
  assert.deepEqual((await sw.caches.api.keys()).sort(), ["flla-packs", "flla-shell-v2", "other"]);
  assert.ok(sw.state.claimed);
});

test("a new version waits until the page sends SKIP_WAITING", () => {
  const sw = load();
  sw.fire("message", { data: { type: "OTHER" } });
  assert.equal(sw.state.skipped, false);
  sw.fire("message", { data: { type: "SKIP_WAITING" } });
  assert.equal(sw.state.skipped, true);
});

test("messages from another origin are ignored", async () => {
  const sw = load({ files: served({ "packs/index.json": "{}" }) });
  sw.fire("message", { origin: "https://evil.test", data: { type: "SKIP_WAITING" } });
  assert.equal(sw.state.skipped, false);
  await sw.fire("message", {
    origin: "https://evil.test",
    data: { type: "CACHE_PACKS", paths: ["packs/index.json"] },
  }).waited;
  assert.equal(sw.caches.stores.get("flla-packs")?.size ?? 0, 0);
});
