// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 The Free Language Learning App contributors
// Grammar tables of a language pack (ARCHITECTURE §5.2) and the "verb forms" exercise built from them:
// a table names the persons, each verb lists one form per person (null = no form). Pure logic, no DOM;
// random = () => [0, 1) is passed in so tests can fix it.

const CEFR = ["A1", "A2", "B1", "B2", "C1", "C2"];

// Questions in one verb-forms round, unless the table has fewer pairs of verb and person
export const VERB_FORMS_ROUND = 10;

// Tables of the pack up to the course level; a table without level is for every level
export function grammarTables(pack, level) {
  const max = CEFR.indexOf(level);
  return (pack?.grammar ?? []).filter(
    (table) => table.kind === "conjugation" && (!table.level || max < 0 || CEFR.indexOf(table.level) <= max),
  );
}

// Pairs of verb and person that have a form, i.e. the possible questions of a table
export function verbFormCount(table) {
  return (table?.verbs ?? []).reduce((n, v) => n + (v.forms ?? []).filter((f) => f != null).length, 0);
}

// → [{ verb, tr, person, forms }] – up to `count` distinct questions in random order (Fisher–Yates).
// forms = the accepted answers (string or list, first = shown), as answer-check.js takes them.
export function verbFormRound(table, random, count = VERB_FORMS_ROUND) {
  const all = [];
  for (const { verb, tr, forms = [] } of table?.verbs ?? [])
    forms.forEach((form, i) => {
      if (form != null && i < table.persons.length)
        all.push({ verb, tr, person: table.persons[i], forms: form });
    });
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.min(i, Math.floor(random() * (i + 1)));
    [all[i], all[j]] = [all[j], all[i]];
  }
  return all.slice(0, Math.max(0, count));
}
