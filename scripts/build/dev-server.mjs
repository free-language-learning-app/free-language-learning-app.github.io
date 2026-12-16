#!/usr/bin/env node
// dev-server – local web server for development. Serves src/ with caching off ("no-store"), so every
// reload shows the current files (network first, like ¡Vamos!). Listens on 127.0.0.1 only, unless
// --host says otherwise. No dependencies. /packs/… is compiled from packs/ on every request
// (compile-packs.mjs), so pack edits show up on reload. Logs only failed requests.
//
// Usage:   npm run dev [-- --port <n>] [-- --host <addr>] [-- --root <folder>]   (or PORT=<n>)
//          --port  default 8080; 0 = any free port
//          --host  default 127.0.0.1; 0.0.0.0 makes it visible in the local network
//          --root  folder to serve, relative to the repo root (default src; _site previews a build)
// Example: npm run dev -- --port 0
// Used by: npm run dev (skills new-pack, frontend)
import { createReadStream, existsSync } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import { join, relative, resolve, sep } from "node:path";
import { parseArgs } from "node:util";
import { fail, helpFrom, repoRoot } from "../lib/cli.mjs";
import { contentType, devHeaders, resolvePath } from "../lib/serve.mjs";
import { compileAll } from "./compile-packs.mjs";

helpFrom(import.meta.url);
let values;
try {
  ({ values } = parseArgs({
    options: {
      port: { type: "string", default: process.env.PORT ?? "8080" },
      host: { type: "string", default: "127.0.0.1" },
      root: { type: "string", default: "src" },
    },
  }));
} catch (error) {
  fail(`${error.message} – see --help`);
}

const port = Number(values.port);
if (!Number.isInteger(port) || port < 0 || port > 65535) fail(`invalid port "${values.port}"`);
const root = resolve(repoRoot, values.root);
const rootInfo = await stat(root).catch(() => null);
if (!rootInfo?.isDirectory()) fail(`folder not found: ${values.root}`);

// A built site (--root _site) has its packs already; only a source tree needs them compiled
const compilePacks = !existsSync(join(root, "packs"));

function send(res, status, text, headers = {}) {
  res.writeHead(status, { ...devHeaders("text/plain; charset=utf-8"), ...headers });
  res.end(text);
}

async function handle(req, res) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    return send(res, 405, "Method not allowed", { Allow: "GET, HEAD" });
  }
  const path = resolvePath(req.url);
  // Packs are compiled on every request (cheap, always current), like the build does (§5.6)
  if (compilePacks && path?.startsWith("packs/")) {
    let data;
    try {
      data = compileAll().files.get(path);
    } catch (error) {
      // The message stays in the terminal: echoing it into the response would reflect request data
      console.error(`Pack compile failed: ${error.message}`);
      return send(res, 500, "Pack compile failed – see the dev server terminal");
    }
    if (!data) return send(res, 404, "Not found");
    res.writeHead(200, { ...devHeaders(contentType(path)), "Content-Length": data.length });
    return res.end(req.method === "HEAD" ? undefined : data);
  }
  const file = path === null ? null : join(root, path);
  // Second guard besides resolvePath: the joined path must stay inside the served folder.
  if (file === null || !file.startsWith(root + sep)) return send(res, 400, "Bad request");
  const info = await stat(file).catch(() => null);
  if (info?.isDirectory()) {
    // Relative URLs inside a folder only resolve correctly with the trailing slash.
    const location = `/${path.split("/").map(encodeURIComponent).join("/")}/`;
    return send(res, 301, "", { Location: location });
  }
  if (!info?.isFile()) return send(res, 404, "Not found");
  res.writeHead(200, { ...devHeaders(contentType(file)), "Content-Length": info.size });
  if (req.method === "HEAD") return res.end();
  createReadStream(file)
    .on("error", () => res.destroy())
    .pipe(res);
}

const server = createServer((req, res) => {
  handle(req, res)
    .catch(() => {
      if (!res.headersSent) send(res, 500, "Internal error");
      else res.destroy();
    })
    .finally(() => {
      if (res.statusCode >= 400)
        // Method and URL both come from the client: strip line breaks and control characters from the
        // whole entry so a request cannot forge log lines (CodeQL js/log-injection)
        console.log(
          `${res.statusCode} ${req.method} ${req.url}`.replace(/\n|\r/g, "?").replace(/\p{Cc}/gu, "?"),
        );
    });
});

server.on("error", (error) => {
  fail(error.code === "EADDRINUSE" ? `port ${port} is in use – try --port 0` : error.message);
});

server.listen(port, values.host, () => {
  const { port: actual } = server.address();
  const shown = values.host === "127.0.0.1" ? "localhost" : values.host;
  console.log(
    `Serving ${relative(repoRoot, root) || "."}/ at http://${shown}:${actual}/ (no cache) – Ctrl+C stops`,
  );
  if (!["127.0.0.1", "localhost", "::1"].includes(values.host)) {
    console.log("! Reachable from the local network. Service workers only run on localhost or HTTPS.");
  }
});
