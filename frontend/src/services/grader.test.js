import test from 'node:test';
import assert from 'node:assert/strict';

import {
  CONTRACTIONS,
  cleanWords,
  normalizeContractions,
  countWords,
  gradeAnswer,
} from './grader.js';

test('cleanWords lowercases, trims and collapses punctuation to single spaces', () => {
  assert.equal(cleanWords('  The   CAT, sat!  '), 'the cat sat');
});

test('cleanWords normalizes curly and backtick apostrophes to a straight one', () => {
  assert.equal(cleanWords('didn\u2019t'), "didn't");
  assert.equal(cleanWords('didn`t'), "didn't");
});

test('cleanWords returns an empty string for falsy input', () => {
  assert.equal(cleanWords(''), '');
  assert.equal(cleanWords(null), '');
  assert.equal(cleanWords(undefined), '');
});

test('cleanWords keeps apostrophes inside words', () => {
  assert.equal(cleanWords("It's a test"), "it's a test");
});

test('normalizeContractions expands known contractions', () => {
  assert.equal(normalizeContractions("didn't let him go"), 'did not let him go');
  assert.equal(normalizeContractions("I'm here"), 'i am here');
  assert.equal(normalizeContractions("can't"), 'cannot');
});

test('normalizeContractions is idempotent on already-expanded text', () => {
  assert.equal(normalizeContractions('did not let him go'), 'did not let him go');
});

test('normalizeContractions handles curly apostrophes', () => {
  assert.equal(normalizeContractions('didn\u2019t'), 'did not');
});

test('every mapped contraction expands to a longer, non-empty form', () => {
  for (const [contraction, expansion] of Object.entries(CONTRACTIONS)) {
    assert.ok(expansion.trim().length > 0, `empty expansion for ${contraction}`);
    assert.notEqual(expansion, contraction);
  }
});

test('countWords counts normalized words', () => {
  assert.equal(countWords(''), 0);
  assert.equal(countWords('one'), 1);
  assert.equal(countWords('one two three four five'), 5);
  assert.equal(countWords('one two three four five six'), 6);
  assert.equal(countWords("didn't let him go"), 4);
});

test('gradeAnswer rejects an empty answer', () => {
  const r = gradeAnswer('', 'did not let him go', 'LET');
  assert.equal(r.score, 0);
  assert.equal(r.max, 2);
  assert.equal(r.is_exact, false);
  assert.match(r.feedback, /Empty answer/);
});

test('gradeAnswer rejects an answer missing the keyword', () => {
  const r = gradeAnswer('allowed him to go', 'did not let him go', 'LET');
  assert.equal(r.score, 0);
  assert.match(r.feedback, /Missing or modified keyword/);
});

test('gradeAnswer accepts an exact match', () => {
  const r = gradeAnswer('did not let him go', 'did not let him go', 'LET');
  assert.equal(r.score, 2);
  assert.equal(r.is_exact, true);
  assert.equal(r.matched_variant, 'did not let him go');
});

test('gradeAnswer is case- and punctuation-insensitive', () => {
  const r = gradeAnswer('DID NOT LET HIM GO!', 'did not let him go', 'LET');
  assert.equal(r.score, 2);
  assert.equal(r.is_exact, true);
});

test('gradeAnswer accepts contraction equivalence (user contraction vs expanded key)', () => {
  const r = gradeAnswer("didn't let him go", 'did not let him go', 'LET');
  assert.equal(r.score, 2);
  assert.match(r.feedback, /Contraction/);
});

test('gradeAnswer normalizes curly apostrophes from the user', () => {
  const r = gradeAnswer('didn\u2019t let him go', 'did not let him go', 'LET');
  assert.equal(r.score, 2);
});

test('gradeAnswer accepts an alternative acceptable answer', () => {
  const r = gradeAnswer('made him go', 'let him go', 'MADE', ['made him go']);
  assert.equal(r.score, 2);
  assert.equal(r.matched_variant, 'made him go');
});

test('gradeAnswer rejects a wrong answer with 0 marks', () => {
  const r = gradeAnswer('the cat sat down', 'did not let him go', 'LET');
  // missing keyword -> early rejection
  assert.equal(r.score, 0);
  assert.equal(r.is_exact, false);
  assert.match(r.feedback, /Missing or modified keyword/);
});

test('gradeAnswer adds a word-count hint for a 1-word answer', () => {
  const r = gradeAnswer('let', 'did not let him go', 'LET');
  assert.equal(r.score, 0);
  assert.match(r.feedback, /between 2 and 5 words/);
  assert.match(r.feedback, /has 1 words/);
});

test('gradeAnswer adds a word-count hint for a 6-word answer', () => {
  const r = gradeAnswer('let him go right now please', 'did not let him go', 'LET');
  assert.equal(r.score, 0);
  assert.match(r.feedback, /between 2 and 5 words/);
  assert.match(r.feedback, /has 6 words/);
});

test('gradeAnswer does not add a word-count hint for a 5-word answer', () => {
  const r = gradeAnswer('let him go right now', 'did not let him go', 'LET');
  assert.equal(r.score, 0);
  assert.doesNotMatch(r.feedback, /between 2 and 5 words/);
});

test('gradeAnswer never returns a score other than 0 or 2', () => {
  const cases = [
    ['', 'did not let him go', 'LET'],
    ['let', 'did not let him go', 'LET'],
    ['did not let him go', 'did not let him go', 'LET'],
    ['something else', 'did not let him go', 'LET'],
  ];
  for (const [user, correct, keyword] of cases) {
    const r = gradeAnswer(user, correct, keyword);
    assert.equal(r.max, 2);
    assert.ok(r.score === 0 || r.score === 2, `unexpected score ${r.score}`);
  }
});

test('normalizeContractions returns an empty string for falsy input', () => {
  assert.equal(normalizeContractions(''), '');
  assert.equal(normalizeContractions(null), '');
});

test('countWords returns 0 for falsy input', () => {
  assert.equal(countWords(null), 0);
});

test('gradeAnswer ignores a falsy correct answer and falls back to an acceptable variant', () => {
  const r = gradeAnswer('made him go', null, 'MADE', ['made him go']);
  assert.equal(r.score, 2);
  assert.equal(r.matched_variant, 'made him go');
});

test('gradeAnswer tolerates a non-array acceptableAnswers argument', () => {
  const r = gradeAnswer('made him go', 'let him go', 'MADE', null);
  assert.equal(r.score, 0);
  assert.equal(r.is_exact, false);
});

test('gradeAnswer ignores empty and duplicate acceptable answers', () => {
  const r = gradeAnswer('made him go', 'let him go', 'MADE', ['', 'made him go', 'made him go']);
  assert.equal(r.score, 2);
  assert.equal(r.matched_variant, 'made him go');
});

test.todo('gradeAnswer should require the keyword as a whole word (current gate is a raw substring includes())');
