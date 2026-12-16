// Import of the cards from the earlier one-language apps (¡Vamos! = spanish-learning-app,
// Cheerio! = english-learning-app) into language packs (ARCHITECTURE §5.2, D35).
// Their data are German ↔ target pairs, so every pair gives two cards: one in the target-language
// pack (term = target, tr.de) and one in the German pack (term = German, tr.<target>). That is
// how a pack "works in both directions": a German speaker learns es, a Spanish speaker learns de.
// Pure functions only; reading the old modules and writing YAML is done by build/import-legacy.mjs.

// German theme names of the old apps → category id, emoji, names. A new theme in the old apps
// fails the import until it gets a row here (ids are stable forever, so no automatic slugs).
export const THEMES = {
  Restaurant: { id: "restaurant", emoji: "🍽️", en: "Restaurant", es: "Restaurante" },
  Schule: { id: "school", emoji: "🏫", en: "School", es: "Escuela" },
  Arbeit: { id: "work", emoji: "💼", en: "Work", es: "Trabajo" },
  Freizeit: { id: "free-time", emoji: "🏖️", en: "Free time", es: "Tiempo libre" },
  "Auf dem Klo": { id: "toilet", emoji: "🚽", en: "On the loo", es: "En el baño" },
  Einkaufen: { id: "shopping", emoji: "🛒", en: "Shopping", es: "De compras" },
  Begrüßungen: { id: "greetings", emoji: "👋", en: "Greetings", es: "Saludos" },
  Verabschiedungen: { id: "goodbyes", emoji: "🚪", en: "Goodbyes", es: "Despedidas" },
  Reisen: { id: "travel", emoji: "✈️", en: "Travel", es: "Viajes" },
  Familie: { id: "family", emoji: "👪", en: "Family", es: "Familia" },
  Wetter: { id: "weather", emoji: "🌦️", en: "Weather", es: "El clima" },
  Gesundheit: { id: "health", emoji: "🩺", en: "Health", es: "Salud" },
  Wohnen: { id: "home", emoji: "🏠", en: "Home", es: "Vivienda" },
  Gefühle: { id: "feelings", emoji: "😊", en: "Feelings", es: "Sentimientos" },
  Tiere: { id: "animals", emoji: "🐾", en: "Animals", es: "Animales" },
  Kleidung: { id: "clothes", emoji: "👕", en: "Clothes", es: "Ropa" },
  Sport: { id: "sport", emoji: "⚽", en: "Sport", es: "Deporte" },
  Natur: { id: "nature", emoji: "🌳", en: "Nature", es: "Naturaleza" },
  Verkehr: { id: "traffic", emoji: "🚦", en: "Traffic", es: "Tráfico" },
  Körper: { id: "body", emoji: "💪", en: "Body", es: "El cuerpo" },
  Kochen: { id: "cooking", emoji: "🍳", en: "Cooking", es: "Cocina" },
  Stadt: { id: "city", emoji: "🏙️", en: "City", es: "La ciudad" },
  Zeit: { id: "time", emoji: "⏰", en: "Time", es: "El tiempo" },
  Technik: { id: "technology", emoji: "💻", en: "Technology", es: "Tecnología" },
  Farben: { id: "colours", emoji: "🎨", en: "Colours", es: "Colores" },
  Kultur: { id: "culture", emoji: "🎭", en: "Culture", es: "Cultura" },
  Berufe: { id: "jobs", emoji: "🧑‍🔧", en: "Jobs", es: "Profesiones" },
  Feste: { id: "celebrations", emoji: "🎉", en: "Celebrations", es: "Fiestas" },
};

