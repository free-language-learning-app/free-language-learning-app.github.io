#!/usr/bin/env node
// e2e-design – checks the design choice in Settings and the design font path (ARCHITECTURE §5.4) in
// headless Chrome: Settings → Design → a design with a font; the font bytes come through loadAsset
// (SHA-256 against the registry) and are registered as FontFace "flla-design" with the pack's weight
// range; Chrome really draws the heading with it (CDP CSS.getPlatformFontsForNode); the choice survives
// a reload; "Match the course" removes the font again. First, the font file is answered with wrong bytes
// (CDP Fetch): the hash check must reject it and the system font must stay.
//
// Usage:   node scripts/agent/e2e-design.mjs [--design es] [--family Nunito] [--port 8769] [--root src]
// Env:     CHROME=/path/to/browser if none is found automatically.
// Used by: skills frontend, new-pack (design packs with a font), review
import { parseArgs } from "node:util";
import { findBrowser } from "../lib/browser.mjs";
import { cdp, jsLiteral, launchChrome, sleep, startDevServer, until } from "../lib/cdp.mjs";
import { fail, helpFrom } from "../lib/cli.mjs";

helpFrom(import.meta.url);
const { values } = parseArgs({
  options: {
    design: { type: "string", default: "es" },
    family: { type: "string", default: "Nunito" },
    port: { type: "string", default: "8769" },
    root: { type: "string", default: "src" },
  },
});
const browser = findBrowser();
if (!browser) fail("no Chrome/Chromium/Edge found – set CHROME=/path/to/browser");
const port = Number(values.port);
const origin = `http://127.0.0.1:${port}`;
const { design, family } = values;

const debugPort = port + 100;
const chrome = launchChrome(browser, { debugPort });
let server;
const failures = [];
const check = (label, ok, detail = "") => {
  console.log(`${ok ? "✓" : "✗"} ${label}${detail ? `: ${detail}` : ""}`);
  if (!ok) failures.push(label);
};

