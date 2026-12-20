// Release notes from CHANGELOG.md (Keep a Changelog): the body of the section "## [x.y.z] – date".
import { outline } from "./md.mjs";

/**
 * The notes of one version: everything below its "## [version]" heading up to the next "## " heading,
 * heading itself excluded and trimmed. Null when the version has no section or the section is empty,
 * so a release without a changelog entry fails instead of shipping blank notes.
 */
export function releaseNotes(changelog, version) {
  const lines = changelog.split("\n");
  const headings = outline(changelog).filter((h) => h.level === 2);
  const start = headings.find((h) => h.text.startsWith(`[${version}]`));
  if (!start) return null;
  const next = headings.find((h) => h.line > start.line);
  const body = lines
    .slice(start.line, next ? next.line - 1 : lines.length)
    .join("\n")
    .trim();
  return body || null;
}

const linkLine = (changelog, label) =>
  changelog
    .split("\n")
    .find((line) => line.startsWith(`[${label}]: `))
    ?.slice(label.length + 4)
    .trim();

/**
 * Gaps in the link references at the foot of the changelog for a release of `version`: its own
 * "[x.y.z]:" line must point at v<version>, and when it is the newest release "[Unreleased]:" must
 * compare from it. Forgotten four times, so release-push checks it before anything leaves the machine.
 * Returns a list of messages, empty when all is fine.
 */
export function changelogLinkProblems(changelog, version, { latest = true } = {}) {
  const problems = [];
  const own = linkLine(changelog, version);
  if (!own)
    problems.push(`CHANGELOG.md lacks the link line "[${version}]: …compare/v<previous>...v${version}"`);
  else if (!own.endsWith(`...v${version}`) && !own.endsWith(`/tag/v${version}`))
    problems.push(`CHANGELOG.md link "[${version}]:" does not point at v${version}: ${own}`);
  if (latest) {
    const unreleased = linkLine(changelog, "Unreleased");
    if (!unreleased?.endsWith(`/compare/v${version}...HEAD`))
      problems.push(
        `CHANGELOG.md link "[Unreleased]:" must compare from v${version}...HEAD, is: ${unreleased ?? "(missing)"}`,
      );
  }
  return problems;
}
