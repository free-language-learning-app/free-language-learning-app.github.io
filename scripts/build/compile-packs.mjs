// compile-packs – read the packs under packs/ and compile them with lib/compile.mjs (ARCHITECTURE §5.6
// steps 2–3). A module, no CLI: build.mjs writes the result to _site/, the dev server serves it from memory.
// Compiles ui/<locale>.yaml and designs/<id>/design.yaml. Not yet: languages and addons (with their
// category files) and design assets (mascot, font). Packs are expected to be valid (npm run validate
// runs first in npm run check); the registry itself is checked against its schema here.
//
// Usage (module): const { files, registry } = compileAll({ root, appVersion })
//                 files: Map "packs/…" → Buffer, registry: the parsed packs/index.json
// Used by: scripts/build/build.mjs, scripts/build/dev-server.mjs
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";
import { repoRoot } from "../lib/cli.mjs";
import { compilePack, compileRegistry } from "../lib/compile.mjs";
import { loadSchemas, validatorFor } from "./schemas.mjs";

const list = (dir, filter) =>
  existsSync(dir)
    ? readdirSync(dir, { withFileTypes: true })
        .filter(filter)
        .map((e) => e.name)
        .sort()
    : [];
const readYaml = (file) => parse(readFileSync(file, "utf8"));

export const appVersion = () => JSON.parse(readFileSync(join(repoRoot, "package.json"), "utf8")).version;

export function compileAll({ root = join(repoRoot, "packs"), version = appVersion() } = {}) {
  const ui = list(join(root, "ui"), (e) => e.isFile() && e.name.endsWith(".yaml")).map((n) =>
    readYaml(join(root, "ui", n)),
  );
  const reference = ui.find((p) => p.id === "en")?.strings;
  const designs = list(join(root, "designs"), (e) => e.isDirectory())
    .map((id) => join(root, "designs", id, "design.yaml"))
    .filter((file) => existsSync(file))
    .map(readYaml);

  const compiled = [...ui.map((p) => compilePack(p, { reference })), ...designs.map((p) => compilePack(p))];
  const index = compileRegistry(version, compiled);
  const problems = validatorFor(loadSchemas(), "registry")(index.registry);
  if (problems.length) throw new Error(`packs/index.json: ${problems.join("; ")}`);

  const files = new Map(compiled.map((c) => [c.path, c.data]));
  files.set(index.path, index.data);
  return { files, registry: index.registry };
}
