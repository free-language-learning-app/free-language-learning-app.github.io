// SemVer bump per commit (D25): the conventional-commit header decides the increment.
// Pure: no file access; bump-version.mjs reads and writes package.json / package-lock.json.

const VERSION = /^(\d+)\.(\d+)\.(\d+)$/;
const HEADER = /^(\w+)(\([^)]*\))?(!)?: \S/;

export function parseVersion(version) {
  const m = VERSION.exec(version);
  if (!m) throw new Error(`not a plain SemVer version: ${version}`);
  return m.slice(1, 4).map(Number);
}

// Commit message → "major" | "minor" | "patch" | null (null = no bump: the release commit
// only tags the version earlier commits already raised).
// Breaking (`!` or a "BREAKING CHANGE:" footer) → major; while major is 0 → minor, because
// 0.y.z is the public "anything may change" range and 1.0.0 is a conscious release decision.
export function bumpKind(message, current) {
  const [header, ...body] = message.trim().split("\n");
  const m = HEADER.exec(header);
  if (!m) throw new Error(`not a conventional commit header: ${header}`);
  const [, type, , bang] = m;
  if (type === "chore" && m[2] === "(release)") return null;
  const breaking = bang === "!" || body.some((l) => /^BREAKING[ -]CHANGE: /.test(l));
  if (breaking) return parseVersion(current)[0] === 0 ? "minor" : "major";
  if (type === "feat") return "minor";
  return "patch";
}

export function bump(version, kind) {
  const [major, minor, patch] = parseVersion(version);
  if (kind === "major") return `${major + 1}.0.0`;
  if (kind === "minor") return `${major}.${minor + 1}.0`;
  if (kind === "patch") return `${major}.${minor}.${patch + 1}`;
  throw new Error(`unknown bump kind: ${kind}`);
}
