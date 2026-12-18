import test from 'node:test';
import assert from 'node:assert/strict';

import { optionsExercises } from '../data/options.js';
import {
  normalizeOptionsAnswer,
  checkOptionsAnswer,
  getOptionsCollections,
  getOptionsExercise,
  getOptionsExercises,
  scoreOptionsExercise,
  shuffleOptionsExercise,
  toggleOptionsAnswer,
} from './options.js';

const exercise = optionsExercises[0];
const gap = (n) => exercise.gaps.find((g) => g.number === n);
const OPTION_KEYS = ['A', 'B', 'C', 'D'];
const EXPECTED_ANSWERS = {
  1: ['D', 'examples'],
  2: ['A', 'deep'],
  3: ['D', 'such as'],
  4: ['A', 'rival'],
  5: ['B', 'reach'],
  6: ['C', 'details'],
  7: ['B', 'regarded'],
  8: ['D', 'causing'],
};
const EXPECTED_OPTIONS = [
  ['illustrations', 'models', 'cases', 'examples'],
  ['deep', 'thick', 'long', 'dense'],
  ['by means of', 'apart from', 'as well as', 'such as'],
  ['rival', 'compare', 'compete', 'oppose'],
  ['arrive', 'reach', 'meet', 'know'],
  ['instances', 'matters', 'details', 'issues'],
  ['believed', 'regarded', 'thought', 'agreed'],
  ['resulting', 'having', 'making', 'causing'],
];

test('first Options exercise matches the book page details', () => {
  assert.equal(exercise.id, 'test-1-part-1-messages-from-the-stone-age');
  assert.equal(exercise.title, 'Messages from the Stone Age');
  assert.equal(exercise.source, 'Test 1 · Part 1');
  assert.equal(exercise.test, 'TEST 1');
  assert.equal(exercise.part, 1);
  assert.equal(exercise.pdfPage, 1);
  assert.equal(exercise.printedPage, 6);
  assert.deepEqual(exercise.instructions, [
    'For questions 1–8, read the text below and decide which answer (A, B, C or D) best fits each gap. There is an example at the beginning (0).',
    'In the exam, mark your answers on the separate answer sheet.',
  ]);
});

test('example 0 shows the book options and answer A', () => {
  assert.deepEqual(exercise.example, {
    number: 0,
    options: { A: 'bright', B: 'fair', C: 'keen', D: 'sharp' },
    answer: 'A',
  });
  assert.ok(exercise.paragraphs.join(' ').includes('[[0]]'));
});

test('gaps 1-8 use four options and match the confirmed answer key', () => {
  assert.deepEqual(
    exercise.gaps.map((g) => g.number),
    [1, 2, 3, 4, 5, 6, 7, 8],
  );
  assert.deepEqual(
    exercise.gaps.map((g) => OPTION_KEYS.map((key) => g.options[key])),
    EXPECTED_OPTIONS,
  );

  const passageText = exercise.paragraphs.join(' ');
  for (const entry of exercise.gaps) {
    assert.deepEqual(Object.keys(entry.options), OPTION_KEYS);
    assert.equal(entry.answer, EXPECTED_ANSWERS[entry.number][0]);
    assert.equal(entry.options[entry.answer], EXPECTED_ANSWERS[entry.number][1]);
    assert.ok(entry.explanation, `gap ${entry.number} has no explanation`);
    assert.ok(
      passageText.includes(`[[${entry.number}]]`),
      `gap ${entry.number} is missing from the passage text`,
    );
  }
});

test('passage text keeps the book wording and placeholder order', () => {
  const text = exercise.paragraphs.join(' ');
  assert.ok(
    text.startsWith(
      'The incredible pre-historic Chauvet cave art in France is painted in [[0]] colours',
    ),
  );
  assert.ok(
    text.includes(
      'which is [[8]] people to rethink their ideas about when written communication first started.',
    ),
  );
  assert.ok(text.endsWith('first started.'));
  assert.deepEqual(
    [...text.matchAll(/\[\[(\d+)\]\]/g)].map((match) => Number(match[1])),
    [0, 1, 2, 3, 4, 5, 6, 7, 8],
  );
});