// Word lists of the old apps (wortlisten-daten.js, one list per part of speech) → category per list.
// Words that also have a card carry a theme there and are skipped; the rest get A1/A2 (maintainer
// decision 2026-12-16, D52). Articles have no `pos` value in the schema.
export const WORD_CLASSES = {
  Nomen: { id: "nouns", emoji: "🏷️", en: "Nouns", es: "Sustantivos", pos: "noun" },
  Verben: { id: "verbs", emoji: "🏃", en: "Verbs", es: "Verbos", pos: "verb" },
  Adjektive: { id: "adjectives", emoji: "✨", en: "Adjectives", es: "Adjetivos", pos: "adj" },
  Artikel: { id: "articles", emoji: "🔤", en: "Articles", es: "Artículos" },
  Pronomen: { id: "pronouns", emoji: "🙋", en: "Pronouns", es: "Pronombres", pos: "pron" },
  Zahlwörter: { id: "numbers", emoji: "🔢", en: "Numbers", es: "Números", pos: "num" },
  Adverbien: { id: "adverbs", emoji: "⏩", en: "Adverbs", es: "Adverbios", pos: "adv" },
  Präpositionen: { id: "prepositions", emoji: "📍", en: "Prepositions", es: "Preposiciones", pos: "prep" },
  Konjunktionen: { id: "conjunctions", emoji: "🔗", en: "Conjunctions", es: "Conjunciones", pos: "conj" },
  Interjektionen: {
    id: "interjections",
    emoji: "❗",
    en: "Interjections",
    es: "Interjecciones",
    pos: "interj",
  },
};

// Theme or word-class row of a category (both tables share the id space).
const categoryOf = (theme) => THEMES[theme] ?? WORD_CLASSES[theme];

const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];

// Comma lists in the old data that are one answer, not alternatives.
const NO_SPLIT = new Set(["die kleine, unbemerkte Ausgabe", "fine, thanks", "gut, danke"]);
// A part after a comma that starts like this continues the phrase (relative or other clause).
const CLAUSE = /^(?:(?:der|die|das|dem|den)\s+[a-zäöüß„"]|ohne\b|in dem\b|wenn\b|dass\b|weil\b|um\b|[„"])/;

// Splits at `sep` outside "(…)".
function splitOutside(text, sep) {
  const parts = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === "(") depth++;
    else if (c === ")") depth = Math.max(0, depth - 1);
    else if (depth === 0 && text.startsWith(sep, i)) {
      parts.push(text.slice(start, i));
      start = i + sep.length;
      i += sep.length - 1;
    }
  }
  parts.push(text.slice(start));
  return parts.map((p) => p.trim()).filter(Boolean);
}

function splitCommas(text) {
  if (NO_SPLIT.has(text)) return [text];
  const hintMatch = text.match(/\s*(\([^()]*\))$/);
  const body = hintMatch ? text.slice(0, hintMatch.index) : text;
  // whole sentences ("Sehr erfreut, Sie kennenzulernen.", "¿qué pasa, tío?") stay one answer
  if (/[.?!]$/.test(body)) return [text];
  const parts = splitOutside(body, ",");
  if (parts.length < 2 || parts.slice(1).some((p) => CLAUSE.test(p))) return [text];
  // a trailing hint belongs to every alternative, unless an earlier one has its own hint
  const hint = hintMatch?.[1];
  if (!hint) return parts;
  if (parts.slice(0, -1).some((p) => p.includes("("))) {
    parts[parts.length - 1] += ` ${hint}`;
    return parts;
  }
  return parts.map((p) => `${p} ${hint}`);
}

// "der Lehrer / die Lehrerin", "pauken, büffeln" → list of complete answers (D17); one answer stays a string.
export function splitAnswers(text) {
  const out = [];
  for (const part of splitOutside(text.trim(), " / ")) {
    for (const answer of splitCommas(part))
      for (const form of splitOutside(expandSlashArticles(answer), " / "))
        if (!out.includes(form)) out.push(form);
  }
  return out.length === 1 ? out[0] : out;
}

export const asList = (value) => (Array.isArray(value) ? value : [value]);

// Card id from a term: ASCII kebab-case (D: ids stable forever, ^[a-z0-9]+(-[a-z0-9]+)*$, ≤ 64).
export function slugId(term) {
  const ascii = term
    .replace(/ä/gi, "ae")
    .replace(/ö/gi, "oe")
    .replace(/ü/gi, "ue")
    .replace(/ß/g, "ss")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\([^)]*\)/g, " ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  if (ascii.length <= 56) return ascii || "card";
  return ascii.slice(0, 56).replace(/-[^-]*$/, "");
}

