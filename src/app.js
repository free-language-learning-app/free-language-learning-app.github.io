// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Entry point: load the registry, the UI pack (+ en as fallback) and the design, then draw the shell and
// start the router (ARCHITECTURE §5.7, §10, §11). Settings are kept in IndexedDB (§7).

import { checkBackupReminder, restoreBackup } from "./core/backup.js";
import { activeDesign } from "./core/courses.js";
import { designAssets, designFitsCourse, designPhrases, designTextsFor, fontWeight } from "./core/design.js";
import { eraseLearnerData, requestPersistence } from "./core/device-data.js";
import { createTranslator, localized, pickLocale } from "./core/i18n.js";
import { matchLegacyWords, mergeLegacyProgress } from "./core/legacy-import.js";
import { packsInUse, updateNotes } from "./core/pack-store.js";
import { findPack, isCompatible, packsOfKind } from "./core/packs.js";
import { DEFAULT_SETTINGS, loadSettings, saveSettings } from "./core/settings.js";
import { openIdbStorage } from "./core/storage/idb.js";
import { createMemoryStorage } from "./core/storage/memory.js";
import { migrateStorage } from "./core/storage/migrate.js";
import { detectInstall, listenForInstall, startInstall, syncInstallControls } from "./ui/install.js";
import { pendingUpdates, updatePacks } from "./ui/pack-store.js";
import { IntegrityError, loadAsset, loadCourse, loadPack, loadRegistry } from "./ui/packs.js";
import { applyUpdate, cachePacks, checkForUpdate, registerServiceWorker } from "./ui/pwa.js";
import { startRouter } from "./ui/router.js";
import { renderShell } from "./ui/shell.js";
import { applyDesign, applyTheme, setDesignFont } from "./ui/theme.js";
import { hidePackToast, showBackupToast, showPackToast, showUpdateToast } from "./ui/toast.js";
import { routes } from "./ui/views/index.js";

const settings = { ...DEFAULT_SETTINGS };
let storage = null;
let state = null; // { registry, config, en, ui, design, assets }
let activeFont = null; // url of the design font in document.fonts
let stopRouter = () => {};
let updateReady = false;
let currentT = null; // translator of the current render, for the toast
let currentLocale = "en";
let packUpdates = 0; // installed packs with an update waiting (autoUpdatePacks off): the badge (§6)
let packNotes = null; // registry entries of the packs the background update brought, until the toast closes

// The running app's version: stamped into app.config.json by the build (precached with the shell), so an
// old app with a newer registry online still knows it is old (§6). The dev server has no stamp.
const appVersionOf = (config, registry) => config.version ?? registry.app.version;

async function load(registry, config) {
  const app = appVersionOf(config, registry);
  const uiIds = packsOfKind(registry, "ui")
    .filter((p) => isCompatible(p, app))
    .map((p) => p.id);
  // A saved locale whose pack is gone (or incompatible) falls back to the browser languages
  const locale = uiIds.includes(settings.uiLocale)
    ? settings.uiLocale
    : pickLocale(navigator.languages ?? [navigator.language], uiIds);
  const enEntry = findPack(registry, "ui", "en");
  if (!enEntry) throw new Error("registry has no ui/en");
  const uiEntry = findPack(registry, "ui", locale) ?? enEntry;
  // The learner's own design, else the course's (its language pack's `design`); without either, or with
  // a missing design, the app's own default design stays
  const designEntry =
    findPack(registry, "design", activeDesign(registry, settings)) ?? findPack(registry, "design", "default");
  const [en, ui, design] = await Promise.all([
    loadPack(enEntry),
    loadPack(uiEntry),
    designEntry ? loadPack(designEntry) : null,
  ]);
  const assets = designAssets(design, designEntry);
  // The service worker keeps what the page loaded before it took control (first visit, §5.7);
  // the mascot comes through <img>, the font through loadDesignFont()
  cachePacks([
    "packs/index.json",
    ...[enEntry, uiEntry, designEntry, assets.mascot].filter(Boolean).map((e) => `packs/${e.url}`),
  ]);
  return { registry, config, en, ui, design, assets };
}