test('normalizeOptionsAnswer trims and uppercases the letter', () => {
  assert.equal(normalizeOptionsAnswer(' a '), 'A');
  assert.equal(normalizeOptionsAnswer('d'), 'D');
  assert.equal(normalizeOptionsAnswer(''), '');
  assert.equal(normalizeOptionsAnswer(null), '');
});

test('toggleOptionsAnswer selects an option and clears it when clicked again', () => {
  assert.equal(toggleOptionsAnswer('', 'b'), 'B');
  assert.equal(toggleOptionsAnswer('B', 'b'), '');
  assert.equal(toggleOptionsAnswer('B', 'c'), 'C');
});

test('checkOptionsAnswer accepts the key case-insensitively', () => {
  const result = checkOptionsAnswer(gap(1), ' d ');

  assert.equal(result.correct, true);
  assert.equal(result.blank, false);
  assert.equal(result.userAnswer, 'D');
  assert.equal(result.userWord, 'examples');
  assert.equal(result.correctAnswer, 'D');
  assert.equal(result.correctWord, 'examples');
  assert.equal(result.explanation, gap(1).explanation);
});

test('checkOptionsAnswer rejects a wrong option and flags a blank', () => {
  const wrong = checkOptionsAnswer(gap(4), 'C');
  assert.equal(wrong.correct, false);
  assert.equal(wrong.blank, false);
  assert.equal(wrong.userAnswer, 'C');
  assert.equal(wrong.userWord, 'compete');
  assert.equal(wrong.correctAnswer, 'A');
  assert.equal(wrong.correctWord, 'rival');

  const blank = checkOptionsAnswer(gap(4), '   ');
  assert.equal(blank.correct, false);
  assert.equal(blank.blank, true);
  assert.equal(blank.userAnswer, '');
  assert.equal(blank.userWord, '');
});

test('scoreOptionsExercise awards 1 mark per correct gap', () => {
  const answers = Object.fromEntries(
    exercise.gaps.map((entry) => [entry.number, entry.answer]),
  );
  const result = scoreOptionsExercise(exercise, answers);

  assert.equal(result.score, 8);
  assert.equal(result.total, 8);
  assert.equal(result.percentage, 100);
  assert.equal(result.results.length, 8);
  assert.ok(result.results.every((entry) => entry.correct));
});

test('scoreOptionsExercise handles partial and blank answers', () => {
  const result = scoreOptionsExercise(exercise, { 1: 'd', 2: 'A', 4: 'c' });

  assert.equal(result.score, 2);
  assert.equal(result.total, 8);
  assert.equal(result.percentage, 25);

  const entry4 = result.results.find((entry) => entry.number === 4);
  assert.equal(entry4.correct, false);
  assert.equal(entry4.userAnswer, 'C');
  assert.equal(entry4.correctAnswer, 'A');
  assert.equal(entry4.correctWord, 'rival');

  const entry8 = result.results.find((entry) => entry.number === 8);
  assert.equal(entry8.blank, true);
});

test('getOptionsExercise returns an exercise by id and null for unknown ids', () => {
  assert.equal(getOptionsExercises(), optionsExercises);
  assert.equal(getOptionsExercise(exercise.id), exercise);
  assert.equal(getOptionsExercise('missing'), null);
});

