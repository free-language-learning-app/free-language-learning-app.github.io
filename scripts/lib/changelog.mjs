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
