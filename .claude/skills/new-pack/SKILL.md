---
name: new-pack
description: Create or change a pack of the Free Language Learning App – a language pack (cards, categories, grammar), an addon with extra categories, a design pack (colors, mascot, humor) or a UI translation – and validate it against the YAML schemas. Use for "neue Sprache", "Kategorie hinzufügen", "Design-Paket", "Übersetzung der Oberfläche", reviewing a pack PR, or any edit under packs/.
---

# New or changed pack

**Model (Antigravity):** Routine pack work (scaffolding, bulk cards/translations, validation,
version bump) → delegate via `invoke_subagent` (`TypeName: "self"`, `Model: "Gemini Helium (Medium)"`).
Keep in the main agent (`Gemini Neon (Medium)`) for grammar design, new design packs/SVGs, or
non-trivial pack PR reviews.

Args: `<kind> <id>` with kind = `language` | `addon` | `design` | `ui` (or a path under `packs/`).
Formats: `node scripts/agent/md-section.mjs docs/ARCHITECTURE.md "5.<n>"` (5.2 language … 5.5 ui). If `schemas/` or `scripts/validate-packs.js` don't exist
yet (before Phase 2), say so and stop.

1. **Scaffold** (new pack): `npm run new-pack -- <kind> <id> --author <handle>` (validates right away; `TODO` markers to replace). Never copy a big existing pack by hand.
   Language packs es/en/de: edit the category files directly (the import from ¡Vamos!/Cheerio! is gone, D89);
   a new word in es or en usually belongs in the reverse de pack too (`tr` both ways).
   New learner language for an existing pack (e.g. `tr.fr` in de): `node scripts/build/card-translations.mjs`
   (`--list` → TSV, fill in, `--apply`), then `npm run format`.
2. **Fill in** following the rules for the kind in [rules.md](rules.md) (read only that kind's section).
   Big data files: write in chunks per category; don't read them back whole (grep ids).
3. **Validate:** `npm run validate` (whole tree, takes no path; against main: `npm run validate -- --base main`). Fix every error; mention warnings
   (coverage, contrast close to the limit, size). Design packs, already now:
   `node scripts/agent/svg-check.mjs packs/designs/<id>/*.svg` and
   `node scripts/agent/render-svg.mjs packs/designs/<id>/mascot.svg` (one PNG: sizes, light + dark).
4. **Version:** raise `version` (patch = fixes, minor = new cards/categories/translations,
   major = breaking). Never change or reuse an existing card id; retired ids go to `retired` with
   `replacedBy`.
5. **Check in the app** (once Phase 2 exists): `npm run dev`, open the course, do one card and one test
   question. Design packs: one screenshot light + dark (`npm run shot`).
6. Skill `session-end`.

**Reviewing a pack PR:** steps 3 and 4 plus [rules.md](rules.md) "All packs". Content changes only
under `packs/`? Then no code review is needed.
