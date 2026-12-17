// compile-packs – read the packs under packs/ and compile them with lib/compile.mjs (ARCHITECTURE §5.6
// steps 2–3). A module, no CLI: build.mjs writes the result to _site/, the dev server serves it from memory.
// Compiles ui/<locale>.yaml, designs/<id>/design.yaml with its mascot and font, languages/<id>/pack.yaml and
// addons/<id>/addon.yaml with their categories/<id>.yaml, languages also grammar/<id>.yaml (embedded in the pack JSON). Packs are expected to be valid (npm run validate
// runs first in npm run check); the registry itself is checked against its schema here.
//
// Usage (module): const { files, registry } = compileAll({ root, appVersion })
//                 files: Map "packs/…" → Buffer, registry: the parsed packs/index.json
// Used by: scripts/build/build.mjs, scripts/build/dev-server.mjs
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";
import { repoRoot } from "../lib/cli.mjs";
import { ASSET_FIELDS, compilePack, compileRegistry } from "../lib/compile.mjs";
import { LANGUAGE_FILE_LIMIT } from "../lib/size.mjs";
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

// splitAbove: gzip bytes above which a language pack is split by learner language (D53)
export function compileAll({
  root = join(repoRoot, "packs"),
  version = appVersion(),
  splitAbove = LANGUAGE_FILE_LIMIT,
} = {}) {
  const ui = list(join(root, "ui"), (e) => e.isFile() && e.name.endsWith(".yaml")).map((n) =>
    readYaml(join(root, "ui", n)),
  );
  const reference = ui.find((p) => p.id === "en")?.strings;
  const folders = (kind) => list(join(root, kind), (e) => e.isDirectory()).map((id) => join(root, kind, id));
  // Categories are read by the ids the pack lists; a missing file throws in compilePack
  const cardPacks = (kind, manifest) =>
    folders(kind)
      .filter((dir) => existsSync(join(dir, manifest)))
      .map((dir) => {
        const pack = readYaml(join(dir, manifest));
        const categories = (pack.categories ?? [])
          .map((id) => join(dir, "categories", `${id}.yaml`))
          .filter((file) => existsSync(file))
          .map(readYaml);
        const grammar = (pack.grammar ?? [])
          .map((id) => join(dir, "grammar", `${id}.yaml`))
          .filter((file) => existsSync(file))
          .map(readYaml);
        return { pack, categories, grammar };
      });
  const languages = cardPacks("languages", "pack.yaml");
  const addons = cardPacks("addons", "addon.yaml");
  const translationsOf = new Map(languages.map(({ pack }) => [pack.id, pack.translations]));
  const designs = folders("designs")
    .filter((dir) => existsSync(join(dir, "design.yaml")))
    .map((dir) => {
      const pack = readYaml(join(dir, "design.yaml"));
      const files = {};
      for (const field of ASSET_FIELDS) {
        const name = pack[field]?.file;
        if (name && existsSync(join(dir, name))) files[name] = readFileSync(join(dir, name));
      }
      return { pack, files };
    });

  const compiled = [
    ...languages.map(({ pack, categories, grammar }) =>
      compilePack(pack, { categories, grammar, splitAbove }),
    ),
    ...addons.map(({ pack, categories }) =>
      compilePack(pack, { categories, translations: translationsOf.get(pack.extends) }),
    ),
    ...designs.map(({ pack, files }) => compilePack(pack, { files })),
    ...ui.map((p) => compilePack(p, { reference })),
  ];
  const index = compileRegistry(version, compiled);
  const problems = validatorFor(loadSchemas(), "registry")(index.registry);
  if (problems.length) throw new Error(`packs/index.json: ${problems.join("; ")}`);

  const files = new Map(
    compiled.flatMap((c) => [[c.path, c.data], ...c.assets.map((a) => [a.path, a.data])]),
  );
  files.set(index.path, index.data);
  return { files, registry: index.registry };
}
