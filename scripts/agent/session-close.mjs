#!/usr/bin/env node
// session-close – checks that the session's ERGEBNIS.md exists and appends the row to
// tmp/agents/sessions/INDEX.md (idempotent: a second call changes nothing). Prints what is left to do.
//
// Usage:   node scripts/agent/session-close.mjs --topic "<Thema>" --result "<Ergebnis>" [--status done|partial|aborted] [--id <folder>]
// Default: --id = newest folder in tmp/agents/sessions/, --status = done
// Example: node scripts/agent/session-close.mjs --topic "Pack-Schemas" --result "8 Schemas + Validator" --status partial
// Template for ERGEBNIS.md: scripts/agent/templates/session-ergebnis.md
// Used by: skill session-end
import {
  appendFileSync,
  closeSync,
  existsSync,
  fstatSync,
  openSync,
  readdirSync,
  readFileSync,
  statSync,
} from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { fail, helpFrom, repoRoot } from "../lib/cli.mjs";
import { indexRow, latestSessionId, STATUS_ICONS } from "../lib/sessions.mjs";

helpFrom(import.meta.url);
const { values } = parseArgs({
  options: {
    topic: { type: "string" },
    result: { type: "string" },
    status: { type: "string", default: "done" },
    id: { type: "string" },
  },
});
if (!values.topic || !values.result) fail("--topic and --result are required (see --help)");
if (!Object.hasOwn(STATUS_ICONS, values.status))
  fail(`--status must be one of: ${Object.keys(STATUS_ICONS).join(", ")}`);

const sessions = join(repoRoot, "tmp/agents/sessions");
const id = values.id?.replace(/\/$/, "").split("/").at(-1) ?? latestSessionId(readdirSync(sessions));
if (!id || !existsSync(join(sessions, id))) fail(`session folder not found: ${id ?? "(none)"}`);
const result = join(sessions, id, "ERGEBNIS.md");
if (!existsSync(result) || statSync(result).size < 50) {
  fail(
    `write tmp/agents/sessions/${id}/ERGEBNIS.md first (template: scripts/agent/templates/session-ergebnis.md)`,
  );
}

const index = join(sessions, "INDEX.md");
// One handle for create, read and append: no exists-check before the write (CodeQL js/file-system-race)
const fd = openSync(index, "a+");
if (fstatSync(fd).size === 0) {
  appendFileSync(
    fd,
    "# Sessions – Index\n\nEine Zeile pro Session, neueste unten. Suchen: `grep -i <stichwort> tmp/agents/sessions/INDEX.md`.\nZeilen schreibt `node scripts/agent/session-close.mjs` (Skill session-end).\n\n| Datum | Session | Thema | Ergebnis | Status |\n|---|---|---|---|---|\n",
  );
}
const row = indexRow({ id, topic: values.topic, result: values.result, status: values.status });
if (readFileSync(fd, "utf8").includes(`](${id}/`)) {
  console.log(`INDEX.md already lists ${id} – unchanged.`);
} else {
  appendFileSync(fd, `${row}\n`);
  console.log(`INDEX.md += ${row}`);
}
closeSync(fd);
console.log(
  "Still to do: replace docs/STATUS.md (≤ 40 lines), tick docs/ROADMAP.md, new scripts → scripts/INDEX.md, propose commit.",
);
