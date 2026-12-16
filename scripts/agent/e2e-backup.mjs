#!/usr/bin/env node
// e2e-backup – checks backup export/import and the backup reminder (ARCHITECTURE §7, D49) in headless
// Chrome: 25 learned words without a backup → the reminder toast at start; Settings → Export downloads
// flla-backup-<day>.json with the stores and no packs/meta; a wrong file shows an error and changes
// nothing; importing the exported file after other progress replaces it (after the confirm sheet) and
// the app reloads with the restored theme.
//
// Usage:   node scripts/agent/e2e-backup.mjs [--port 8771] [--root src]
// Env:     CHROME=/path/to/browser if none is found automatically.
// Used by: skills frontend, review
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { findBrowser } from "../lib/browser.mjs";
import { cdp, launchChrome, startDevServer, until } from "../lib/cdp.mjs";
import { fail, helpFrom, repoRoot } from "../lib/cli.mjs";

helpFrom(import.meta.url);
const { values } = parseArgs({
  options: { port: { type: "string", default: "8771" }, root: { type: "string", default: "src" } },
});
const browser = findBrowser();
if (!browser) fail("no Chrome/Chromium/Edge found – set CHROME=/path/to/browser");
const port = Number(values.port);
const origin = `http://127.0.0.1:${port}`;
const dir = join(repoRoot, "tmp", "e2e-backup");
rmSync(dir, { recursive: true, force: true });
mkdirSync(dir, { recursive: true });

const debugPort = port + 100;
const chrome = launchChrome(browser, { debugPort });
let server;
const failures = [];
const check = (label, ok, detail = "") => {
  console.log(`${ok ? "✓" : "✗"} ${label}${detail ? `: ${detail}` : ""}`);
  if (!ok) failures.push(label);
};

// IndexedDB from the page: put entries into a store / read a store as { key: value }
const idb = (body) => `new Promise((resolve, reject) => {
  const r = indexedDB.open("flla");
  r.onerror = () => reject(r.error);
  r.onsuccess = () => { const db = r.result; ${body} };
})`;
const putAll = (store, entries) =>
  idb(`const tx = db.transaction(${JSON.stringify(store)}, "readwrite"); const s = tx.objectStore(${JSON.stringify(store)});
    for (const [k, v] of ${JSON.stringify(entries)}) s.put(v, k);
    tx.oncomplete = () => { db.close(); resolve(true); }; tx.onerror = () => reject(tx.error);`);
const readStore = (store) =>
  idb(`const s = db.transaction(${JSON.stringify(store)}).objectStore(${JSON.stringify(store)}); const out = {};
    const keys = s.getAllKeys(), vals = s.getAll();
    vals.onsuccess = () => { keys.result.forEach((k, i) => (out[k] = vals.result[i])); db.close(); resolve(out); };`);
const words = (n, box) =>
  Array.from({ length: n }, (_, i) => [
    `es/w${i}`,
    { box, due: "2026-12-20", seen: 1, right: 1, wrong: 0, lastResult: "right" },
  ]);