try {
  server = await startDevServer(values.root, port);
  const page = await cdp(debugPort);
  const { send, evaluate } = page;
  await send("DOM.enable");
  await send("CSS.enable");
  await send("Page.addScriptToEvaluateOnNewDocument", {
    source: `Object.defineProperty(navigator, "languages", { get: () => ["en"] });`,
  });

  const open = async () => {
    // Via about:blank: the same url with only a hash would not load the page again
    await send("Page.navigate", { url: "about:blank" });
    await send("Page.navigate", { url: `${origin}/#/settings` });
    if (!(await until(() => evaluate(`!!document.querySelector("#design option")`))))
      throw new Error("no #design select");
  };
  const choose = (value) =>
    evaluate(`(() => { const s = document.querySelector("#design"); s.value = ${jsLiteral(value)};
      s.dispatchEvent(new Event("change", { bubbles: true })); })()`);
  // The design face in document.fonts: { status, weight } or null
  const face = () =>
    evaluate(`(() => { const f = [...document.fonts].find((f) => f.family.replace(/"/g, "") === "flla-design");
      return f ? { status: f.status, weight: f.weight } : null; })()`);
  // Fonts Chrome really used for the main heading (names from the font files)
  const drawnWith = async () => {
    const { root } = (await send("DOM.getDocument", { depth: 0 })).result;
    const { nodeId } = (await send("DOM.querySelector", { nodeId: root.nodeId, selector: "main h1" })).result;
    if (!nodeId) return [];
    const fonts = (await send("CSS.getPlatformFontsForNode", { nodeId })).result?.fonts ?? [];
    return fonts.map((f) => f.familyName);
  };
  const fontUrls = () =>
    evaluate(`performance.getEntriesByType("resource").map((e) => new URL(e.name).pathname)
      .filter((p) => p.endsWith(".woff2"))`);
  const fontUrl = new RegExp(`^/packs/designs/${design}/[a-z0-9-]+-[0-9a-f]{8}\\.woff2$`);

  // 1. Wrong font bytes: the hash check rejects them, the system font stays
  // The service worker would fetch the font itself, out of reach of the page's Fetch domain
  await send("Network.setBypassServiceWorker", { bypass: true });
  await send("Fetch.enable", { patterns: [{ urlPattern: "*.woff2", requestStage: "Response" }] });
  let tampered = 0;
  await open();
  const options = await evaluate(`[...document.querySelectorAll("#design option")].map((o) => o.value)`);
  check(
    "select lists course choice + designs",
    options[0] === "" && options.includes(design),
    options.join(", "),
  );
  // Every paused font response is replaced by bytes that cannot match the registry hash
  page.on("Fetch.requestPaused", ({ requestId }) => {
    tampered += 1;
    send("Fetch.fulfillRequest", {
      requestId,
      responseCode: 200,
      responseHeaders: [{ name: "Content-Type", value: "font/woff2" }],
      body: Buffer.from("not a font").toString("base64"),
    });
  });
  await choose(design);
  await until(async () => tampered > 0, 5000);
  await sleep(500);
  check("tampered font was requested", tampered > 0);
  check("tampered font is not registered", (await face()) === null, JSON.stringify(await face()));
  check(
    "tampered font: heading keeps the system font",
    !(await drawnWith()).some((n) => n.startsWith(family)),
    (await drawnWith()).join(", "),
  );
  page.on("Fetch.requestPaused", null);
  await send("Fetch.disable");
  await send("Network.setBypassServiceWorker", { bypass: false });
  page.problems.length = 0; // the expected "design font: IntegrityError" warning

  // 2. The real font after a reload: the choice was saved, the font loads and draws
  await open();
  const loaded = await until(async () => (await face())?.status === "loaded", 8000);
  const f = await face();
  check("design kept across reload", (await evaluate(`document.querySelector("#design").value`)) === design);
  check("font registered and loaded", !!loaded, JSON.stringify(f));
  check("font has its weight range", f?.weight && f.weight !== "normal", f?.weight);
  const urls = await fontUrls();
  check(
    "font came from its hashed pack url",
    urls.some((u) => fontUrl.test(u)),
    urls.join(", "),
  );
  check(
    "--font leads with the design font",
    (await evaluate(`getComputedStyle(document.body).fontFamily`)).includes("flla-design"),
  );
  const drawn = await drawnWith();
  check(
    `heading drawn with ${family}`,
    drawn.some((n) => n.startsWith(family)),
    drawn.join(", "),
  );
  check(
    "weight 700 is inside the face's range",
    await evaluate(`document.fonts.check('700 16px "flla-design"')`),
  );

  // 2b. The chosen design's level names only in a course it was made for (`for`, D91): Sol's
  // "Hola" as A1 belongs to Spanish, not to French
  const levelNames = async (name) => {
    await send("Page.navigate", { url: "about:blank" });
    await send("Page.navigate", { url: `${origin}/#/courses` });
    await until(() => evaluate(`!!document.querySelector(".course-row")`));
    await evaluate(`[...document.querySelectorAll(".course-row")]
      .find((b) => b.querySelector(".course-name")?.textContent === ${jsLiteral(name)})?.click()`);
    await until(() => evaluate(`!!document.querySelector("#choose-level")`), 8000);
    return evaluate(
      `[...document.querySelectorAll("#choose-level ~ ul .course-details")].map((e) => e.textContent)`,
    );
  };
  const es = await levelNames("Spanish");
  check("design made for es: level names in the Spanish course", es.length > 0, es.join(", "));
  const fr = await levelNames("French");
  check("design made for es: no level names in the French course", fr.length === 0, fr.join(", "));
  // Last the French course: its own design is default, so step 3 still sees the font go
  await open();

  // 3. Back to the course's design (French: default) → the font goes away
  await choose("");
  await until(async () => (await face()) === null, 5000);
  check("course choice removes the design font", (await face()) === null);
  const after = await drawnWith();
  check("heading back on the system font", !after.some((n) => n.startsWith(family)), after.join(", "));

  if (page.problems.length) check("console clean", false, page.problems.slice(0, 3).join(" · "));
  page.close();
} catch (error) {
  check(error.message, false);
} finally {
  server?.kill();
  await chrome.close();
}
console.log(failures.length ? `${failures.length} failed` : "all design checks pass");
process.exit(failures.length ? 1 : 0);
