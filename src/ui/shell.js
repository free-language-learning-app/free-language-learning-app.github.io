// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// The frame around every view (ARCHITECTURE §10): skip link, header with the app name, four tabs
// (Learn · Practice · Progress · More; bottom bar on phones, top bar on desktop), the install button
// (§13; hidden until ui/install.js knows a way to install) and <main>.
import { el } from "./dom.js";

const TABS = [
  { route: "learn", key: "nav.learn", icon: "🃏" },
  { route: "practice", key: "nav.practice", icon: "🎯" },
  { route: "progress", key: "nav.progress", icon: "📈" },
  { route: "more", key: "nav.more", icon: "☰" },
];
// Views without a tab of their own light up "More"; sub-routes light up their parent tab
const PARENT = { courses: "learn", quick: "learn", test: "learn", hard: "progress" };
const tabOf = (route) => PARENT[route] ?? (TABS.some((tab) => tab.route === route) ? route : "more");

// → { main, setActive(route) }
export function renderShell(root, { t, install }) {
  const links = TABS.map((tab) =>
    el(
      "a",
      { href: `#/${tab.route}`, class: "tab", dataset: { route: tab.route } },
      el("span", { class: "tab-icon", "aria-hidden": "true" }, tab.icon),
      el("span", { class: "tab-label" }, t(tab.key)),
      // Pending pack updates (§6), filled in by syncPackBadges() in app.js
      tab.route === "more"
        ? [
            el("span", {
              class: "tab-badge",
              hidden: true,
              "aria-hidden": "true",
              dataset: { packUpdates: "count" },
            }),
            el("span", { class: "visually-hidden", dataset: { packUpdates: "text" } }),
          ]
        : null,
    ),
  );
  const main = el("main", { id: "main", class: "main" });
  root.replaceChildren(
    el("a", { href: "#main", class: "skip-link", onclick: skipToMain }, t("nav.skip")),
    el(
      "header",
      { class: "topbar" },
      el(
        "a",
        { href: "#/learn", class: "brand" },
        el("img", { src: "icons/logo.svg", alt: "", width: 32, height: 32 }),
        el("span", {}, t("app.name")),
      ),
      el(
        "nav",
        { class: "tabbar", "aria-label": t("nav.label") },
        el(
          "ul",
          {},
          links.map((a) => el("li", {}, a)),
        ),
      ),
      el(
        "button",
        {
          type: "button",
          class: "button install-button",
          hidden: true,
          dataset: { install: "button" },
          onclick: install,
        },
        t("install.button"),
      ),
    ),
    main,
  );
  return {
    main,
    setActive(route) {
      const active = tabOf(route);
      for (const a of links) {
        if (a.dataset.route === active) a.setAttribute("aria-current", "page");
        else a.removeAttribute("aria-current");
      }
    },
  };
}

// "#main" would be read as a route by the hash router, so the skip link moves focus itself
function skipToMain(event) {
  event.preventDefault();
  document.getElementById("main")?.querySelector("h1")?.focus();
}
