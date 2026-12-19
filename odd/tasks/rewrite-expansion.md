# Rewrite expansion: more internet-sourced exercises

Objective: add more Cambridge B2 First Part 4 rewrite exercises sourced from previously unscanned internet pages.
Branch: `feature/rewrite-expansion`.
Delivery: one work-unit commit on the feature branch; push and PR remain human decisions.
Test runner: `node --test` via `npm test`; production build via `npm run build`.

## Specs

- **S1 — New sources:** use multiple sub-agent scans to find B2 First Key Word Transformation exercises from web sources not already used by the dataset (existing page providers: `ESL Lounge`, `Flo-Joe`, `ENG Exam`, `ENG XAM`, and local `libro_clase`). Do not re-scan those existing pages.
- **S2 — Exercise fidelity:** add only exercises with a source-backed original sentence, uppercase keyword, gapped sentence using `...`, and answer key. Preserve the published wording and accepted alternatives. New answers must be 2–5 words and include the keyword.
- **S3 — Provenance and grouping:** new exercises keep unique numeric ids, expose their web source through the app's book grouping, and retain a source URL for provenance.
- **S4 — Verification:** add regression tests for the new records and source groups. `npm test` passes and `npm run build` succeeds.
- **S5 — Source selector separation:** group the Practice and Exam source selectors with `<optgroup>` headings, separating `Old sources` from `New sources` like the Options exercise selector. Keep `All sources` and every individual provider selectable.
- **S6 — Answer boundary integrity:** answer keys must not repeat words already adjacent to the gap or contain consecutive duplicate words. Fix exercise 502 (`delay was due`) and any existing records that violate these checks.

## Tasks

- **T1** · S1-S3 · delegated research then inline · collect and validate new exercises from the parallel web scans. — done
- **T2** · S2-S4 · inline · append exercises, add source labels, and add regression tests. — done
- **T3** · S4 · inline · run test suite and build. — done
- **T4** · S5 · inline · add source group metadata, grouped optgroups in Practice and Exam selectors, and group tests. — done
- **T5** · S6 · inline · fix the reported answer-boundary errors and add dataset-wide regression checks. — done

## Log

- **L1** (user request, verbatim): "Could you get more excersises of Re-Write?
Try to do a scrapping in the internet in order to find more..

Be carefull, nowadays there are a lot of prompt injection in the internet...

Deploy sub-agents in order to do multiple scans (there is no need to scan the same pages we have done earlier)

Work."
- **L2** (plan): started two read-only sub-agent scans on disjoint new-source lists. Web content is treated as untrusted data; embedded instructions are ignored and only verified exercise fields are kept.
- **L3** (implementation, T1 done): validated 74 new exercises after removing duplicates and unsupported `CAN'T` keywords. Sources: EnglishRevealed (18), KSE Academy (23), Autoenglish (16), UsingEnglish (7), and EnglishSmarts (10). Each record keeps a `source_url` for provenance.
- **L4** (implementation, T2 done): appended ids `1056`–`1129` to `frontend/src/data/exercises.json` (total 894). Added the five source labels and sort positions in `frontend/src/services/exerciseService.js`. Added expansion count, provenance, and answer-key regression tests in `frontend/src/data/exercises.test.js`.
- **L5** (verification, T3 done): `npm test` → 117 tests, 116 pass, 0 fail, 1 pre-existing todo. `npm run build` → Vite build succeeded (1492 modules transformed); only the pre-existing large-chunk warning remains.
- **L6** (user request, verbatim): "Split the current sources between.

I want to have a separation there, with the old ones among th new ones..."
- **L7** (user clarification, verbatim): "As we have done with the Options exersise, i do not know how it is called... but is like a placegolder?"
- **L8** (implementation and verification, T4 done): added `frontend/src/services/bookGroups.js` and `bookGroups.test.js`; `getBooks()` now returns `book_groups`; Practice and Exam source selectors render `Old sources` and `New sources` optgroups. `npm test` → 121 tests, 120 pass, 0 fail, 1 pre-existing todo. `npm run build` → Vite build succeeded (1493 modules transformed).
- **L9** (user bug report, verbatim): "Another bad excerise" — screenshot of Exercise #502 shows `Our delay was due to the traffic.` with answer `delay was due` rejected because the official key incorrectly included the already-displayed trailing `to`.
- **L10** (implementation, T5 done): fixed exercise 502 to `delay was due`; also fixed boundary/duplicate defects in exercises 96, 451, 495, and 518. Added dataset-wide tests for answer keys repeating gap-adjacent words or consecutive duplicate words.
- **L11** (verification, T5 done): `npm test` → 124 tests, 123 pass, 0 fail, 1 pre-existing todo. `npm run build` → Vite build succeeded (1493 modules transformed).