const EXPECTED_EXERCISES = [
  { pdfPage: 1, title: 'Messages from the Stone Age', id: 'test-1-part-1-messages-from-the-stone-age', gaps: 8 },
  { pdfPage: 2, title: 'Where to go whale watching', id: 'test-2-part-1-where-to-go-whale-watching', gaps: 8 },
  { pdfPage: 3, title: 'The Gesture Interface', id: 'test-3-part-1-the-gesture-interface', gaps: 8 },
  { pdfPage: 4, title: 'Slacklining', id: 'test-4-part-1-slacklining', gaps: 8 },
  { pdfPage: 5, title: 'Vera Neumann: fabric designer', id: 'test-5-part-1-vera-neumann-fabric-designer', gaps: 8 },
  { pdfPage: 6, title: 'What is a coincidence?', id: 'test-6-part-1-what-is-a-coincidence', gaps: 8 },
  { pdfPage: 7, title: 'Karakamia wildlife sanctuary', id: 'test-7-part-1-karakamia-wildlife-sanctuary', gaps: 8 },
  { pdfPage: 8, title: 'Old skills: new products', id: 'test-8-part-1-old-skills-new-products', gaps: 8 },
  { pdfPage: 9, title: 'The Man in the Iron Mask', id: 'practice-part-1-the-man-in-the-iron-mask', gaps: 12 },
  { pdfPage: 10, title: 'Homes', id: 'practice-part-1-homes', gaps: 12 },
  { pdfPage: 11, title: 'Vegetarianism', id: 'practice-part-1-vegetarianism', gaps: 12 },
  { pdfPage: 12, title: 'Elephant Round-Up', id: 'practice-part-1-elephant-round-up', gaps: 12 },
  { pdfPage: 13, title: 'Music Television', id: 'practice-part-1-music-television', gaps: 12 },
  { pdfPage: 14, title: 'OXFORD', id: 'practice-part-1-oxford', gaps: 12 },
  { pdfPage: 15, title: 'Rainbows', id: 'practice-part-1-rainbows', gaps: 12 },
  { pdfPage: 16, title: 'Tips for Flying', id: 'practice-part-1-tips-for-flying', gaps: 12 },
  { pdfPage: 17, title: 'Machu Picchu', id: 'practice-part-1-machu-picchu', gaps: 12 },
  { pdfPage: 18, title: 'ROLLS-ROYCE', id: 'practice-part-1-rolls-royce', gaps: 12 },
  { pdfPage: 1, title: 'Why we need to play', id: 'options2-test-1-part-1-why-we-need-to-play', gaps: 8 },
  { pdfPage: 3, title: 'Home and abroad', id: 'options2-test-2-part-1-home-and-abroad', gaps: 8 },
  {
    pdfPage: 5,
    title: 'New words for a dictionary',
    id: 'options2-test-3-part-1-new-words-for-a-dictionary',
    gaps: 8,
  },
  { pdfPage: 7, title: 'Memory', id: 'options2-test-4-part-1-memory', gaps: 8 },
];

const WEB_EXERCISES = [
  ['extra-englishrevealed-the-netherlands', 'The Netherlands', 'EnglishRevealed · Multiple Choice Cloze 1'],
  ['extra-englishrevealed-the-story-of-gold', 'The Story of Gold', 'EnglishRevealed · Multiple Choice Cloze 2'],
  ['extra-englishrevealed-tourism', 'Tourism', 'EnglishRevealed · Multiple Choice Cloze 3'],
  ['extra-englishrevealed-keeping-kitten-healthy', 'Keeping Kitten Healthy', 'EnglishRevealed · Multiple Choice Cloze 4'],
  ['extra-englishrevealed-the-giant-panda', 'The Giant Panda', 'EnglishRevealed · Multiple Choice Cloze 5'],
  ['extra-flo-joe-what-is-genealogy', 'What is Genealogy', 'Flo-Joe · Multiple Choice Cloze'],
  ['extra-flo-joe-no-more-classes', 'No More Classes', 'Flo-Joe · Multiple Choice Cloze'],
  ['extra-flo-joe-write-the-perfect-crime-novel', 'Write the Perfect Crime Novel', 'Flo-Joe · Multiple Choice Cloze'],
  ['extra-flo-joe-environmental-concerns', 'Environmental Concerns', 'Flo-Joe · Multiple Choice Cloze'],
];

