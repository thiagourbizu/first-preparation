# Feature: Phrasal Verbs (Study + MCQ)

Objective: add a standalone Phrasal Verbs module to the B2 First Rewrite trainer: a searchable study list and a multiple-choice practice quiz.
Branch: `feature/phrasal-verbs` · Delivery: single PR to `main` when verified · Test runner: `node --test` (frontend)

## Specs

- **S1 — Scope (user decision, verbatim):** "Separate module, Study + MCQ." The module is standalone; phrasal-verb data must not be merged into the Cambridge Part 4 practice or exam pools.
- **S2 — Navigation:** the segmented navbar gains a `Phrasal` entry that opens a Phrasal Verbs view with two tabs: **Study** and **Practice**.
- **S3 — Study:** the Study tab lists every phrasal verb. Search matches the phrasal verb, English meaning, or Spanish meaning; a topic filter narrows the list. Each card shows the phrasal verb, English meaning, Spanish meaning, an example sentence, and a separable/transitive note.
- **S4 — Practice:** the Practice tab runs a multiple-choice quiz of 10 questions by default, mixing two types: (a) given the phrasal verb, choose the correct English meaning; (b) given the English meaning, choose the correct phrasal verb. Each question has four options and exactly one correct answer.
- **S5 — Feedback and progress:** every answer gives instant feedback (correct/incorrect) plus the phrasal verb, meanings, and example. Progress (`seen`, `correct`, `wrong`) persists in `localStorage` under `b2_pv_progress`; a "Review mistakes" action builds a quiz from entries answered wrong.
- **S6 — Data:** the dataset is an ES module at `frontend/src/data/phrasalVerbs.js` with at least 60 curated B2 entries. Definitions and examples are original (no copied third-party explanations). The Phrasal Verbs view is lazy-loaded with a dynamic `import()` so the dataset stays out of the initial bundle.
- **S7 — Verification:** pure logic (dataset shape, question building, correctness) is covered by `node --test`; `npm test` and `npm run build` pass.

## Tasks

- **T1** · S6 · inline · dataset `frontend/src/data/phrasalVerbs.js` + dataset validation test. — ✅ done
- **T2** · S4, S7 · inline · `frontend/src/services/phrasalVerbs.js` (search, quiz builders, progress) + unit tests. — ✅ done
- **T3** · S2, S3, S5 · inline · `frontend/src/views/PhrasalVerbsView.vue`. — ✅ done
- **T4** · S2 · inline · wire `App.vue` (lazy view, mode union, branch) and `Navbar.vue` (nav entry, responsive header). — ✅ done
- **T5** · S7 · inline · `npm test` + `npm run build`, local dev smoke check. — ✅ tests/build done; manual UI smoke check pending

## Evidence

- `npm test`: 49 passing, 0 failing, 1 pre-existing TODO (grader keyword whole-word gate).
- `npm run build`: succeeded. Lazy chunk `PhrasalVerbsView-*.js` = 29.35 kB (8.59 kB gzip), separate from the initial `index-*.js` (481.85 kB / 115.74 kB gzip), confirming the dataset is not in the initial bundle.
- Dataset: 72 unique B2 entries, original definitions/examples, topics and separable/transitive notes; validated by tests.
- `gentle-ai review assess --base-ref main --committed-only`: `risk: medium`, `review_due: false`, `review_due_reason: under_budget`. No native review started; the boundary stays pending until a high-risk commit or an explicit review request.

## Log

- **L1** (recorded request): user asked for a Phrasal Verbs study + practice feature for B2 students, asked what could be sourced from the internet to gather the relevant verbs, and asked for an agent-led plan.
- **L2** (verbatim, this session): "Separate module, Study + MCQ."
- **L3** (decision): dataset is an ES module (not raw `.json`) so the same file works under Vite and `node --test` without import-attribute differences; the view is lazy-loaded to protect the initial bundle. MVP uses two MCQ types (meaning and verb); typed gap-fill and FCE-style transformation are deferred.
- **L4** (decision): quiz options are seeded from the full dataset so a "Review mistakes" round with few entries still has four options.
