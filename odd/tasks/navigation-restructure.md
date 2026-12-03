# Navigation restructure: Phrasal / Re-write / Word Formation

Objective: reduce the top-level navigation to three sections and remove History, Admin, user identity, and the suggestion flow.
Branch: `feature/phrasal-verbs` (continues the current delivery, on top of `dab0301`).
Delivery: one work-unit commit, `refactor(nav): ...`.
Test runner: `node --test` via `npm test`; production build via `npm run build`.

## Specs

- **S1 — Navbar:** exactly three section buttons, in this order: `Phrasal`, `Re-write`, `Word Formation`. The brand click goes to the Re-write section. There is no `Practice`, `Timed Exam`, or `History` top-level button. There is no name pill and no Admin shield.
- **S2 — Re-write:** the section shows a sub-control with exactly two options, `Practice` and `Timed Exam`. `Practice` renders the existing `PracticeView`; `Timed Exam` renders the existing `ExamView`. Both views are reused, not rewritten.
- **S3 — Word Formation:** the section shows a `Word Formation` placeholder with the copy `Coming soon...`.
- **S4 — History removed:** `HistoryView.vue` is gone, there is no nav entry and no "View Score History" action, `b2_exam_history` and its read/write helpers are removed, and `submitExam` no longer writes a history record. The exam result shape is unchanged.
- **S5 — Admin / identity / suggestions removed:** `AdminView.vue`, `StudentNameModal.vue`, and `services/storage.js` are gone; no name or device props are passed; the app loads without asking for a name; the "Suggest alternative variant" UI and `submitSuggestion` service are removed because their only consumer was Admin.
- **S6 — Clean result:** no dangling imports or references to removed modules; `npm test` passes (49 pass, 0 fail, 1 pre-existing TODO); `npm run build` succeeds; `README.md` and `.env.example` reflect the new structure.

## Tasks

- **T1** · S1-S3 · delegated · create `RewriteView.vue` and `WordFormationView.vue`; wire `App.vue` and `Navbar.vue` to the three new sections. — done
- **T2** · S4-S5 · delegated · remove History/Admin/identity/suggestions from `exerciseService.js`, `PracticeView.vue`, `ExamView.vue`; delete the four obsolete files. — done
- **T3** · S6 · delegated · update `README.md` and `.env.example`; run `npm test` and `npm run build`; record evidence. — done

## Log

- **L1** (user request, verbatim): "Genial! Ahora desplega un agente y quiero que hagamos estas 2 cosas
1. Quiero que quitemos el tema de History. No vale la pena tenerlo
2. En la pestaña de practice, parece estar de más. Me gustaria hacer lo siguiente:
Me gustaría hacer que tenga eestos 3 titulos el navbar: Phrasal, Re-write, Word Formation
Dentro de Phrasal, estria lo que esta actualemnte.
Re-write tendria 2 opciones dentro (Practice) or (Timed-Exam) (Las opciones queya teenemos integradas)
Word-Formation: Por ahora dejaremos "Coming soon..."
Te parece? Hagamos un plan de implementación para incluir esto y quitar lo que te pedi!!"
- **L2** (user decision, verbatim): "Eliminamos todo. Incluyendo el apartado para seleccionar Usuario y ser Admin ! Ya no lo necesitaremos"
- **L3** (decision): continue on `feature/phrasal-verbs` (the nav needs the Phrasal view that lives there). Keep `PhrasalVerbsView.vue` and all phrasal data/services/tests untouched. Keep `submitExam`'s return shape identical; only drop the persisted history record and the student fields. Removing Admin also removes suggestion moderation, so the Practice "Suggest alternative" flow is removed with it.
- **L4** (assumption): default landing becomes Re-write → Practice.
- **L5** (implementation, T1-T3 done): created `RewriteView.vue` (segmented `Practice` / `Timed Exam`, no props) and `WordFormationView.vue` (title `Word Formation`, copy `Coming soon...`). `App.vue` now has modes `rewrite | phrasal | word-formation` (default `rewrite`), keeps `PhrasalVerbsView` lazy, and passes only `:current-mode` / `@set-mode` to `Navbar`. `Navbar.vue` has exactly three buttons (`Phrasal`, `Re-write`, `Word Formation`), brand → `rewrite`. Removed History/Admin/identity/suggestions from `ExamView.vue` (`submitExam` called without student fields), `PracticeView.vue`, and `exerciseService.js` (return shape unchanged). Deleted `HistoryView.vue`, `AdminView.vue`, `StudentNameModal.vue`, `services/storage.js`. Updated `README.md` and `.env.example`.
- **L6** (verification):
  - `npm test` → `tests 50`, `pass 49`, `fail 0`, `todo 1` (pre-existing `gradeAnswer should require the keyword as a whole word`).
  - `npm run build` → `vite v5.4.21`, `✓ 1476 modules transformed`, `✓ built in 9.77s`, outputs `dist/index.html`, `index-*.css`, `PhrasalVerbsView-*.js`, `index-*.js`.
  - No component tests exist; RED/GREEN not applicable to this navigation/template restructure.
- **L7** (verification/evidence): commit `322c95a` `refactor(nav): restructure sections and remove history/admin` (14 files, +123/−1139). Build after the change: initial bundle 450.98 kB / 109.22 kB gzip (down ~31 kB); lazy Phrasal chunk 49.17 kB / 13.27 kB gzip. `gentle-ai review assess --base-ref main --committed-only`: `risk: medium`, `review_due: false`, `review_due_reason: under_budget`, `changed_paths: 20`, `changed_lines: 3712`; no native review started. Manual UI smoke (three nav sections, Re-write sub-tabs, Word Formation placeholder, no Admin/History remnants) still pending with the human.