const EXPECTED_ANSWER_KEYS = {
  'test-1-part-1-messages-from-the-stone-age': 'DADABCBD',
  'test-2-part-1-where-to-go-whale-watching': 'DAABDCAC',
  'test-3-part-1-the-gesture-interface': 'CADABDBA',
  'test-4-part-1-slacklining': 'BACABCDB',
  'test-5-part-1-vera-neumann-fabric-designer': 'BCDABCAD',
  'test-6-part-1-what-is-a-coincidence': 'AACACDBC',
  'test-7-part-1-karakamia-wildlife-sanctuary': 'DBCADBAD',
  'test-8-part-1-old-skills-new-products': 'CABABCAD',
  'practice-part-1-the-man-in-the-iron-mask': 'ACABDBABADBC',
  'practice-part-1-homes': 'CAACBDCDACBD',
  'practice-part-1-vegetarianism': 'DACBDADBCADC',
  'practice-part-1-elephant-round-up': 'BCCABDAADCBD',
  'practice-part-1-music-television': 'DACDABCADBBB',
  'practice-part-1-oxford': 'DACACACBCADD',
  'practice-part-1-rainbows': 'BAACDBABDDBB',
  'practice-part-1-tips-for-flying': 'CBBDDABBAABA',
  'practice-part-1-machu-picchu': 'CBDAACABABBC',
  'practice-part-1-rolls-royce': 'CACCABBADDBD',
  'options2-test-1-part-1-why-we-need-to-play': 'ACABCDBD',
  'options2-test-2-part-1-home-and-abroad': 'BDDADBAC',
  'options2-test-3-part-1-new-words-for-a-dictionary': 'BDBACDBC',
  'options2-test-4-part-1-memory': 'BDADDCBB',
  'extra-englishrevealed-the-netherlands': 'DDCBACDA',
  'extra-englishrevealed-the-story-of-gold': 'CADBCACB',
  'extra-englishrevealed-tourism': 'BDBACADC',
  'extra-englishrevealed-keeping-kitten-healthy': 'BCAADCAB',
  'extra-englishrevealed-the-giant-panda': 'BCCADABC',
  'extra-flo-joe-what-is-genealogy': 'BCBDCADB',
  'extra-flo-joe-no-more-classes': 'BDCDBDAA',
  'extra-flo-joe-write-the-perfect-crime-novel': 'BBDCBDCB',
  'extra-flo-joe-environmental-concerns': 'CCBCBDDA',
};

test('contains all 31 Options exercises in display order', () => {
  assert.equal(optionsExercises.length, 31);
  assert.equal(new Set(optionsExercises.map((item) => item.id)).size, 31);

  for (const [index, expected] of EXPECTED_EXERCISES.entries()) {
    const item = optionsExercises[index];
    assert.equal(item.pdfPage, expected.pdfPage);
    assert.equal(item.title, expected.title);
    assert.equal(item.id, expected.id);
    assert.equal(item.part, 1);
    assert.equal(item.gaps.length, expected.gaps);
  }
});

test('web exercises follow the existing 22 exercises with their sources', () => {
  const web = optionsExercises.slice(22);
  assert.equal(web.length, WEB_EXERCISES.length);

  for (const [index, [id, title, source]] of WEB_EXERCISES.entries()) {
    const item = web[index];
    assert.equal(item.id, id);
    assert.equal(item.title, title);
    assert.equal(item.source, source);
    assert.equal(item.collection, 'extra');
    assert.equal(item.part, 1);
    assert.equal(item.gaps.length, 8);
  }
});

test('groups exercises into the class book and one combined extra collection', () => {
  assert.deepEqual(getOptionsCollections(), [
    { id: 'class-book', label: 'Class book' },
    { id: 'extra', label: 'Extra practice' },
  ]);
  assert.equal(
    optionsExercises.filter((item) => item.collection === 'class-book').length,
    22,
  );
  assert.equal(
    optionsExercises.filter((item) => item.collection === 'extra').length,
    9,
  );
});

test('Book 2 exercises keep their source pages and printed pages', () => {
  const book2 = optionsExercises.slice(18, 22);
  assert.deepEqual(
    book2.map((item) => [item.id, item.source, item.pdfPage, item.printedPage, item.collection]),
    [
      ['options2-test-1-part-1-why-we-need-to-play', 'Book 2 · Test 1 · Part 1', 1, 6, 'class-book'],
      ['options2-test-2-part-1-home-and-abroad', 'Book 2 · Test 2 · Part 1', 3, 30, 'class-book'],
      ['options2-test-3-part-1-new-words-for-a-dictionary', 'Book 2 · Test 3 · Part 1', 5, 52, 'class-book'],
      ['options2-test-4-part-1-memory', 'Book 2 · Test 4 · Part 1', 7, 74, 'class-book'],
    ],
  );
});

