// Semantic pack checks (ARCHITECTURE §5) that JSON Schema cannot express: ids across files and packs,
// WCAG contrast of design tokens, UI placeholders against the en reference, raw size limits.
// Pure: input is parsed YAML plus file lists/sizes, output is { errors, warnings } as text lines.
// Reading files and running the schemas is the job of build/validate-packs.mjs.
// Used by: build/validate-packs.mjs; tests in test/scripts/packs.test.mjs

// Contrast pairs from §5.4: [foreground, background]. Text needs 4.5:1, non-text (WCAG 1.4.11) 3:1.
export const CONTRAST_TEXT = [
  ["ink", "bg"],
  ["ink", "surface"],
  ["ink", "cardBack"],
  ["muted", "surface"],
  ["onAccent", "accent"],
  ["onButton", "button"],
];
export const CONTRAST_NON_TEXT = [
  ["line", "bg"],
  ["line", "surface"],
  ["accent", "bg"],
  ["accent", "surface"],
];

// Raw byte limits (§5.4, §15). gzip budgets of compiled packs are checked by the build.
export const LIMITS = { mascot: 8 * 1024, designWithMascot: 20 * 1024, font: 80 * 1024 };

// WCAG 2.x relative luminance of "#rrggbb" (the schema allows only this form)
export function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = Number.parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

// tokens = design.tokens → errors like "tokens.dark: muted/surface 3.9:1 < 4.5:1"
export function checkContrast(tokens) {
  const errors = [];
  for (const scheme of ["light", "dark"]) {
    const t = tokens?.[scheme];
    if (!t) continue;
    for (const [pairs, min] of [
      [CONTRAST_TEXT, 4.5],
      [CONTRAST_NON_TEXT, 3],
    ]) {
      for (const [fg, bg] of pairs) {
        if (!t[fg] || !t[bg]) continue;
        const ratio = contrastRatio(t[fg], t[bg]);
        // Floor to 2 decimals so 4.499 never rounds up to a pass in the message
        if (ratio < min)
          errors.push(`tokens.${scheme}: ${fg}/${bg} ${Math.floor(ratio * 100) / 100}:1 < ${min}:1`);
      }
    }
  }
  return errors;
}

// declared = pack.categories (or pack.grammar with folder "grammar"), files = ids of <folder>/*.yaml on disk
export function checkCategoryFiles(declared = [], files = [], folder = "categories") {
  const errors = [];
  for (const id of declared)
    if (!files.includes(id)) errors.push(`${folder}: ${id} listed, but ${folder}/${id}.yaml is missing`);
  for (const id of files)
    if (!declared.includes(id)) errors.push(`${folder}/${id}.yaml is not listed in ${folder}`);
  return errors;
}

// pack.path (D88, the recommended topic order on the learn page) → errors: every step must be a
// listed category, or the learn page would recommend a topic the course doesn't have
export function checkPath(path = [], categories = []) {
  return path.filter((id) => !categories.includes(id)).map((id) => `path: ${id} is not listed in categories`);
}

// tables = [{ file: "<id>", data }] of grammar/*.yaml → errors. The schema can't compare array lengths:
// every verb needs one form per person, and a verb appears once per table (the exercise asks by verb).
export function checkGrammar(tables) {
  const errors = [];
  for (const { file, data } of tables) {
    const where = `grammar/${file}.yaml`;
    if (data?.id !== file) errors.push(`${where}: id ${data?.id} must equal the file name`);
    const persons = data?.persons?.length ?? 0;
    const seen = new Set();
    for (const { verb, forms = [] } of data?.verbs ?? []) {
      if (seen.has(verb)) errors.push(`${where}: verb ${verb} appears twice`);
      seen.add(verb);
      if (forms.length !== persons)
        errors.push(`${where}: verb ${verb} has ${forms.length} forms for ${persons} persons`);
      if (forms.every((f) => f === null)) errors.push(`${where}: verb ${verb} has no form`);
    }
  }
  return errors;
}

const asList = (v) => (Array.isArray(v) ? v : v == null ? [] : [v]);

// pack = language/addon data, categories = [{ file: "<id>", data }]
// Card ids are unique per pack (progress key <packId>/<cardId>, §7); retired ids stay retired.
export function checkCards(pack, categories) {
  const errors = [];
  const warnings = [];
  const seen = new Map();
  for (const { file, data } of categories) {
    if (data?.id !== file) errors.push(`categories/${file}.yaml: id ${data?.id} must equal the file name`);
    for (const card of data?.cards ?? []) {
      const where = `categories/${file}.yaml: card ${card.id}`;
      if (seen.has(card.id))
        errors.push(`${where}: duplicate id (also in categories/${seen.get(card.id)}.yaml)`);
      else seen.set(card.id, file);
      // D17: alternatives are lists, never "a/b"
      for (const term of asList(card.term))
        if (term.includes("/"))
          warnings.push(`${where}: "/" in term "${term}" – use a list for alternatives`);
      for (const [lang, tr] of Object.entries(card.tr ?? {}))
        for (const text of asList(tr))
          if (text.includes("/"))
            warnings.push(`${where}: "/" in tr.${lang} "${text}" – use a list for alternatives`);
    }
  }
  for (const { id, replacedBy } of pack?.retired ?? []) {
    if (seen.has(id))
      errors.push(`retired: ${id} is retired but still used in categories/${seen.get(id)}.yaml`);
    if (replacedBy && !seen.has(replacedBy))
      errors.push(`retired: ${id} is replaced by unknown card ${replacedBy}`);
  }
  return { errors, warnings };
}