try {
  server = await startDevServer(values.root, port);
  const page = await cdp(debugPort);
  const { send } = page;
  // Strict: an exception in the page fails the run instead of reading as "no value"
  const evaluate = async (expression) => {
    const { result } = await send("Runtime.evaluate", {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (result?.exceptionDetails)
      throw new Error(result.exceptionDetails.exception?.description ?? result.exceptionDetails.text);
    return result?.result?.value;
  };
  await send("DOM.enable");
  await send("Page.setDownloadBehavior", { behavior: "allow", downloadPath: dir });
  await send("Page.addScriptToEvaluateOnNewDocument", {
    source: `Object.defineProperty(navigator, "languages", { get: () => ["en"] });`,
  });
  const open = async (hash) => {
    await send("Page.navigate", { url: "about:blank" });
    await send("Page.navigate", { url: `${origin}/${hash}` });
    return until(() => evaluate(`!!document.querySelector("main h1")`));
  };
  const status = () =>
    evaluate(`document.querySelector("[aria-labelledby=backup-title] [role=status]")?.textContent`);
  const choose = async (path) => {
    const { root } = (await send("DOM.getDocument", { depth: 0 })).result;
    const { nodeId } = (await send("DOM.querySelector", { nodeId: root.nodeId, selector: "#backup-file" }))
      .result;
    await send("DOM.setFileInputFiles", { nodeId, files: [path] });
  };

  // 1. Reminder: 25 learned words, never backed up (the profile may keep data from an earlier run)
  await open("#/settings");
  await evaluate(
    idb(`const tx = db.transaction(db.objectStoreNames, "readwrite");
      for (const name of db.objectStoreNames) tx.objectStore(name).clear();
      tx.oncomplete = () => { db.close(); resolve(true); };`),
  );
  await evaluate(putAll("progress", words(25, 1)));
  await evaluate(putAll("settings", [["me", { theme: "dark" }]]));
  await open("#/learn");
  const toast = await until(() => evaluate(`!!document.getElementById("backup-toast")`));
  check("reminder toast after 20 learned words", Boolean(toast));
  await open("#/learn");
  await new Promise((r) => setTimeout(r, 800));
  check("reminder only once", !(await evaluate(`!!document.getElementById("backup-toast")`)));

  // 2. Export
  await open("#/settings");
  await evaluate(`document.querySelector("[aria-labelledby=backup-title] .button:not(.secondary)").click()`);
  const file = await until(async () =>
    readdirSync(dir).find((f) => /^flla-backup-\d{4}-\d{2}-\d{2}\.json$/.test(f)),
  );
  check("export downloads flla-backup-<day>.json", Boolean(file), file ?? "no file");
  const backup = file ? JSON.parse(readFileSync(join(dir, file), "utf8")) : {};
  check(
    "file has format and 25 progress entries",
    backup.format === "flla-backup" && backup.stores?.progress?.length === 25,
  );
  check("file has no packs or meta", !backup.stores?.packs && !backup.stores?.meta);
  check("lastBackup stored", Boolean((await evaluate(readStore("meta"))).db?.lastBackup));

  // 3. A wrong file changes nothing
  const wrong = join(dir, "wrong.json");
  writeFileSync(wrong, '{"hello":1}');
  await choose(wrong);
  check(
    "wrong file → error text",
    (await until(status)) === "This is not a backup of this app.",
    await status(),
  );

  // 4. Import replaces other progress and reloads
  await evaluate(putAll("progress", [["es/other", { box: 3 }]]));
  await evaluate(putAll("settings", [["me", { theme: "light" }]]));
  await choose(join(dir, file));
  await until(() => evaluate(`!!document.querySelector("dialog.sheet[open]")`));
  await evaluate(
    `document.querySelector("dialog.sheet[open] .sheet-actions .button:not(.secondary)").click()`,
  );
  await until(() =>
    evaluate(`document.readyState === "complete" && !document.querySelector("dialog.sheet")`),
  );
  await until(() => evaluate(`!!document.querySelector("main h1")`));
  const progress = await evaluate(readStore("progress"));
  check("import restores the 25 words", Object.keys(progress).length === 25 && !progress["es/other"]);
  const theme = (await evaluate(readStore("settings"))).me?.theme;
  check("import restores the theme", theme === "dark", theme);

  // 5. A ¡Vamos! progress file (D56) is merged into the es course, without a reload
  const vamos = join(dir, "vamos-fortschritt.json");
  writeFileSync(
    vamos,
    JSON.stringify({
      format: "vamos-fortschritt",
      version: 1,
      niveau: "A1",
      woerter: [
        { spanisch: "el agua", thema: "Restaurant", box: 3, gezeigt: 4, richtig: 3, falsch: 0 },
        { spanisch: "la cuenta", thema: "Restaurant", box: 2 },
        { spanisch: "no existe", thema: "Restaurant", box: 1 },
      ],
    }),
  );
  await open("#/settings");
  await evaluate(putAll("progress", [["es/la-cuenta", { box: 4, due: "2026-12-30" }]]));
  await choose(vamos);
  await until(() => evaluate(`!!document.querySelector("dialog.sheet[open]")`));
  await evaluate(
    `document.querySelector("dialog.sheet[open] .sheet-actions .button:not(.secondary)").click()`,
  );
  const done = await until(async () => {
    const text = await status();
    return text?.startsWith("2 of 3") ? text : undefined;
  });
  check("legacy import reports 2 of 3 words", Boolean(done), (await status()) ?? "");
  const merged = await evaluate(readStore("progress"));
  check(
    "legacy word lands on its card",
    merged["es/el-agua"]?.box === 3,
    JSON.stringify(merged["es/el-agua"]),
  );
  check("card further along here keeps its box", merged["es/la-cuenta"]?.box === 4);
  check("our own progress stays", Object.keys(merged).length === 27);
  const problems = page.problems;
  check("no errors in the console", problems.length === 0, problems.join(" | "));
  page.close();
} catch (error) {
  check("run", false, error.message);
} finally {
  server?.kill();
  await chrome.close();
}
console.log(failures.length ? `${failures.length} failed` : "all backup checks pass");
process.exit(failures.length ? 1 : 0);
