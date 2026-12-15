// Session log helpers (pure): day, slug, next session id, INDEX.md row.
// Folder scheme: tmp/agents/sessions/<YYYY-MM-DD>-<NN>-<slug>/ (NN = counter per day).

export const STATUS_ICONS = { done: "✅", partial: "🟡", aborted: "❌" };

// Calendar day in local time, e.g. "2026-12-15"
export function localDay(date = new Date()) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

// "Pack-Schemas für Sprachen" → "pack-schemas-fuer-sprachen" (ASCII, ≤ 40 chars)
export function slugify(text) {
  return String(text)
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40)
    .replace(/-+$/, "");
}

// Next free id for that day, given the existing folder names
export function nextSessionId(existing, day, slug) {
  const numbers = existing
    .filter((name) => name.startsWith(`${day}-`))
    .map((name) => Number.parseInt(name.slice(11, 13), 10))
    .filter(Number.isInteger);
  const nr = String(Math.max(0, ...numbers) + 1).padStart(2, "0");
  return `${day}-${nr}-${slug}`;
}

// Newest session folder (ids sort by date and counter)
export function latestSessionId(existing) {
  return (
    existing
      .filter((name) => /^\d{4}-\d{2}-\d{2}-\d{2}-/.test(name))
      .sort()
      .at(-1) ?? null
  );
}

// One table row for tmp/agents/sessions/INDEX.md (pipes in texts would break the table)
export function indexRow({ id, topic, result, status }) {
  const clean = (s) =>
    String(s ?? "")
      .replaceAll("|", "/")
      .replace(/\s+/g, " ")
      .trim();
  const icon = STATUS_ICONS[status] ?? clean(status);
  return `| ${id.slice(0, 10)} | [${id.slice(11)}](${id}/ERGEBNIS.md) | ${clean(topic)} | ${clean(result)} | ${icon} |`;
}
