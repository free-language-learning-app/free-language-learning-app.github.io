// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Service worker (ARCHITECTURE §6, §12): precaches the complete app shell while it installs, then answers
// shell files from the cache and packs from Cache Storage `flla-packs`. Every other request goes to the
// network untouched (D19: the origin is shared by the whole org). A new version waits until the page
// asks it to take over (update toast), so the app never reloads in the middle of an exercise.
// Classic script, no imports: module service workers are not supported everywhere yet.

const VERSION = "dev"; // @build:version
const PRECACHE = []; // @build:precache

const SHELL_PREFIX = "flla-shell-";
const SHELL_CACHE = `${SHELL_PREFIX}${VERSION}`;
const PACK_CACHE = "flla-packs";
const REGISTRY = "packs/index.json";
// Compiled pack files carry the first 8 hex of their SHA-256 in the name: packs/<kind>/<id>-<sha8>.json and
// their assets packs/<kind>/<id>/<name>-<sha8>.svg|woff2|json (§5.6; json: translation files, D53)
const PACK_FILE =
  /^packs\/[a-z]+\/(?:[a-z0-9-]+-([0-9a-f]{8})\.json|[a-z0-9-]+\/[a-z0-9-]+-([0-9a-f]{8})\.(?:svg|woff2|json))$/;

const scope = () => new URL(self.registration.scope);
const shellUrls = new Set(PRECACHE.map((entry) => entry.url));

const hex = (buffer) => [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, "0")).join("");
const digest = async (response) => hex(await crypto.subtle.digest("SHA-256", await response.arrayBuffer()));

// Path relative to the scope ("index.html", "packs/ui/en-1a2b3c4d.json"), or null outside of it
function relativePath(url) {
  const base = scope();
  const target = new URL(url);
  if (target.origin !== base.origin || !target.pathname.startsWith(base.pathname)) return null;
  return decodeURIComponent(target.pathname.slice(base.pathname.length));
}

// Install: all or nothing. Pages keeps only the newest deploy, so a 404 or a wrong hash (a deploy
// happened meanwhile) fails the install; the next update check tries again.
async function precache() {
  const cache = await caches.open(SHELL_CACHE);
  await Promise.all(
    PRECACHE.map(async ({ url, sha256 }) => {
      const response = await fetch(new Request(new URL(url, scope()), { cache: "reload" }));
      if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
      if ((await digest(response.clone())) !== sha256) throw new Error(`${url}: SHA-256 mismatch`);
      await cache.put(new URL(url, scope()), response);
    }),
  );
}

async function removeOldShells() {
  const names = await caches.keys();
  await Promise.all(
    names.filter((n) => n.startsWith(SHELL_PREFIX) && n !== SHELL_CACHE).map((n) => caches.delete(n)),
  );
}

async function fromShell(path) {
  const cache = await caches.open(SHELL_CACHE);
  return (await cache.match(new URL(path, scope()))) ?? fetch(new URL(path, scope()));
}

// A pack file is stored only when its bytes match the hash in its name; the page checks the full hash.
async function storePack(path, response) {
  const match = PACK_FILE.exec(path);
  if (!response.ok || !match) return false;
  if (!(await digest(response.clone())).startsWith(match[1] ?? match[2])) return false;
  await (await caches.open(PACK_CACHE)).put(new URL(path, scope()), response);
  return true;
}

// Hashed pack files never change: cache first
async function packFile(request, path) {
  const cached = await (await caches.open(PACK_CACHE)).match(request.url);
  if (cached) return cached;
  const response = await fetch(request);
  await storePack(path, response.clone());
  return response;
}

// The registry changes with every release: network first, the stored copy only offline
async function registry(request) {
  const cache = await caches.open(PACK_CACHE);
  try {
    const response = await fetch(request);
    if (response.ok) await cache.put(request.url, response.clone());
    return response;
  } catch (error) {
    const cached = await cache.match(request.url);
    if (cached) return cached;
    throw error;
  }
}

// Packs the page loaded before this worker controlled it (first visit), so they work offline too
async function cachePacks(paths) {
  const cache = await caches.open(PACK_CACHE);
  for (const path of paths) {
    if (typeof path !== "string" || !(path === REGISTRY || PACK_FILE.test(path))) continue;
    const url = new URL(path, scope());
    if (path !== REGISTRY && (await cache.match(url))) continue;
    try {
      const response = await fetch(new Request(url, { cache: "no-cache" }));
      if (path === REGISTRY) {
        if (response.ok) await cache.put(url, response);
      } else await storePack(path, response);
    } catch {
      // offline right now: the next start sends the list again
    }
  }
}

// → a Promise<Response> for the requests this worker answers, null for everything else
function route(request) {
  if (request.method !== "GET") return null;
  const path = relativePath(request.url);
  if (path === null) return null;
  if (VERSION !== "dev") {
    if (request.mode === "navigate" && (path === "" || path === "index.html")) return fromShell("index.html");
    if (shellUrls.has(path)) return fromShell(path);
  }
  if (path === REGISTRY) return registry(request);
  if (PACK_FILE.test(path)) return packFile(request, path);
  return null;
}

self.addEventListener("install", (event) => event.waitUntil(precache()));

self.addEventListener("activate", (event) =>
  event.waitUntil(removeOldShells().then(() => self.clients.claim())),
);

self.addEventListener("fetch", (event) => {
  const response = route(event.request);
  if (response) event.respondWith(response);
});

self.addEventListener("message", (event) => {
  // Only pages of this app may steer the worker (CodeQL js/missing-origin-check)
  if (event.origin !== self.location.origin) return;
  const data = event.data ?? {};
  if (data.type === "SKIP_WAITING") self.skipWaiting();
  else if (data.type === "CACHE_PACKS" && Array.isArray(data.paths)) event.waitUntil(cachePacks(data.paths));
});