function render({ focusHeading = false } = {}) {
  stopRouter();
  const { registry, config, en, ui, design, assets } = state;
  const locale = ui.id;
  const t = createTranslator({ locale, strings: ui.strings, fallback: en.strings });
  document.documentElement.lang = locale;
  document.documentElement.dir = ui.direction === "rtl" ? "rtl" : "ltr";
  document.title = t("app.name");
  if (design) applyDesign(design.tokens, { font: activeFont !== null && activeFont === assets.font?.url });
  applyTheme(settings.theme);
  const ctx = {
    t,
    locale,
    registry,
    config,
    appVersion: appVersionOf(config, registry),
    // Getters: a course change with the same design does not re-render, and the texts depend on the
    // course (D91)
    get designTexts() {
      return designTextsFor(design, locale, designFitsCourse(design, settings.course?.id));
    },
    // Lines for right / wrong answers (D58) and for streaks and comebacks in a round (D84);
    // empty → cheers, then the UI pack's feedback.* line
    get phrases() {
      const fits = designFitsCourse(design, settings.course?.id);
      return Object.fromEntries(
        ["cheers", "comfort", "streak", "comeback"].map((kind) => [
          kind,
          designPhrases(design, locale, kind, fits),
        ]),
      );
    },
    // Symbols that rain down when a learning session ends; none → no confetti
    confetti: design?.confetti ?? [],
    // Symbols for the sticker album (D69); none → each topic's own emoji
    stickers: design?.stickers ?? [],
    // Without a mascot (the default design) the slot shows the logo's speech-bubble card (§5.4)
    mascot: assets.mascot ? `packs/${assets.mascot.url}` : "icons/logo.svg",
    settings,
    storage,
    // After the first finished learning session (§7); asks at most once
    persist: () => requestPersistence(storage, navigator.storage, new Date()),
    update,
    checkForUpdate: async () => {
      const result = await checkForUpdate();
      if (result === "ready") onUpdateReady();
      return result;
    },
    setPackUpdates,
    install: () => startInstall({ t, onConfirmed: () => update({ installed: true }) }),
    eraseAll,
    restoreBackup: restoreAll,
    importLegacy: {
      courseName: (packId) => {
        const entry = findPack(registry, "language", packId);
        return entry ? localized(entry.name, locale) : null;
      },
      run: importLegacy,
    },
    focusHeading,
  };
  const { main, setActive } = renderShell(document.getElementById("app"), ctx);
  // Each view may bring install controls, so they are synced after every route
  stopRouter = startRouter(main, ctx, routes, (route) => {
    setActive(route);
    syncInstallControls();
    syncPackBadges();
  });
  currentT = t;
  currentLocale = locale;
  syncPackBadges();
  if (updateReady) showUpdateToast({ t, onReload: applyUpdate });
  if (packNotes) showPackNotes();
}

// The badges on "More" and on its packs row, without a re-render (the learner may be mid-exercise)
function syncPackBadges() {
  const count = settings.autoUpdatePacks ? 0 : packUpdates;
  const text = count && currentT ? currentT("packs.updates", { count }) : "";
  for (const node of document.querySelectorAll("[data-pack-updates]")) {
    node.textContent = node.dataset.packUpdates === "count" ? String(count) : text;
    if (node.classList.contains("visually-hidden")) continue;
    node.hidden = count === 0;
  }
}

// The packs view reports the count after each change; at start it comes from Cache Storage
function setPackUpdates(count) {
  packUpdates = count;
  syncPackBadges();
}

async function refreshPackUpdates() {
  const { registry, config, ui } = state;
  try {
    const inUse = packsInUse(registry, ui.id, settings);
    setPackUpdates(await pendingUpdates(registry, appVersionOf(config, registry), inUse));
  } catch (error) {
    console.warn("pack updates:", error);
  }
}

// The registry `changes` of the packs the background update brought (§6); like the app toast it
// follows the UI language and never re-renders the view
function showPackNotes() {
  const notes = updateNotes(packNotes, currentLocale);
  if (!notes.length || !currentT) return;
  showPackToast({
    t: currentT,
    notes,
    onClose: () => {
      packNotes = null;
      hidePackToast();
    },
  });
}

// The design font loads after the first render and never holds up the app (§15). A font that fails its
// hash or does not parse leaves the system font in place.
async function loadDesignFont() {
  const wanted = state;
  const font = wanted.assets.font;
  if ((font?.url ?? null) === activeFont) return;
  let usable = false;
  try {
    const buffer = font ? await loadAsset(font) : null;
    if (state !== wanted) return; // another design or language came meanwhile; its own call follows
    usable = await setDesignFont(buffer, { weight: fontWeight(wanted.design) });
    if (font) cachePacks([`packs/${font.url}`]);
  } catch (error) {
    console.warn("design font:", error);
    await setDesignFont(null);
  }
  activeFont = usable ? font.url : null;
  if (state === wanted && wanted.design) applyDesign(wanted.design.tokens, { font: usable });
}

// A new app version waits; the toast (in the current UI language) lets the learner reload (§6)
function onUpdateReady() {
  updateReady = true;
  // Only the toast changes: a re-render would throw the learner out of the current view
  if (currentT) showUpdateToast({ t: currentT, onReload: applyUpdate });
}

