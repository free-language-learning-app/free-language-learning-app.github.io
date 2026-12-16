import assert from "node:assert/strict";
import { test } from "node:test";
import {
  assignIds,
  buildDirection,
  categoryDocument,
  expandEnding,
  expandSlashArticles,
  indexIds,
  readPairs,
  readWordLists,
  slugId,
  splitAnswers,
  THEMES,
  termKeys,
} from "../../scripts/lib/legacy.mjs";
import { LEGACY_THEME_IDS } from "../../src/core/legacy-import.js";

test("splitAnswers: slash and comma lists become complete answers (D17)", () => {
  assert.equal(splitAnswers("die Rechnung"), "die Rechnung");
  assert.deepEqual(splitAnswers("der Lehrer / die Lehrerin"), ["der Lehrer", "die Lehrerin"]);
  assert.deepEqual(splitAnswers("pauken, büffeln"), ["pauken", "büffeln"]);
  assert.deepEqual(splitAnswers("voll / satt"), ["voll", "satt"]);
});

test("splitAnswers: a trailing hint goes to every alternative, an own hint stays put", () => {
  assert.deepEqual(splitAnswers("lernen, wiederholen (für eine Prüfung)"), [
    "lernen (für eine Prüfung)",
    "wiederholen (für eine Prüfung)",
  ]);
  assert.deepEqual(splitAnswers("die Herde (Schafe), der Schwarm (Vögel)"), [
    "die Herde (Schafe)",
    "der Schwarm (Vögel)",
  ]);
  assert.equal(
    splitAnswers("danebenliegen (derb, wörtl. neben den Topf pinkeln)"),
    "danebenliegen (derb, wörtl. neben den Topf pinkeln)",
  );
});

test("splitAnswers: sentences, clauses and listed phrases stay one answer", () => {
  for (const text of [
    "Sehr erfreut, Sie kennenzulernen.",
    "¿qué pasa, tío?",
    "was geht, Alter? (ugs.)",
    "gehen, ohne sich zu verabschieden",
    "der Beifahrer, der ständig dazwischenredet",
    "Urlaub, in dem man dasselbe tut wie bei der Arbeit",
    "jemand, der „nicht vor meiner Haustür“ sagt",
    "die kleine, unbemerkte Ausgabe",
    "gut, danke",
  ])
    assert.equal(splitAnswers(text), text);
  assert.deepEqual(splitAnswers("Danke, Kumpel! / Hallo! (brit. ugs.)"), [
    "Danke, Kumpel!",
    "Hallo! (brit. ugs.)",
  ]);
});

test("slugId: ASCII kebab-case, umlauts spelled out, hints dropped", () => {
  assert.equal(slugId("die Rechnung"), "die-rechnung");
  assert.equal(slugId("¿Qué tal?"), "que-tal");
  assert.equal(slugId("die Größe"), "die-groesse");
  assert.equal(slugId("das Klo (ugs.)"), "das-klo");
  assert.equal(slugId("el año"), "el-ano");
  assert.ok(slugId("a ".repeat(60)).length <= 56);
});

const es = {
  Restaurant: {
    A1: [
      {
        spanisch: "la cuenta",
        deutsch: "die Rechnung",
        beispiel: "La cuenta, por favor.",
        beispiel_deutsch: "Die Rechnung, bitte.",
      },
    ],
  },
  Schule: {
    A1: [
      {
        spanisch: "el profesor",
        deutsch: "der Lehrer",
        beispiel: "El profesor habla.",
        beispiel_deutsch: "Der Lehrer spricht.",
      },
    ],
  },
};
const en = {
  Restaurant: {
    A2: [
      {
        englisch: "bill",
        deutsch: "die Rechnung",
        beispiel: "The bill, please.",
        beispiel_deutsch: "Die Rechnung, bitte.",
      },
    ],
  },
  Schule: {
    A1: [
      {
        englisch: "teacher",
        deutsch: "der Lehrer / die Lehrerin",
        beispiel: "The teacher talks.",
        beispiel_deutsch: "Die Lehrerin redet.",
      },
    ],
  },
};

test("readPairs: finds the target field, rejects unknown themes", () => {
  const pairs = readPairs([es]);
  assert.equal(pairs.length, 2);
  assert.deepEqual(pairs[0], {
    theme: "Restaurant",
    level: "A1",
    target: "la cuenta",
    de: "die Rechnung",
    example: "La cuenta, por favor.",
    exampleDe: "Die Rechnung, bitte.",
  });
  assert.throws(() => readPairs([{ Mond: { A1: [] } }]), /unknown theme "Mond"/);
});

test("buildDirection: forward pack has term in the target language and tr.de", () => {
  const [cat] = assignIds(buildDirection({ es: readPairs([es]) }, "es"));
  assert.equal(cat.id, "restaurant");
  assert.deepEqual(cat.cards[0], {
    id: "la-cuenta",
    level: "A1",
    term: "la cuenta",
    tr: { de: "die Rechnung" },
    example: { text: "La cuenta, por favor.", tr: { de: "Die Rechnung, bitte." } },
  });
});

