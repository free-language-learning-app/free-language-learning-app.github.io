// axe-core scan of the current page over CDP, in light and dark (e2e-smoke, e2e-speech). axe is
// evaluated via CDP, not injected as a script, so the page keeps its real CSP and Trusted Types.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { sleep } from "./cdp.mjs";

const axeSource = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");
export const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
export const BLOCKING = ["critical", "serious"];
export const ALL_IMPACTS = ["critical", "serious", "moderate", "minor"];

// Reduced motion: colour transitions (.tab, .row: 0.15 s) would otherwise be measured mid-fade
const scheme = (send, value) =>
  send("Emulation.setEmulatedMedia", {
    features: [
      { name: "prefers-color-scheme", value },
      { name: "prefers-reduced-motion", value: value ? "reduce" : "" },
    ],
  });

// Scans in light, then dark, then resets the emulation. Prints findings below `blocking` as notes and
// blocking ones as ✗ lines; calls check(ok, label) once per scheme. `name` labels the lines.
export async function axeScan({ send, evaluate }, name, check, blocking = BLOCKING) {
  if (!(await evaluate("typeof axe === 'object'"))) await evaluate(axeSource);
  for (const mode of ["light", "dark"]) {
    await scheme(send, mode);
    await sleep(50);
    // Between scans motion is back on, so the switch from dark to light may have started a colour
    // fade that "reduce" does not cancel; axe would measure the half-faded tab labels
    await evaluate(`Promise.all(document.getAnimations()
      .filter((a) => a instanceof CSSTransition).map((a) => a.finished.catch(() => {})))`);
    const found = await evaluate(`axe.run(document, {
        runOnly: { type: "tag", values: ${JSON.stringify(AXE_TAGS)} }, resultTypes: ["violations"],
      }).then((r) => r.violations.map((v) => ({ id: v.id, impact: v.impact, help: v.help,
        nodes: v.nodes.slice(0, 3).map((n) => n.target.join(" ")) })))`);
    if (!Array.isArray(found)) {
      check(false, `${name} (${mode}): axe did not run`);
      continue;
    }
    const failing = found.filter((v) => blocking.includes(v.impact));
    for (const v of found.filter((v) => !blocking.includes(v.impact)))
      console.log(`  note ${name} (${mode}): ${v.impact} ${v.id} – ${v.help} [${v.nodes.join(", ")}]`);
    for (const v of failing) console.log(`  ✗ ${v.impact} ${v.id} – ${v.help} [${v.nodes.join(", ")}]`);
    check(
      !failing.length,
      `${name} (${mode}): axe ${failing.length ? failing.map((v) => v.id).join(", ") : "clean"}`,
    );
  }
  await scheme(send, "");
}