async function update(patch) {
  const designOf = () => activeDesign(state.registry, settings);
  const before = designOf();
  const localeChanged = Object.hasOwn(patch, "uiLocale") && patch.uiLocale !== settings.uiLocale;
  Object.assign(settings, patch);
  if (Object.hasOwn(patch, "autoUpdatePacks")) syncPackBadges();
  // A new course or design choice reloads only when another design results; the view itself shows the course
  const reload = localeChanged || designOf() !== before;
  // Saving must not block the UI; a failed write only costs the setting after a restart
  saveSettings(storage, settings).catch((error) => console.warn("storage:", error));
  if (!reload) return applyTheme(settings.theme); // theme only: CSS does the rest, focus stays
  try {
    state = await load(state.registry, state.config);
    render({ focusHeading: true });
    loadDesignFont();
  } catch (error) {
    fatal(error);
  }
}

// Settings → import: the reload starts from the restored settings and progress
async function restoreAll(backup) {
  await restoreBackup(storage, backup);
  location.reload();
}

// Settings → import of a ¡Vamos!/Cheerio! progress file (D56). The old apps taught from German, so the
// German course of the pack is the one that holds their words. The chosen course stays: switching it
// here could change the design and re-render, and the learner would miss the result.
async function importLegacy(legacy) {
  const entry = findPack(state.registry, "language", legacy.packId);
  if (!entry) throw new Error(`legacy import: no language pack ${legacy.packId}`);
  const now = new Date();
  const { progress, matched, total } = matchLegacyWords(legacy, await loadCourse(entry, "de"), now);
  await mergeLegacyProgress(storage, { packId: legacy.packId, level: legacy.level, progress }, now);
  return { matched, total };
}

// Settings → "Delete all my data" (§7). The reload starts from defaults, as on a first visit.
async function eraseAll() {
  await eraseLearnerData(storage, globalThis.caches);
  location.reload();
}

function fatal(error) {
  console.error(error);
  document.getElementById("boot-error")?.removeAttribute("hidden");
}

// Without IndexedDB (blocked, some private modes) the app still runs and forgets on close
async function openStorage() {
  let idb;
  try {
    idb = await openIdbStorage(globalThis.indexedDB);
  } catch (error) {
    console.warn("storage: IndexedDB unavailable, settings are not kept:", error);
    return createMemoryStorage();
  }
  try {
    const { newer } = await migrateStorage(idb);
    if (newer) console.warn("storage: data was written by a newer app version");
    return idb;
  } catch (error) {
    // Half-migrated data must not be written over by code that expects the new shape. Leave it as it is
    // (steps are idempotent, the next start tries again) and run this session in memory.
    console.error("storage: migration failed, this session is not kept:", error);
    idb.close();
    return createMemoryStorage();
  }
}

async function boot() {
  storage = await openStorage();
  Object.assign(settings, await loadSettings(storage).catch(() => DEFAULT_SETTINGS));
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
  // Hides the install button where the app turns out to be installed already (§13)
  detectInstall({ onInstalled: () => update({ installed: true }) });
  loadDesignFont();
  remindBackup();
  if (settings.autoUpdatePacks) autoUpdatePacks();
  else refreshPackUpdates();
}

// A reminder at start, no more often than every 30 days (§7); a failed check only costs the reminder
async function remindBackup() {
  try {
    if (await checkBackupReminder(storage, new Date()))
      showBackupToast({ t: currentT, onOpen: () => (location.hash = "#/settings") });
  } catch (error) {
    console.warn("backup reminder:", error);
  }
}

// Background pack update at start (§6). The packs on screen already come from the fresh registry; this
// brings the other installed ones (another course) up to date and clears old versions. A pack that needs
// a newer app starts the app update check, which installs the new app; after the reload it fits.
async function autoUpdatePacks() {
  const { registry, config } = state;
  try {
    const { entries, needsApp } = await updatePacks(registry, appVersionOf(config, registry));
    if (entries.length) {
      packNotes = entries;
      showPackNotes();
    }
    if (needsApp > 0) {
      const result = await checkForUpdate();
      if (result === "ready") onUpdateReady();
    }
  } catch (error) {
    console.warn("pack update:", error);
  }
}

// Synchronously, before boot() waits for storage: beforeinstallprompt may fire early (§13)
listenForInstall({
  isInstalled: () => settings.installed,
  onInstalled: () => update({ installed: true }),
  // Before boot has the state, only the button counts (installMethod prefers the prompt); the stale
  // flag is cleared at a later start
  onUninstalled: () => state && update({ installed: false }),
});
boot().catch(fatal);
registerServiceWorker({ onUpdateReady }).catch((error) => console.warn("service worker:", error));
