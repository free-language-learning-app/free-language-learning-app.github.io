#!/usr/bin/env node
// session-new – creates today's next session folder tmp/agents/sessions/<YYYY-MM-DD>-<NN>-<slug>/
// and prints its path plus the README template. Then write README.md (German) with the Write tool.
//
// Usage:   node scripts/agent/session-new.mjs <slug or a few title words>
// Example: node scripts/agent/session-new.mjs Pack-Schemas   → tmp/agents/sessions/2026-12-16-01-pack-schemas/
// Used by: skill session-start
import { mkdirSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fail, helpFrom, repoRoot } from "../lib/cli.mjs";
import { localDay, nextSessionId, slugify } from "../lib/sessions.mjs";

helpFrom(import.meta.url);
const slug = slugify(process.argv.slice(2).join(" "));
if (!slug) fail("slug missing – example: node scripts/agent/session-new.mjs pack schemas");

const sessions = join(repoRoot, "tmp/agents/sessions");
mkdirSync(sessions, { recursive: true });
const id = nextSessionId(readdirSync(sessions), localDay(), slug);
mkdirSync(join(sessions, id));

const template = readFileSync(new URL("templates/session-readme.md", import.meta.url), "utf8");
console.log(`Created tmp/agents/sessions/${id}/ – now write README.md there:\n`);
console.log(template.replaceAll("<ID>", id).trimEnd());
