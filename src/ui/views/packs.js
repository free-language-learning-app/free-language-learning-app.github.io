// Pack manager (#/packs, ARCHITECTURE §5.7, §6): the packs stored on this device with version, size and
// state; update, remove, "download everything for offline", and the autoUpdatePacks switch.
// What is stored comes from Cache Storage (ui/pack-store.js); the decisions from core/pack-store.js.
import { activeDesign } from "../../core/courses.js";
import { localized } from "../../core/i18n.js";
import {
  inventory,
  offlineFiles,
  packBytes,
  packKey,
  stalePaths,
  updateFiles,
} from "../../core/pack-store.js";
import { findPack } from "../../core/packs.js";
import { el } from "../dom.js";
import { cachedPaths, downloadFiles, removePaths } from "../pack-store.js";

const KINDS = {
  languages: "packs.kindLanguage",
  designs: "packs.kindDesign",
  ui: "packs.kindUi",
  addons: "packs.kindAddon",
};
const STATES = {
  current: "packs.offline",
  update: "packs.updateAvailable",
  needsApp: "course.needsUpdate",
  gone: "packs.gone",
};

// 1234 → "1 kB", 1234567 → "1.2 MB", in the UI language's number format
function formatBytes(bytes, locale) {
  const [unit, value, digits] =
    bytes >= 1e6 ? ["megabyte", bytes / 1e6, 1] : ["kilobyte", Math.max(bytes / 1e3, 1), 0];
  return new Intl.NumberFormat(locale, { style: "unit", unit, maximumFractionDigits: digits }).format(value);
}

// Keys of the packs the app shows right now: removing them would only make the app download them again
function packsInUse({ registry, locale, settings }) {
  const entries = [
    findPack(registry, "ui", "en"),
    findPack(registry, "ui", locale),
    findPack(registry, "design", activeDesign(registry, settings)) ?? findPack(registry, "design", "default"),
    settings.course ? findPack(registry, "language", settings.course.id) : null,
  ];
  return new Set(entries.filter(Boolean).map((e) => packKey(e.url)));
}

export function packsView(main, ctx) {
  const { t, locale, registry, appVersion, settings } = ctx;
  let alive = true;
  let busy = false;
  const status = el("p", { role: "status", class: "muted" });
  const actions = el("div", { class: "pack-actions" });
  const list = el("ul", { class: "list card", "aria-busy": "true" });
  const total = el("p", { class: "muted" });

  // Runs one change at a time; afterwards the list is read again from Cache Storage
  async function run(work) {
    if (busy) return;
    busy = true;
    for (const b of main.querySelectorAll("button")) b.disabled = true;
    status.textContent = "";
    try {
      await work();
      status.textContent = t("packs.done");
    } catch (error) {
      console.warn("packs:", error);
      status.textContent = t("packs.failed");
    }
    busy = false;
    if (alive) await refresh();
  }

  const progress = (done, count) => {
    status.textContent = t("packs.downloading", { done, total: count });
  };

  // "ready" also shows the update toast (app.js); only a failed check counts as an error here
  async function checkApp() {
    if (!["ready", "none"].includes(await ctx.checkForUpdate())) throw new Error("app update check failed");
  }

  async function download(files) {
    await downloadFiles(files, progress);
    // Older versions go as soon as their successors are stored
    await removePaths(stalePaths(registry, await cachedPaths(), appVersion));
  }

  function row(pack, inUse) {
    const { entry, state } = pack;
    const kind = KINDS[pack.key.split("/")[0]];
    const name = entry ? localized(entry.name, locale) : pack.key.split("/")[1];
    const details = [
      kind ? t(kind) : null,
      entry && state === "current" ? t("packs.version", { version: entry.version }) : null,
      entry && state === "current" ? formatBytes(packBytes(entry), locale) : null,
    ].filter(Boolean);
    const stateText = t(STATES[state], { version: entry?.version ?? "" });
    const remove = inUse
      ? el("span", { class: "muted pack-in-use" }, t("packs.inUse"))
      : el(
          "button",
          {
            type: "button",
            class: "button secondary",
            "aria-label": `${t("packs.remove")}: ${name}`,
            onclick: () => run(() => removePaths(pack.paths)),
          },
          t("packs.remove"),
        );
    return el(
      "li",
      { class: "row pack-row" },
      el(
        "div",
        { class: "pack-text" },
        el("span", { class: "pack-name" }, name),
        // Each detail stays on one line ("287 kB" never splits); the list wraps between them
        el(
          "span",
          { class: "muted pack-details" },
          details.flatMap((d, i) => (i ? [" · ", el("span", {}, d)] : [el("span", {}, d)])),
        ),
        el("span", { class: `pack-state pack-${state}` }, stateText),
      ),
      remove,
    );
  }

  async function refresh() {
    const paths = await cachedPaths();
    if (!alive) return;
    const rows = inventory(registry, paths, appVersion);
    const inUse = packsInUse(ctx);
    list.replaceChildren(
      ...(rows.length
        ? rows.map((r) => row(r, inUse.has(r.key)))
        : [el("li", { class: "row muted" }, t("packs.none"))]),
    );
    list.removeAttribute("aria-busy");
    const stored = rows.filter((r) => r.state === "current").reduce((sum, r) => sum + packBytes(r.entry), 0);
    total.textContent = t("packs.storage", { size: formatBytes(stored, locale) });

    const updates = updateFiles(rows, paths);
    const updateCount = rows.filter((r) => r.state === "update").length;
    const missing = offlineFiles(registry, paths, appVersion);
    const missingBytes = missing.reduce((sum, f) => sum + (f.bytes ?? 0), 0);
    const buttons = [
      updateCount
        ? el(
            "button",
            { type: "button", class: "button", onclick: () => run(() => download(updates)) },
            t("packs.updateAll", { count: updateCount }),
          )
        : null,
      missing.length
        ? el(
            "button",
            { type: "button", class: "button secondary", onclick: () => run(() => download(missing)) },
            t("packs.downloadAll", { size: formatBytes(missingBytes, locale) }),
          )
        : el("p", { class: "muted" }, t("packs.allOffline")),
      rows.some((r) => r.state === "needsApp")
        ? el(
            "button",
            { type: "button", class: "button secondary", onclick: () => run(checkApp) },
            t("about.checkUpdates"),
          )
        : null,
    ];
    actions.replaceChildren(...buttons.filter(Boolean));
  }

  const auto = el(
    "label",
    { class: "choice" },
    el("input", {
      type: "checkbox",
      checked: settings.autoUpdatePacks,
      onchange: (e) => ctx.update({ autoUpdatePacks: e.target.checked }),
    }),
    el("span", {}, t("packs.autoUpdate")),
  );

  main.append(
    el(
      "a",
      { href: "#/more", class: "back" },
      el("span", { class: "back-arrow", "aria-hidden": "true" }, "←"),
      t("nav.back"),
    ),
    el("h1", { tabindex: -1 }, t("packs.title")),
    el("p", {}, t("packs.intro")),
    list,
    el("div", { class: "card stack" }, total, actions, auto, status),
  );
  refresh().catch((error) => {
    console.warn("packs:", error);
    status.textContent = t("packs.failed");
  });
  return () => {
    alive = false;
  };
}
