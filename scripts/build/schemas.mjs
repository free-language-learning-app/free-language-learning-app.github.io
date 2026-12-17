// schemas.mjs – load the pack schemas (schemas/*.schema.yaml) and compile them with ajv (JSON Schema 2020-12).
// A module, not a CLI: used by validate-packs and the tests. Lives in build/ because it needs the
// dev dependencies yaml and ajv (lib/ stays dependency-free, scripts/README.md).
// Schemas are registered under their file name, so relative $refs (defs.schema.yaml#/$defs/…) resolve
// the same way here as in the IDE (yaml-language-server comment in each pack).
// Used by: test/scripts/schemas.test.mjs; later build/validate-packs.mjs
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import Ajv2020 from "ajv/dist/2020.js";
import { parse } from "yaml";
import { repoRoot } from "../lib/cli.mjs";

export const SCHEMA_DIR = join(repoRoot, "schemas");

// File name of the schema that checks each pack kind (and the files they contain)
export const SCHEMA_FOR = {
  language: "language-pack.schema.yaml",
  addon: "addon-pack.schema.yaml",
  design: "design-pack.schema.yaml",
  ui: "ui-pack.schema.yaml",
  category: "category.schema.yaml",
  grammar: "grammar.schema.yaml",
  registry: "registry.schema.yaml",
};

// → ajv instance with every schema in dir added; allErrors so a contributor sees all problems at once
export function loadSchemas(dir = SCHEMA_DIR) {
  const ajv = new Ajv2020({ allErrors: true, strict: true, strictRequired: false });
  for (const name of readdirSync(dir)
    .filter((f) => f.endsWith(".schema.yaml"))
    .sort()) {
    ajv.addSchema(parse(readFileSync(join(dir, name), "utf8")), name);
  }
  return ajv;
}

// → (data) => [] or ["/cards/0/id: must match pattern …", …]
export function validatorFor(ajv, kind) {
  const name = SCHEMA_FOR[kind];
  if (!name) throw new Error(`unknown schema kind: ${kind}`);
  const validate = ajv.getSchema(name);
  return (data) => (validate(data) ? [] : validate.errors.map(formatError));
}

const formatError = (e) => {
  const where = e.instancePath || "/";
  const extra =
    e.keyword === "additionalProperties" || e.keyword === "unevaluatedProperties"
      ? ` (${e.params.additionalProperty ?? e.params.unevaluatedProperty})`
      : e.keyword === "enum"
        ? ` (${e.params.allowedValues.join(", ")})`
        : "";
  return `${where}: ${e.message}${extra}`;
};