test("buildDirection: reverse pack merges both languages on a shared German form", () => {
  const cats = assignIds(buildDirection({ es: readPairs([es]), en: readPairs([en]) }, "de"));
  const bill = cats[0].cards[0];
  assert.equal(bill.level, "A1"); // the lower level wins
  assert.deepEqual(bill.tr, { es: "la cuenta", en: "bill" });
  // same German sentence → its English translation is added to the first example
  assert.deepEqual(bill.example.tr, { es: "La cuenta, por favor.", en: "The bill, please." });
  const teacher = cats[1].cards[0];
  assert.deepEqual(teacher.term, ["der Lehrer", "die Lehrerin"]);
  assert.deepEqual(teacher.tr, { es: "el profesor", en: "teacher" });
  assert.deepEqual(teacher.example.tr, { es: "El profesor habla." }); // other sentence: not added
});

test("assignIds: keeps existing ids, never reuses reserved ones, suffixes clashes", () => {
  const cats = buildDirection({ es: readPairs([es]) }, "es");
  const existing = new Map([[termKeys("school", "el profesor")[0], "profe"]]);
  const out = assignIds(cats, existing, new Set(["profe", "la-cuenta"]));
  assert.equal(out[0].cards[0].id, "la-cuenta-restaurant");
  assert.equal(out[1].cards[0].id, "profe");
});

test("categoryDocument: names in en, de, es and the schema's key order", () => {
  const [cat] = assignIds(buildDirection({ es: readPairs([es]) }, "es"));
  const doc = categoryDocument(cat);
  assert.deepEqual(Object.keys(doc), ["id", "name", "emoji", "cards"]);
  assert.deepEqual(doc.name, { en: "Restaurant", de: "Restaurant", es: "Restaurante" });
});

test("expandEnding: Spanish feminine endings become a second form", () => {
  assert.equal(expandEnding("pequeño, -a"), "pequeño / pequeña");
  assert.equal(expandEnding("español, -a"), "español / española");
  assert.equal(expandEnding("quinientos, -as"), "quinientos / quinientas");
  assert.equal(expandEnding("tanto … como"), "tanto … como");
  assert.throws(() => expandEnding("seis, -as"), /unknown ending/);
});

test("readWordLists: skips words with a card, halves A1/A2 in source order, sets pos and examples", () => {
  const listen = [
    {
      titel: "Adjektive",
      woerter: [
        ["bueno, -a", "gut", "", "Restaurant A1"],
        ["grande", "groß"],
        ["alto, -a", "hoch"],
        ["feo, -a", "hässlich"],
      ],
    },
    { titel: "Artikel", woerter: [["el", "der", "bestimmt"]] },
  ];
  const pairs = readWordLists(listen, { Adjektive: { grande: ["Es grande.", "Es ist groß."] } });
  assert.deepEqual(
    pairs.map((p) => [p.target, p.level, p.pos]),
    [
      ["grande", "A1", "adj"],
      ["alto / alta", "A1", "adj"],
      ["feo / fea", "A2", "adj"],
      ["el", "A1", undefined],
    ],
  );
  assert.equal(pairs[0].example, "Es grande.");
  assert.equal(pairs[0].exampleDe, "Es ist groß.");
  assert.throws(() => readWordLists([{ titel: "Partikeln", woerter: [] }]), /WORD_CLASSES/);
});

test("buildDirection + categoryDocument: word-list cards keep pos and get a word-class category", () => {
  const pairs = readWordLists([{ titel: "Verben", woerter: [["ser", "sein"]] }]);
  const [doc] = assignIds(buildDirection({ es: pairs }, "es")).map(categoryDocument);
  assert.equal(doc.id, "verbs");
  assert.deepEqual(doc.name, { en: "Verbs", de: "Verben", es: "Verbos" });
  assert.deepEqual(Object.keys(doc.cards[0]), ["id", "level", "term", "pos", "tr"]);
});

test("indexIds: a card's first form beats a neighbour that shares the form", () => {
  const index = indexIds([
    {
      id: "articles",
      cards: [
        { id: "der", term: ["der", "die", "das"] },
        { id: "die", term: "die" },
      ],
    },
  ]);
  assert.equal(index.get("articles|der"), "der");
  assert.equal(index.get("articles|die"), "die");
  assert.equal(index.get("articles|das"), "der");
});

test("expandSlashArticles: both genders become two complete answers", () => {
  assert.equal(expandSlashArticles("der/die Fremde"), "der Fremde / die Fremde");
  assert.equal(expandSlashArticles("der/die/das (Relativ)"), "der (Relativ) / die (Relativ) / das (Relativ)");
  assert.equal(expandSlashArticles("die Rechnung"), "die Rechnung");
  assert.deepEqual(splitAnswers("wer (Relativ), der/die (Relativ)"), [
    "wer (Relativ)",
    "der (Relativ)",
    "die (Relativ)",
  ]);
});

test("THEMES: category ids match LEGACY_THEME_IDS in core (progress import of the old apps)", () => {
  assert.deepEqual(LEGACY_THEME_IDS, Object.fromEntries(Object.entries(THEMES).map(([k, v]) => [k, v.id])));
});
