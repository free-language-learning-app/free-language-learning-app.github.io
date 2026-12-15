// Static file serving for the dev server: request URL → safe relative path, content types, headers.
// Pure functions, so path handling (the security-relevant part) is unit-tested.

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".yaml": "text/yaml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
};

// Request URL ("/ui/app.js?v=1") → path relative to the served folder ("ui/app.js"), or null if the
// request must be refused. Works on segments instead of URL resolution, because "//host/x" would
// otherwise parse as another host. Dot segments are refused outright: they are either traversal
// ("..") or files that should not be served (".DS_Store", ".env").
export function resolvePath(url) {
  const raw = String(url).split(/[?#]/, 1)[0];
  if (!raw.startsWith("/")) return null;
  let decoded;
  try {
    decoded = decodeURIComponent(raw);
  } catch {
    return null; // malformed escape like "%E0%A4%A"
  }
  if (decoded.includes("\0") || decoded.includes("\\")) return null;
  const segments = decoded.split("/").filter((s) => s !== "");
  if (segments.some((s) => s.startsWith("."))) return null;
  if (segments.length === 0 || decoded.endsWith("/")) segments.push("index.html");
  return segments.join("/");
}

export function contentType(file) {
  const dot = file.lastIndexOf(".");
  return (dot === -1 ? undefined : TYPES[file.slice(dot).toLowerCase()]) ?? "application/octet-stream";
}

// "no-store" makes every reload fetch the current file, so edits show up without clearing caches.
export function devHeaders(type) {
  return { "Content-Type": type, "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" };
}
