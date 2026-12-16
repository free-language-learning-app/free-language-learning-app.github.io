// Entry point: load the registry, the UI pack (+ en as fallback) and the design, then draw the shell and
// start the router (ARCHITECTURE §5.7, §10, §11). Settings live in memory until the storage layer
// (IndexedDB, §7) exists.
import { createTranslator, pickLocale } from "./core/i18n.js";
import { findPack, isCompatible, packsOfKind } from "./core/packs.js";
import { IntegrityError, loadPack, loadRegistry } from "./ui/packs.js";
import { applyUpdate, cachePacks, checkForUpdate, registerServiceWorker } from "./ui/pwa.js";
import { startRouter } from "./ui/router.js";
import { renderShell } from "./ui/shell.js";
import { applyDesign, applyTheme } from "./ui/theme.js";
import { showUpdateToast } from "./ui/toast.js";
import { routes } from "./ui/views/index.js";

const settings = { theme: "system", uiLocale: null, design: "default" };
let state = null; // { registry, config, en, ui, design }
let stopRouter = () => {};
let updateReady = false;
let currentT = null; // translator of the current render, for the toast

async function load(registry, config) {
  const app = registry.app.version;
  const uiIds = packsOfKind(registry, "ui")
    .filter((p) => isCompatible(p, app))
    .map((p) => p.id);
  const locale = settings.uiLocale ?? pickLocale(navigator.languages ?? [navigator.language], uiIds);
  const enEntry = findPack(registry, "ui", "en");
  if (!enEntry) throw new Error("registry has no ui/en");
  const uiEntry = findPack(registry, "ui", locale) ?? enEntry;
  const designEntry =
    findPack(registry, "design", settings.design) ?? findPack(registry, "design", "default");
  const [en, ui, design] = await Promise.all([
    loadPack(enEntry),
    loadPack(uiEntry),
    designEntry ? loadPack(designEntry) : null,
  ]);
  // The service worker keeps what the page loaded before it took control (first visit, §5.7)
  cachePacks([
    "packs/index.json",
    ...[enEntry, uiEntry, designEntry].filter(Boolean).map((e) => `packs/${e.url}`),
  ]);
  return { registry, config, en, ui, design };
}

function render({ focusHeading = false } = {}) {
  stopRouter();
  const { registry, config, en, ui, design } = state;
  const locale = ui.id;
  const t = createTranslator({ locale, strings: ui.strings, fallback: en.strings });
  document.documentElement.lang = locale;
  document.documentElement.dir = ui.direction === "rtl" ? "rtl" : "ltr";
  document.title = t("app.name");
  if (design) applyDesign(design.tokens);
  applyTheme(settings.theme);
  const ctx = {
    t,
    locale,
    registry,
    config,
    appVersion: registry.app.version,
    designTexts: design?.texts?.[locale] ?? design?.texts?.en ?? {},
    settings,
    update,
    checkForUpdate: async () => {
      const result = await checkForUpdate();
      if (result === "ready") onUpdateReady();
      return result;
    },
    focusHeading,
  };
  const { main, setActive } = renderShell(document.getElementById("app"), ctx);
  stopRouter = startRouter(main, ctx, routes, setActive);
  currentT = t;
  if (updateReady) showUpdateToast({ t, onReload: applyUpdate });
}

// A new app version waits; the toast (in the current UI language) lets the learner reload (§6)
function onUpdateReady() {
  updateReady = true;
  // Only the toast changes: a re-render would throw the learner out of the current view
  if (currentT) showUpdateToast({ t: currentT, onReload: applyUpdate });
}

async function update(patch) {
  const reload = ["uiLocale", "design"].some((k) => Object.hasOwn(patch, k) && patch[k] !== settings[k]);
  Object.assign(settings, patch);
  if (!reload) return applyTheme(settings.theme); // theme only: CSS does the rest, focus stays
  try {
    state = await load(state.registry, state.config);
    render({ focusHeading: true });
  } catch (error) {
    fatal(error);
  }
}

function fatal(error) {
  console.error(error);
  document.getElementById("boot-error")?.removeAttribute("hidden");
}

async function boot() {
  const configRes = await fetch("app.config.json");
  const config = configRes.ok ? await configRes.json() : {};
  try {
    state = await load(await loadRegistry(), config);
  } catch (error) {
    // A pack that fails its hash check may come from an old registry: fetch the registry once more (§5.7)
    if (!(error instanceof IntegrityError)) throw error;
    state = await load(await loadRegistry(), config);
  }
  render();
}

boot().catch(fatal);
registerServiceWorker({ onUpdateReady }).catch((error) => console.warn("service worker:", error));
