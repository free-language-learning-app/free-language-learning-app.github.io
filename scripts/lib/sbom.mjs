// SBOM building blocks: turn package.json, package-lock.json and the list of shipped files into a
// CycloneDX 1.6 JSON document (ARCHITECTURE §12, D21). Pure: callers read the files and pass the data in.
// Deterministic on purpose: no random serialNumber, a timestamp only when the caller passes one (the
// source date of the commit), sorted lists. The same commit gives the same bytes, so a rebuild never
// looks like a new version (same rule as the registry, §5.6).

export const SPEC_VERSION = "1.6";

const HASH_ALGS = { sha1: "SHA-1", sha256: "SHA-256", sha384: "SHA-384", sha512: "SHA-512" };

// npm "integrity" (Subresource Integrity, base64, space-separated) → CycloneDX hashes (hex)
export function integrityToHashes(integrity) {
  if (typeof integrity !== "string") return [];
  const hashes = [];
  for (const entry of integrity.trim().split(/\s+/)) {
    const dash = entry.indexOf("-");
    const alg = HASH_ALGS[entry.slice(0, dash)];
    if (dash < 1 || !alg) continue;
    hashes.push({ alg, content: Buffer.from(entry.slice(dash + 1), "base64").toString("hex") });
  }
  return hashes;
}

// package.json "license" → CycloneDX licenses. Compound SPDX expressions stay expressions; anything
// that is not a plain SPDX-like token goes into "name", so the document still validates.
export function licensesOf(license) {
  if (typeof license !== "string" || license.trim() === "") return [];
  const text = license.trim();
  if (/\s(?:AND|OR|WITH)\s|[()]/.test(text)) return [{ expression: text }];
  if (/^[A-Za-z0-9][A-Za-z0-9.+-]*$/.test(text) && text !== "UNLICENSED") return [{ license: { id: text } }];
  return [{ license: { name: text } }];
}

// Package URL (purl) for npm: the scope's "@" must be percent-encoded
export function npmPurl(name, version) {
  return `pkg:npm/${name.replace(/^@/, "%40")}@${version}`;
}

// Lockfile v2/v3 "packages" → one component per name@version (the same version may sit at several
// paths). Dev-only packages get scope "excluded": they build and test the app but never ship.
export function npmComponents(lock) {
  const byRef = new Map();
  for (const [path, entry] of Object.entries(lock?.packages ?? {})) {
    const at = path.lastIndexOf("node_modules/");
    if (at < 0 || entry.link || !entry.version) continue;
    const name = entry.name ?? path.slice(at + "node_modules/".length);
    const ref = `npm:${name}@${entry.version}`;
    const scope = entry.dev || entry.devOptional ? "excluded" : entry.optional ? "optional" : "required";
    const known = byRef.get(ref);
    if (known) {
      // Needed at runtime anywhere → required. Mixed optional/excluded stays the weaker claim.
      if (scope === "required") known.scope = "required";
      continue;
    }
    const component = {
      type: "library",
      "bom-ref": ref,
      name,
      version: entry.version,
      scope,
      purl: npmPurl(name, entry.version),
    };
    const hashes = integrityToHashes(entry.integrity);
    if (hashes.length) component.hashes = hashes;
    const licenses = licensesOf(entry.license);
    if (licenses.length) component.licenses = licenses;
    if (entry.resolved) component.externalReferences = [{ type: "distribution", url: entry.resolved }];
    byRef.set(ref, component);
  }
  return [...byRef.values()].sort((a, b) => compare(a["bom-ref"], b["bom-ref"]));
}

// Shipped files ([{ path, sha256 }], paths relative to the site root with "/") → file components
export function fileComponents(files) {
  return [...files]
    .sort((a, b) => compare(a.path, b.path))
    .map(({ path, sha256 }) => ({
      type: "file",
      "bom-ref": `file:${path}`,
      name: path,
      hashes: [{ alg: "SHA-256", content: sha256 }],
    }));
}

// package.json "repository" (string or { url }) → plain https URL for externalReferences
export function repositoryUrl(repository) {
  const raw = typeof repository === "string" ? repository : repository?.url;
  if (typeof raw !== "string" || raw === "") return null;
  return raw.replace(/^git\+/, "").replace(/\.git$/, "");
}

// The whole document. pkg = package.json, lock = package-lock.json, files = shipped files,
// timestamp = ISO date or null, tool = { name, version } of the generator.
export function buildSbom({ pkg, lock, files, timestamp = null, tool }) {
  const appRef = `app:${pkg.name}@${pkg.version}`;
  const npm = npmComponents(lock);
  const runtimeNames = new Set(Object.keys(pkg.dependencies ?? {}));
  const runtime = npm
    .filter((c) => c.scope === "required" && runtimeNames.has(c.name))
    .map((c) => c["bom-ref"]);

  const app = { type: "application", "bom-ref": appRef, name: pkg.name, version: pkg.version };
  if (pkg.description) app.description = pkg.description;
  const appLicenses = licensesOf(pkg.license);
  if (appLicenses.length) app.licenses = appLicenses;
  const refs = [];
  if (pkg.homepage) refs.push({ type: "website", url: pkg.homepage });
  const vcs = repositoryUrl(pkg.repository);
  if (vcs) refs.push({ type: "vcs", url: vcs });
  if (refs.length) app.externalReferences = refs;
  // The files are what the app is made of (assembly), so they nest under it.
  app.components = fileComponents(files);

  const metadata = {};
  if (timestamp) metadata.timestamp = timestamp;
  metadata.lifecycles = [{ phase: "build" }];
  metadata.tools = { components: [{ type: "application", name: tool.name, version: tool.version }] };
  metadata.component = app;

  return {
    $schema: `http://cyclonedx.org/schema/bom-${SPEC_VERSION}.schema.json`,
    bomFormat: "CycloneDX",
    specVersion: SPEC_VERSION,
    version: 1,
    metadata,
    components: npm,
    dependencies: [{ ref: appRef, dependsOn: runtime }],
    // States that the lists above are the full truth: every shipped file, every runtime dependency.
    compositions: [{ aggregate: "complete", assemblies: [appRef], dependencies: [appRef] }],
  };
}

// Code-point order, so the output does not depend on the machine's locale
function compare(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}