// packs = [{ kind, id, data }] for the whole tree → errors about relations between packs (§5.3)
export function checkPackSet(packs) {
  const errors = [];
  const warnings = [];
  const byKind = (kind) => packs.filter((p) => p.kind === kind);
  const ids = (kind) => new Set(byKind(kind).map((p) => p.id));
  for (const kind of ["language", "addon", "design", "ui"]) {
    const seen = new Set();
    for (const { id } of byKind(kind)) {
      if (seen.has(id)) errors.push(`${kind} ${id}: id used twice`);
      seen.add(id);
    }
  }
  const languages = new Map(byKind("language").map((p) => [p.id, p.data]));
  const designs = ids("design");
  const uis = ids("ui");

  for (const { id, data } of byKind("addon")) {
    const base = languages.get(data.extends);
    if (languages.has(id)) errors.push(`addon ${id}: id equals a language id (one progress namespace, §5.3)`);
    if (!id.startsWith(`${data.extends}-`)) errors.push(`addon ${id}: id must start with "${data.extends}-"`);
    if (!base) {
      errors.push(`addon ${id}: extends unknown language ${data.extends}`);
      continue;
    }
    for (const cat of data.categories ?? [])
      if (base.categories?.includes(cat))
        errors.push(`addon ${id}: category ${cat} collides with ${data.extends}`);
  }
  for (const [id, data] of languages)
    if (!designs.has(data.design)) errors.push(`language ${id}: design ${data.design} does not exist`);
  for (const { id, data } of byKind("design"))
    for (const lang of data.for ?? [])
      if (!languages.has(lang)) warnings.push(`design ${id}: for lists unknown language ${lang}`);
  for (const { id, data } of byKind("ui")) {
    if (data.fallback && !uis.has(data.fallback))
      errors.push(`ui ${id}: fallback ${data.fallback} does not exist`);
  }
  if (byKind("ui").length && !uis.has("en")) errors.push("ui en is missing (it is the reference, §5.5)");
  return { errors, warnings };
}

// Packs are data only (AGENTS.md): no remote URLs except https:// in `sources`, which the schema enforces.
// A URL in a card, a UI string or a token would make the app fetch or link to third parties (§12).
const REMOTE =
  /\b(?:https?|ftp|wss?):\/\/|(?:^|[\s("'])\/\/[a-z0-9-]+\.[a-z]|\bwww\.[a-z0-9-]+\.[a-z]|\burl\(/i;

// Parsed pack or category file → ["<path>: remote URL …"]; the top-level `sources` list is skipped
export function findRemoteUrls(data, path = "") {
  const found = [];
  const walk = (value, at) => {
    if (typeof value === "string") {
      if (REMOTE.test(value))
        found.push(`${at || "(root)"}: remote URL not allowed in pack data: ${value.slice(0, 80)}`);
    } else if (Array.isArray(value)) {
      for (const [i, v] of value.entries()) walk(v, `${at}[${i}]`);
    } else if (value && typeof value === "object")
      for (const [k, v] of Object.entries(value)) {
        if (at === path && k === "sources") continue;
        if (REMOTE.test(k))
          found.push(`${at || "(root)"}: remote URL not allowed in a key: ${k.slice(0, 80)}`);
        walk(v, at ? `${at}.${k}` : k);
      }
  };
  walk(data, path);
  return found;
}

// new-pack (scripts/build/new-pack.mjs) marks the content an author must fill in with "TODO". A
// leftover marker is valid data, so it is a warning, but it must not reach learners unnoticed.
// Parsed file → ["<path>: TODO left from new-pack: …"]; only string values, YAML comments are gone.
export function findTodos(data) {
  const found = [];
  const walk = (value, at) => {
    if (typeof value === "string") {
      if (/\bTODO\b/.test(value))
        found.push(`${at || "(root)"}: TODO left from new-pack: ${value.slice(0, 80)}`);
    } else if (Array.isArray(value)) {
      for (const [i, v] of value.entries()) walk(v, `${at}[${i}]`);
    } else if (value && typeof value === "object")
      for (const [k, v] of Object.entries(value)) walk(v, at ? `${at}.${k}` : k);
  };
  walk(data, "");
  return found;
}

// "{name}" placeholders of a string or plural object, sorted and unique
export function placeholders(value) {
  const texts = typeof value === "string" ? [value] : Object.values(value ?? {});
  const names = new Set();
  for (const text of texts) for (const [, name] of text.matchAll(/\{([^{}]*)\}/g)) names.add(name);
  return [...names].sort();
}

// ui = strings of a translation, reference = strings of en (§5.5): keys exist there, same placeholders.
// Plural forms are compared as a whole: "one" may leave out {count}, the entry may not.
export function checkUiStrings(strings = {}, reference = {}) {
  const errors = [];
  for (const [key, value] of Object.entries(strings)) {
    if (!(key in reference)) {
      errors.push(`strings.${key}: not in the reference en.yaml`);
      continue;
    }
    const want = placeholders(reference[key]).join(", ");
    const got = placeholders(value).join(", ");
    if (want !== got) errors.push(`strings.${key}: placeholders {${got}} ≠ en {${want}}`);
  }
  return errors;
}

// Byte sizes of a design's files → errors (§15: design incl. mascot ≤ 20 KB, font ≤ 80 KB)
export function checkDesignSizes({ yaml = 0, mascot = 0, font = 0 }) {
  const errors = [];
  if (yaml + mascot > LIMITS.designWithMascot)
    errors.push(`design.yaml + mascot: ${yaml + mascot} bytes > ${LIMITS.designWithMascot}`);
  if (font > LIMITS.font) errors.push(`font: ${font} bytes > ${LIMITS.font}`);
  return errors;
}