// The old card objects: { <spanisch|englisch>, deutsch, beispiel, beispiel_deutsch }.
// sources = [woerter, woerterExtra] → flat pairs in source order.
export function readPairs(sources) {
  const pairs = [];
  for (const source of sources) {
    for (const [theme, byLevel] of Object.entries(source)) {
      if (!THEMES[theme])
        throw new Error(`unknown theme "${theme}" – add it to THEMES in scripts/lib/legacy.mjs`);
      for (const [level, words] of Object.entries(byLevel)) {
        if (!LEVELS.includes(level)) throw new Error(`unknown level "${level}" in theme "${theme}"`);
        for (const word of words) {
          const key = Object.keys(word).find((k) => !["deutsch", "beispiel", "beispiel_deutsch"].includes(k));
          if (!key || !word.deutsch)
            throw new Error(`card without target or German text in "${theme}" ${level}`);
          pairs.push({
            theme,
            level,
            target: word[key],
            de: word.deutsch,
            example: word.beispiel,
            exampleDe: word.beispiel_deutsch,
          });
        }
      }
    }
  }
  return pairs;
}

// "pequeño, -a" → "pequeño / pequeña", "quinientos, -as" → "… / quinientas" (Spanish word lists
// give the feminine form as an ending). Other terms stay as they are.
export function expandEnding(term) {
  const m = term.match(/^(.+), -(a|as)$/);
  if (!m) return term;
  const [, base, ending] = m;
  if (ending === "a") return `${base} / ${base.endsWith("o") ? base.slice(0, -1) : base}a`;
  if (base.endsWith("os")) return `${base} / ${base.slice(0, -2)}as`;
  throw new Error(`unknown ending in "${term}"`);
}

// "der/die Fremde" → "der Fremde / die Fremde" (word lists write both genders with a bare slash).
export function expandSlashArticles(text) {
  const m = text.match(/^((?:der|die|das)(?:\/(?:der|die|das))+) (.+)$/);
  return m
    ? m[1]
        .split("/")
        .map((article) => `${article} ${m[2]}`)
        .join(" / ")
    : text;
}

// The old word lists: listen = [{ titel, woerter: [[target, deutsch, grammatik, thema]] }],
// beispielsaetze = { <titel>: { <target>: [sentence, German sentence] } }. Words with a theme are
// cards already. The rest keep source order (roughly common → rare): first half A1, the rest A2.
export function readWordLists(listen, beispielsaetze = {}) {
  const pairs = [];
  for (const { titel, woerter } of listen) {
    const wc = WORD_CLASSES[titel];
    if (!wc)
      throw new Error(`unknown word list "${titel}" – add it to WORD_CLASSES in scripts/lib/legacy.mjs`);
    const words = woerter.filter((w) => !w[3]);
    const half = Math.ceil(words.length / 2);
    words.forEach(([target, de], i) => {
      if (!target || !de) throw new Error(`word without target or German text in list "${titel}"`);
      const [example, exampleDe] = beispielsaetze[titel]?.[target] ?? [];
      const pair = {
        theme: titel,
        level: i < half ? "A1" : "A2",
        target: expandEnding(target),
        de,
        example,
        exampleDe,
      };
      if (wc.pos) pair.pos = wc.pos;
      pairs.push(pair);
    });
  }
  return pairs;
}

// Lookup keys of a card: one per form, so "der Lehrer" finds ["der Lehrer", "die Lehrerin"].
export const termKeys = (categoryId, term) => asList(term).map((t) => `${categoryId}|${t.toLowerCase()}`);

// Lookup map termKeys → id of the cards in the current files. Two cards may share a form ("der, die,
// das" and "die"), so every card's first form is entered before any other form: each card finds
// its own id again on the next import instead of a neighbour's.
export function indexIds(files) {
  const index = new Map();
  for (const pass of [0, 1]) {
    for (const { id: categoryId, cards = [] } of files) {
      for (const card of cards) {
        const keys = termKeys(categoryId, card.term);
        for (const key of pass === 0 ? keys.slice(0, 1) : keys.slice(1))
          if (!index.has(key)) index.set(key, card.id);
      }
    }
  }
  return index;
}

