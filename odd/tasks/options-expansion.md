# Options expansion: web exercises and collection grouping

Objective: add web-sourced B2 First Part 1 multiple-choice cloze exercises, split Options into a class-book collection and one combined extra-practice collection, and randomize option positions on every exercise load.
Branch: `feature/options-expansion`.
Delivery: one work-unit commit on the feature branch; push and PR remain human decisions.
Test runner: `node --test` via `npm test`; production build via `npm run build`.

## Specs

- **S1 — Web exercises:** add nine new Options exercises, preserving source wording, four options per gap, answer keys, and explanations. Five come from EnglishRevealed and four from Flo-Joe.
- **S2 — Collections:** the `class-book` collection holds the 18 original class-book exercises plus the 4 Book 2 exercises (`Why we need to play`, `Home and abroad`, `New words for a dictionary`, `Memory`). Only the web exercises go into the single `extra` collection; do not split extra content by source.
- **S3 — Optional example:** EnglishRevealed exercises have no example gap 0 and must render without one. Flo-Joe exercises keep their example 0.
- **S4 — Regression coverage and build:** add tests for the 31-exercise catalog, collection counts, answer keys, placeholder order, optional examples, and source grouping. `npm test` passes and `npm run build` succeeds.
- **S5 — Randomized options:** every Options exercise shuffles its answer options independently on page load, exercise change, and restart, remapping the correct answer letter while preserving option text, explanations, and scoring.
- **S6 — Clearable selections:** clicking an already-selected Options answer clears that gap's selection.

## Tasks

- **T1** · S1-S4 · inline · add `optionsWeb.js`, collection metadata in `options.js`, optional-example handling and grouped selector in `OptionsView.vue`, and tests in `options.test.js`. — done
- **T2** · S2 · inline · move the 4 Book 2 exercises from `extra` to `class-book`; update collection counts and tests. — done
- **T3** · S5 · inline · add `shuffleOptions`/`shuffleOptionsExercise`, shuffle on initial load, exercise change, and Try again in `OptionsView.vue`, and add regression tests. — done
- **T4** · S6 · inline · allow clicking a selected option to clear it, add `toggleOptionsAnswer`, and test both selecting and clearing. — done

## Log

- **L1** (user request, verbatim): "Start the implementation please and scrap the information we need."
- **L2** (user decision, from the prior research phase): keep only the class book separate; place all other sources in the same extra category/folder.
- **L3** (implementation, T1 done): added `frontend/src/data/optionsWeb.js` with 5 EnglishRevealed exercises (`The Netherlands`, `The Story of Gold`, `Tourism`, `Keeping Kitten Healthy`, `The Giant Panda`) and 4 Flo-Joe exercises (`What is Genealogy`, `No More Classes`, `Write the Perfect Crime Novel`, `Environmental Concerns`). `options.js` now tags 18 class-book exercises and 13 extra exercises. `OptionsView.vue` renders grouped optgroups and hides the example block when an exercise has no example.
- **L4** (verification): `npm test` → `tests 107`, `pass 106`, `fail 0`, `todo 1` (pre-existing `gradeAnswer` TODO). `npm run build` → `vite v5.4.21`, `✓ 1492 modules transformed`, `✓ built in 9.55s`.
- **L5** (note): Flo-Joe's Environmental Concerns page has a misaligned answer array. Answers were solved from the text and options; gap 2 is `carries` (`carry on consuming`) and gap 3 is `just` (`just to stay alive`).
- **L6** (user request, verbatim): "We need to play
Home and Abroad
News words for a dictionary
Memory

These excerssies are in the  Extra - practice section.
I want to move them to the Class section ..."
- **L7** (implementation, T2 done): moved the 4 Book 2 exercises to `class-book`. Counts are now 22 class-book and 9 extra (only the 9 web exercises).
- **L8** (user request, verbatim): "Ok.

I want to make a big change in the Options section..

Well, in the options section now we have a list of different options but they dont change THEY place...

What I mean is, for example, if I do the first exercise and the answer say are A, B, B, B, C, C, C, D after that I could reload the page, and the answers will be the same.

I want to add some randomization in all the options exercises in which every time you reload the page or change from exercise, all the options could be relocated or changed the position to have a different answer and make me impossible to remember that answers and make me capable of doing exercises like with my knowledge, not with my memory..

Do it please! Before you should commit these two exercises to the main branch to correct them"
- **L9** (implementation, T3 done): added `shuffleOptions` and `shuffleOptionsExercise` in `services/options.js`. `OptionsView.vue` now shuffles each exercise's options on initial load, exercise change, and Try again, remapping the answer letter while preserving option text and scoring. Added regression tests for source immutability, option preservation, answer remapping, scoring, and differing arrangements.
- **L10** (main fix): committed the two malformed rewrite exercises (`#321` and `#501`) to `main` as `d273054`.
- **L11** (user request, verbatim): "Perfect. exactly what i wanted.

Now i want to change something.. when we are using the Options exercises when we select the option we want we cannot unmark it. I want to be able to UNMARK the options already marked.

After that, make the PR to the main branch"
- **L12** (implementation, T4 done): replaced the radio `v-model` with controlled checked state and a click toggle; `OptionsView.vue` now clears a gap's answer when its selected option is clicked again. Added `toggleOptionsAnswer` and a regression test. Added a UI hint about clearing selections.