test('every exercise has options, explanations, and placeholders', () => {
  for (const item of optionsExercises) {
    if (item.example) {
      assert.equal(item.example.number, 0, `${item.id} example number`);
      assert.deepEqual(Object.keys(item.example.options), OPTION_KEYS, `${item.id} example options`);
      assert.ok(OPTION_KEYS.includes(item.example.answer), `${item.id} example answer`);
      assert.ok(item.example.options[item.example.answer], `${item.id} example answer word`);
    }

    assert.ok(item.instructions.length > 0, `${item.id} instructions`);
    assert.ok(
      item.instructions.every((line) => typeof line === 'string' && line.trim()),
      `${item.id} instruction text`,
    );
    assert.ok(item.paragraphs.length > 0, `${item.id} paragraphs`);

    const passageText = item.paragraphs.join(' ');
    const expectedPlaceholders = item.example
      ? [0, ...item.gaps.map((entry) => entry.number)]
      : item.gaps.map((entry) => entry.number);
    const actualPlaceholders = [...passageText.matchAll(/\[\[(\d+)\]\]/g)].map((match) =>
      Number(match[1]),
    );
    assert.deepEqual(actualPlaceholders, expectedPlaceholders, `${item.id} placeholder order`);

    assert.deepEqual(
      item.gaps.map((entry) => entry.number),
      item.gaps.map((_, gapIndex) => gapIndex + 1),
      `${item.id} gap numbering`,
    );

    for (const entry of item.gaps) {
      assert.deepEqual(Object.keys(entry.options), OPTION_KEYS, `${item.id} gap ${entry.number}`);
      assert.ok(OPTION_KEYS.includes(entry.answer), `${item.id} gap ${entry.number} answer`);
      assert.ok(entry.options[entry.answer], `${item.id} gap ${entry.number} answer word`);
      assert.ok(
        typeof entry.explanation === 'string' && entry.explanation.length > 10,
        `${item.id} gap ${entry.number} explanation`,
      );
    }
  }
});

test('EnglishRevealed exercises omit the example while Flo-Joe exercises include it', () => {
  const englishRevealed = optionsExercises.filter((item) => item.source.startsWith('EnglishRevealed'));
  const floJoe = optionsExercises.filter((item) => item.source.startsWith('Flo-Joe'));

  assert.equal(englishRevealed.length, 5);
  assert.ok(englishRevealed.every((item) => item.example === undefined));
  assert.equal(floJoe.length, 4);
  assert.ok(floJoe.every((item) => item.example?.number === 0));
});

test('exercise answer keys match the independently solved answers', () => {
  for (const item of optionsExercises) {
    assert.equal(
      item.gaps.map((entry) => entry.answer).join(''),
      EXPECTED_ANSWER_KEYS[item.id],
      item.id,
    );
  }
});

test('shuffleOptionsExercise remaps answer letters without changing option text', () => {
  const original = optionsExercises[0];
  const snapshot = JSON.parse(JSON.stringify(original));
  const shuffled = shuffleOptionsExercise(original, () => 0);

  assert.deepEqual(original, snapshot, 'shuffle must not mutate the source exercise');
  assert.equal(shuffled.example.options[shuffled.example.answer], original.example.options[original.example.answer]);
  assert.notEqual(shuffled.example.answer, original.example.answer);
  assert.deepEqual(
    Object.values(shuffled.example.options).slice().sort(),
    Object.values(original.example.options).slice().sort(),
  );

  for (const originalGap of original.gaps) {
    const shuffledGap = shuffled.gaps.find((entry) => entry.number === originalGap.number);

    assert.deepEqual(Object.keys(shuffledGap.options), OPTION_KEYS);
    assert.deepEqual(
      Object.values(shuffledGap.options).slice().sort(),
      Object.values(originalGap.options).slice().sort(),
    );
    assert.equal(
      shuffledGap.options[shuffledGap.answer],
      originalGap.options[originalGap.answer],
    );
    assert.notDeepEqual(shuffledGap.options, originalGap.options);
  }

  const answers = Object.fromEntries(shuffled.gaps.map((entry) => [entry.number, entry.answer]));
  assert.equal(scoreOptionsExercise(shuffled, answers).score, 8);
});

test('shuffleOptionsExercise can produce a different arrangement on each load', () => {
  const first = shuffleOptionsExercise(optionsExercises[0], () => 0);
  const second = shuffleOptionsExercise(optionsExercises[0], () => 0.99);

  assert.notDeepEqual(
    first.gaps.map((entry) => entry.answer),
    second.gaps.map((entry) => entry.answer),
  );
});