function union(a, b) {
  const out = [...asList(a)];
  for (const x of asList(b)) if (!out.includes(x)) out.push(x);
  return out.length === 1 ? out[0] : out;
}

// One direction: cards whose term is in `termLang`, translated into the other side.
// pairsByLang = { es: pairs, en: pairs }; termLang = "es" (term = target, tr.de) or "de" (term = German, tr.es/tr.en).
// Cards in the same category that share a form → one card (forms and translations merged, lowest level).
export function buildDirection(pairsByLang, termLang) {
  const categories = new Map(); // id → { theme, cards: Map termKey → card }
  for (const [lang, pairs] of Object.entries(pairsByLang)) {
    for (const p of pairs) {
      const forward = termLang !== "de";
      const trLang = forward ? "de" : lang;
      const term = splitAnswers(forward ? p.target : p.de);
      const tr = splitAnswers(forward ? p.de : p.target);
      const text = forward ? p.example : p.exampleDe;
      const exampleTr = forward ? p.exampleDe : p.example;
      const theme = categoryOf(p.theme);
      if (!categories.has(theme.id))
        categories.set(theme.id, { theme: p.theme, cards: [], byForm: new Map() });
      const category = categories.get(theme.id);
      const keys = termKeys(theme.id, term);
      const card = keys.map((k) => category.byForm.get(k)).find(Boolean);
      if (!card) {
        const fresh = { level: p.level, term, tr: { [trLang]: tr } };
        if (p.pos) fresh.pos = p.pos;
        if (text) fresh.example = { text, tr: exampleTr ? { [trLang]: exampleTr } : {} };
        category.cards.push(fresh);
        for (const k of keys) category.byForm.set(k, fresh);
        continue;
      }
      card.term = union(card.term, term);
      for (const k of keys) category.byForm.set(k, card);
      if (LEVELS.indexOf(p.level) < LEVELS.indexOf(card.level)) card.level = p.level;
      card.tr[trLang] = card.tr[trLang] ? union(card.tr[trLang], tr) : tr;
      // the first example stays; its translation is only added when the sentence is the same
      if (card.example && card.example.text === text && exampleTr && !card.example.tr[trLang])
        card.example.tr[trLang] = exampleTr;
    }
  }
  return categories;
}

// Gives every card an id. `existing` = Map from termKeys() → id of the cards in the current files,
// `reserved` = every id already used or retired, so a new card never takes an old id.
export function assignIds(categories, existing = new Map(), reserved = new Set()) {
  const taken = new Set(); // ids given in this run
  const blocked = (id) => taken.has(id) || reserved.has(id);
  const out = [];
  for (const [categoryId, { theme, cards }] of categories) {
    const list = [];
    for (const card of cards) {
      let id = termKeys(categoryId, card.term)
        .map((k) => existing.get(k))
        .find((found) => found && !taken.has(found));
      if (!id) {
        const base = slugId(asList(card.term)[0]);
        id = base;
        if (blocked(id)) id = `${base}-${categoryId}`;
        for (let n = 2; blocked(id); n++) id = `${base}-${categoryId}-${n}`;
      }
      taken.add(id);
      list.push({ id, ...card });
    }
    out.push({ id: categoryId, theme, cards: list });
  }
  return out;
}

// Category file content (schemas/category.schema.yaml) in a stable key order.
export function categoryDocument({ id, theme, cards }) {
  const t = categoryOf(theme);
  return {
    id,
    name: { en: t.en, de: theme, es: t.es },
    emoji: t.emoji,
    cards: cards.map((c) => {
      const card = { id: c.id, level: c.level, term: c.term };
      if (c.pos) card.pos = c.pos;
      card.tr = c.tr;
      if (c.example) {
        card.example = { text: c.example.text };
        if (Object.keys(c.example.tr).length) card.example.tr = c.example.tr;
      }
      return card;
    }),
  };
}
