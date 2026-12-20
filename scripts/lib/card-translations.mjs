// Card translations of a language pack as a TSV round trip: list the cards still missing a learner language,
// then write a filled TSV back into the category files without touching their formatting (yaml Document API).
import { parseDocument } from "yaml";

// Category YAML text → rows { id, term, example } of cards without tr[lang]; `levels` limits the CEFR levels
export function missingTranslations(text, lang, levels = []) {
  const doc = parseDocument(text).toJS();
  return (doc.cards ?? [])
    .filter((card) => !card.retired && card.tr?.[lang] === undefined)
    .filter((card) => levels.length === 0 || levels.includes(card.level))
    .map((card) => ({
      id: card.id,
      term: [].concat(card.term).join(" | "),
      example: card.example?.text ?? "",
    }));
}

// TSV lines "id<TAB>term<TAB>example" → Map id → { term: string | string[], example }; " | " separates
// alternatives of the term. Throws on a line without id or term and on a doubled id.
export function parseTranslationTsv(tsv) {
  const rows = new Map();
  for (const [i, line] of tsv.split("\n").entries()) {
    if (!line.trim()) continue;
    const [id, term, example = ""] = line.split("\t").map((s) => s.trim());
    if (!id || !term) throw new Error(`line ${i + 1}: needs id and term`);
    if (rows.has(id)) throw new Error(`line ${i + 1}: id ${id} twice`);
    const alts = term.split(" | ");
    rows.set(id, { term: alts.length > 1 ? alts : alts[0], example });
  }
  return rows;
}

// Category YAML text + rows → { text, ids } with tr[lang] (and example.tr[lang]) set on the matching cards
export function applyTranslations(text, rows, lang) {
  const doc = parseDocument(text);
  const ids = [];
  for (const card of doc.get("cards")?.items ?? []) {
    const row = rows.get(card.get("id"));
    if (!row) continue;
    if (!card.get("tr")) card.set("tr", doc.createNode({}, { flow: true }));
    card.get("tr").set(lang, Array.isArray(row.term) ? doc.createNode(row.term, { flow: true }) : row.term);
    const tr = card.getIn(["example", "tr"]);
    if (row.example && tr) tr.set(lang, row.example);
    ids.push(card.get("id"));
  }
  return { text: ids.length ? doc.toString({ lineWidth: 0 }) : text, ids };
}
