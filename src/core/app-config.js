// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Links from src/app.config.json (ARCHITECTURE §14): forks edit that file by hand, so every URL is checked
// here before it reaches an <a href>. Only plain https links pass; anything else is dropped, not shown.

// value → the normalized https URL, or null
export function httpsUrl(value) {
  if (typeof value !== "string") return null;
  let url;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" || url.username || url.password) return null;
  return url.href;
}

// config → [{ id, url }] for the donation links, in the order of the file ("paypal" …)
export function donateLinks(config) {
  const donate = config?.donate;
  if (!donate || typeof donate !== "object" || Array.isArray(donate)) return [];
  return Object.keys(donate)
    .map((id) => ({ id, url: httpsUrl(donate[id]) }))
    .filter((link) => link.url);
}

// config, "PRIVACY.md" → the file on the default branch of the repository, or null without one
export function repositoryFile(config, path) {
  const base = httpsUrl(config?.repository);
  if (!base) return null;
  return `${base.replace(/\/+$/, "")}/blob/main/${path}`;
}

// config, location.href → the link "Recommend the app" shares: the "homepage" from app.config.json, so a
// learner on a preview or a local copy still passes on the public app; else the page itself without its
// route (#/about) or query, which may hold state of this learner. Only http(s) pages; anything else → null.
export function shareUrl(config, pageUrl) {
  const home = httpsUrl(config?.homepage);
  if (home) return home;
  let url;
  try {
    url = new URL(pageUrl);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  return `${url.origin}${url.pathname}`;
}
