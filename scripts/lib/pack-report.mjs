// Pack PR report (ARCHITECTURE §16): which packs a PR adds, changes or removes, their sizes and coverage,
// the validation result, and an overlap hint for a new language pack (advisory, never failing).
// Pure: input are snapshots from lib/pack-diff.mjs and registry rows; build/pack-report.mjs does the I/O.

// base, head = snapshot() results → [{ key, status: added|changed|removed, from, to }], sorted by key
export function packChanges(base, head) {
  const out = [];
  for (const [key, now] of head) {
    const old = base.get(key);
    if (!old) out.push({ key, status: "added", from: null, to: now.version });
    else if (old.fingerprint !== now.fingerprint || old.version !== now.version)
      out.push({ key, status: "changed", from: old.version, to: now.version });
  }
  for (const [key, old] of base)
    if (!head.has(key)) out.push({ key, status: "removed", from: old.version, to: null });
  return out.sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));
}

// "es-MX" → "es"; the primary language subtag decides whether two packs teach the same language
const language = (locale) => (typeof locale === "string" ? locale.split("-")[0].toLowerCase() : null);

const share = (mine, theirs) => {
  const a = new Set(mine);
  if (a.size === 0) return 0;
  const b = new Set(theirs);
  return Math.round(([...a].filter((x) => b.has(x)).length * 100) / a.size);
};

// A new language pack teaching the same language as an existing one → [{ key, other, words, categories, levels }]
// Shares are in percent of the new pack (card ids stand for words: they are derived from the term).
export function overlaps(changes, base, head) {
  const hints = [];
  for (const { key, status } of changes) {
    if (status !== "added" || !key.startsWith("language ")) continue;
    const mine = head.get(key);
    const lang = language(mine.info?.locale);
    if (!lang) continue;
    for (const [other, theirs] of base) {
      if (!other.startsWith("language ") || other === key) continue;
      if (language(theirs.info?.locale) !== lang) continue;
      hints.push({
        key,
        other,
        sameLocale: mine.info.locale === theirs.info.locale,
        words: share(mine.cards, theirs.cards),
        categories: share(mine.info.categories, theirs.info.categories),
        levels: share(mine.info.levels, theirs.info.levels),
      });
    }
  }
  return hints;
}

const kb = (bytes) => (bytes == null ? "–" : `${(bytes / 1024).toFixed(1)} KB`);
const cell = (text) => String(text ?? "–").replaceAll("|", "\\|");

// → Markdown for $GITHUB_STEP_SUMMARY.
// rows: Map key → { gzip, assets, coverage } from the built registry (may be empty without a build)
// validation: { ok, errors: [], warnings: [] }
export function reportMarkdown({ base, changes, rows = new Map(), hints = [], validation }) {
  const lines = ["## Pack check", ""];
  lines.push(
    validation.ok
      ? `✅ All packs valid${validation.warnings.length ? `, ${validation.warnings.length} warning(s)` : ""}.`
      : `❌ ${validation.errors.length} error(s) – see below.`,
    "",
  );
  if (changes.length === 0) lines.push(`No pack changed against \`${base}\`.`, "");
  else {
    lines.push(`Against \`${base}\`:`, "");
    lines.push("| Pack | Change | Version | Size (gzip) | Translation coverage |", "|---|---|---|---|---|");
    for (const c of changes) {
      const row = rows.get(c.key);
      const version = c.status === "changed" ? `${c.from} → ${c.to}` : (c.to ?? c.from);
      const size = row ? kb(row.gzip) + (row.assets ? ` + ${kb(row.assets)} assets` : "") : "–";
      const coverage = row?.coverage
        ? Object.entries(row.coverage)
            .map(([lang, pct]) => `${lang} ${pct} %`)
            .join(", ")
        : "–";
      lines.push(`| ${cell(c.key)} | ${c.status} | ${cell(version)} | ${size} | ${cell(coverage)} |`);
    }
    lines.push("");
  }
  if (hints.length) {
    lines.push("### Overlap hint (advisory)", "");
    for (const h of hints)
      lines.push(
        `- **${h.key}** teaches the same language as **${h.other}**${h.sameLocale ? " (same locale)" : ""}: ` +
          `${h.words} % of its words, ${h.categories} % of its categories and ${h.levels} % of its levels exist there.`,
      );
    lines.push(
      "",
      "Consider a PR to the existing pack, or an addon (`extends`) for extra categories. " +
        "A separate pack fits a regional variant or a different approach – then say so in the PR.",
      "",
    );
  }
  const list = (title, items, mark) => {
    if (!items.length) return;
    lines.push(`### ${title}`, "");
    const shown = items.slice(0, 50);
    for (const item of shown) lines.push(`- ${mark} ${item.replace(/^[✗⚠] /, "")}`);
    if (items.length > shown.length) lines.push(`- … ${items.length - shown.length} more in the job log`);
    lines.push("");
  };
  list("Errors", validation.errors, "❌");
  list("Warnings", validation.warnings, "⚠️");
  return lines.join("\n");
}
