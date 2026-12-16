import test from 'node:test';
import assert from 'node:assert/strict';

import { openClozeExercises } from '../data/openCloze.js';
import {
  normalizeOpenClozeAnswer,
  checkOpenClozeAnswer,
  getOpenClozeExercise,
  getOpenClozeExercises,
  scoreOpenClozeExercise,
} from './openCloze.js';

const exercise = openClozeExercises[0];
const gap = (number) => exercise.gaps.find((entry) => entry.number === number);
const EXPECTED_ANSWER_KEY = {
  13: 'AND',
  14: 'SPEND',
  15: 'WOULD',
  16: 'AT',
  17: 'WHICH',
  18: 'NAMED',
  19: 'WITH',
  20: 'IN',
  21: 'SINCE',
  22: 'ON',
  23: 'WRITTEN',
  24: 'TO',
};

test('first Open Cloze exercise matches the PDF page details', () => {
  assert.equal(exercise.id, 'practice-test-6-part-2-mary-shelleys-story');
  assert.equal(exercise.title, "Mary Shelley's Story");
  assert.equal(exercise.source, 'Practice Test 6 · Part 2');
  assert.equal(exercise.test, 'PRACTICE TEST 6');
  assert.equal(exercise.part, 2);
  assert.equal(exercise.pdfPage, 1);
  assert.equal(exercise.printedPage, 75);
  assert.equal(exercise.gaps.length, 12);
});

test('example 0 is HIS and is present in the passage', () => {
  assert.deepEqual(exercise.example, { number: 0, answer: 'HIS' });
  assert.ok(exercise.paragraphs.join(' ').includes('[[0]]'));
});

test('gaps 13-24 use the confirmed answer key', () => {
  assert.deepEqual(
    exercise.gaps.map((entry) => entry.number),
    [13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24],
  );

  for (const entry of exercise.gaps) {
    assert.equal(entry.answer, EXPECTED_ANSWER_KEY[entry.number]);
    assert.ok(entry.explanation.length > 10, `gap ${entry.number} explanation`);
  }
});

test('passage keeps the book wording and placeholder order', () => {
  const text = exercise.paragraphs.join(' ');

  assert.ok(
    text.startsWith(
      'In 1816, English poet Percy Bysshe Shelley and [[0]] future wife, Mary, visited another famous',
    ),
  );
  assert.ok(
    text.includes(
      'poet, Lord Byron, at his house near Lake Geneva in Switzerland.',
    ),
  );
  assert.ok(
    text.includes('It rained [[13]] snowed constantly during their stay'),
  );
  assert.ok(
    text.includes(
      'Byron challenged the Shelleys and his doctor, Polidori, to each make up a ghost story.',
    ),
  );
  assert.ok(
    text.includes(
      'came up with the idea for her story after having a nightmare in [[17]] she saw a pale student of science kneeling beside ‘the thing he had put together’.',
    ),
  );
  assert.ok(
    text.includes(
      'This ultimately lead her to write one of the greatest horror novels of all time – Frankenstein.',
    ),
  );
  assert.ok(
    text.includes(
      "It is really a warning against man's dangerous relationship [[19]] science.",
    ),
  );
  assert.ok(
    text.includes(
      "although for several years the writer's identity was not revealed.",
    ),
  );
  assert.ok(
    text.includes(
      '[[21]] then her story has become extremely popular and many films have been based [[22]] it.',
    ),
  );
  assert.ok(
    text.endsWith(
      'story in a simple attempt [[24]] scare her close circle of friends.',
    ),
  );
  assert.deepEqual(
    [...text.matchAll(/\[\[(\d+)\]\]/g)].map((match) => Number(match[1])),
    [0, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24],
  );
});

test('normalizeOpenClozeAnswer trims, uppercases and collapses spaces', () => {
  assert.equal(normalizeOpenClozeAnswer('  spend  '), 'SPEND');
  assert.equal(normalizeOpenClozeAnswer('would   be'), 'WOULD BE');
  assert.equal(normalizeOpenClozeAnswer('named,'), 'NAMED');
  assert.equal(normalizeOpenClozeAnswer(''), '');
  assert.equal(normalizeOpenClozeAnswer(null), '');
});

test('checkOpenClozeAnswer accepts the key case-insensitively', () => {
  const result = checkOpenClozeAnswer(gap(13), ' and ');

  assert.equal(result.correct, true);
  assert.equal(result.blank, false);
  assert.equal(result.userAnswer, 'AND');
  assert.equal(result.correctAnswer, 'AND');
  assert.equal(result.tooManyWords, false);
  assert.equal(result.explanation, gap(13).explanation);
});

test('checkOpenClozeAnswer accepts confirmed alternatives', () => {
  assert.equal(checkOpenClozeAnswer(gap(18), 'called').correct, true);
  assert.equal(checkOpenClozeAnswer(gap(22), 'upon').correct, true);
  assert.equal(checkOpenClozeAnswer(gap(19), 'to').correct, false);
});

test('checkOpenClozeAnswer rejects a wrong option and flags a blank', () => {
  const wrong = checkOpenClozeAnswer(gap(13), 'BUT');
  assert.equal(wrong.correct, false);
  assert.equal(wrong.blank, false);
  assert.equal(wrong.userAnswer, 'BUT');
  assert.equal(wrong.correctAnswer, 'AND');

  const blank = checkOpenClozeAnswer(gap(13), '   ');
  assert.equal(blank.correct, false);
  assert.equal(blank.blank, true);
  assert.equal(blank.userAnswer, '');
});

test('checkOpenClozeAnswer flags answers longer than one word', () => {
  const result = checkOpenClozeAnswer(gap(15), 'would be');

  assert.equal(result.correct, false);
  assert.equal(result.tooManyWords, true);
  assert.equal(result.userAnswer, 'WOULD BE');
});

test('scoreOpenClozeExercise awards 1 mark per correct gap', () => {
  const answers = Object.fromEntries(
    exercise.gaps.map((entry) => [entry.number, entry.answer]),
  );
  const result = scoreOpenClozeExercise(exercise, answers);

  assert.equal(result.score, 12);
  assert.equal(result.total, 12);
  assert.equal(result.percentage, 100);
  assert.equal(result.results.length, 12);
  assert.ok(result.results.every((entry) => entry.correct));
});

test('scoreOpenClozeExercise handles partial and blank answers', () => {
  const result = scoreOpenClozeExercise(exercise, { 13: 'and', 14: 'spend', 15: 'wrong' });

  assert.equal(result.score, 2);
  assert.equal(result.total, 12);
  assert.equal(result.percentage, 16.7);

  const entry15 = result.results.find((entry) => entry.number === 15);
  assert.equal(entry15.correct, false);
  assert.equal(entry15.correctAnswer, 'WOULD');

  const entry24 = result.results.find((entry) => entry.number === 24);
  assert.equal(entry24.blank, true);
});

test('getOpenClozeExercise returns an exercise by id and null for unknown ids', () => {
  assert.equal(getOpenClozeExercises(), openClozeExercises);
  assert.equal(getOpenClozeExercise(exercise.id), exercise);
  assert.equal(getOpenClozeExercise('missing'), null);
});

const EXPECTED_EXERCISES = [
  {
    id: 'practice-test-6-part-2-mary-shelleys-story',
    pdfPage: 1,
    title: "Mary Shelley's Story",
    source: 'Practice Test 6 · Part 2',
    test: 'PRACTICE TEST 6',
    printedPage: 75,
    example: 'HIS',
    answers: ['AND', 'SPEND', 'WOULD', 'AT', 'WHICH', 'NAMED', 'WITH', 'IN', 'SINCE', 'ON', 'WRITTEN', 'TO'],
  },
  {
    id: 'practice-test-5-technology',
    pdfPage: 2,
    title: 'Technology',
    source: 'Practice Test 5 · Part 2',
    test: 'PRACTICE TEST 5',
    printedPage: 63,
    example: 'WHICH',
    answers: ['OR', 'US', 'TO', 'IT', 'WAY', 'AGO', 'FROM', 'COULD', 'FOR', 'ALTHOUGH', 'SUCH', 'BOTH'],
  },
  {
    id: 'practice-test-7-stress-and-athletic-success',
    pdfPage: 3,
    title: 'Stress and Athletic Success',
    source: 'Practice Test 7 · Part 2',
    test: 'PRACTICE TEST 7',
    printedPage: 87,
    example: 'HOW',
    answers: ['ABLE', 'WHICH', 'LIKE', 'OF', 'ON', 'HOWEVER', 'TO', 'ONES', 'IS', 'IN', 'ENOUGH', 'BETWEEN'],
  },
  {
    id: 'practice-test-9-earthquakes',
    pdfPage: 4,
    title: 'Earthquakes',
    source: 'Practice Test 9 · Part 2',
    test: 'PRACTICE TEST 9',
    printedPage: 111,
    example: 'ONE',
    answers: ['OF', 'DOWN', 'THEY', 'MORE', 'THESE', 'IN', 'UNTIL', 'ALTHOUGH', 'MAKE', 'HAS', 'THEIR', 'NOT'],
  },
  {
    id: 'practice-test-3-edvard-munch',
    pdfPage: 5,
    title: 'Edvard Munch',
    source: 'Practice Test 3 · Part 2',
    test: 'PRACTICE TEST 3',
    printedPage: 39,
    example: 'ONE',
    answers: ['WAS', 'TO', 'WITH', 'THAN', 'AS', 'BY', 'NOT', 'THAT', 'FEW', 'MOST', 'WELL', 'CAN'],
  },
  {
    id: 'practice-test-2-april-fools-day',
    pdfPage: 6,
    title: "April Fools' Day",
    source: 'Practice Test 2 · Part 2',
    test: 'PRACTICE TEST 2',
    printedPage: 27,
    example: 'ON',
    answers: ['THIS', 'THEIR', 'IN', 'EVEN', 'AS', 'SUCH', 'IF', 'DID', 'FROM', 'TO', 'AT', 'EVERYBODY'],
  },
  {
    id: 'practice-test-10-the-computer-mouse',
    pdfPage: 7,
    title: 'The Computer Mouse',
    source: 'Practice Test 10 · Part 2',
    test: 'PRACTICE TEST 10',
    printedPage: 123,
    example: 'IT',
    answers: ['WHICH', 'ON', 'WITH', 'WAS', 'HAD', 'LIKE', 'FOR', 'CALLED', 'TO', 'BE', 'AT', 'MADE'],
  },
  {
    id: 'practice-test-4-putting-it-off',
    pdfPage: 8,
    title: 'Putting it Off!',
    source: 'Practice Test 4 · Part 2',
    test: 'PRACTICE TEST 4',
    printedPage: 51,
    example: 'AROUND',
    answers: ['THE', 'ARE', 'NOT', 'TO', 'AS', 'DONE', 'THIS', 'INSTEAD', 'UNTIL', 'THAN', 'SOMEONE', 'FOR'],
  },
  {
    id: 'practice-test-8-the-bronte-sisters',
    pdfPage: 9,
    title: 'The Brontë Sisters',
    source: 'Practice Test 8 · Part 2',
    test: 'PRACTICE TEST 8',
    printedPage: 99,
    example: 'WERE',
    answers: ['THEIR', 'WITH', 'AFTER', 'SENT', 'UNDER', 'NOT', 'FOR', 'AT', 'ALL', 'AS', 'WHICH', 'MOST'],
  },
  {
    id: 'practice-test-1-traditional-cooking',
    pdfPage: 10,
    title: 'Traditional Cooking',
    source: 'Practice Test 1 · Part 2',
    test: 'PRACTICE TEST 1',
    printedPage: 15,
    example: 'BEEN',
    answers: ['OF', 'HAD', 'WITHOUT', 'HOW', 'THAN', 'WHICH', 'THESE', 'TO', 'ARE', 'IN', 'WHERE', 'AT'],
  },
  {
    id: 'reading-and-use-of-english-swimming-with-seals',
    pdfPage: 11,
    title: 'Swimming with seals',
    source: 'Reading and Use of English · Part 2',
    test: 'READING AND USE OF ENGLISH',
    printedPage: null,
    example: 'ARE',
    answers: ['WHERE', 'TO', 'WITH', 'OUT', 'WHAT', 'ALTHOUGH', 'GET', 'MAKE'],
  },
  {
    id: 'reading-and-use-of-english-the-mini-monet',
    pdfPage: 12,
    title: 'The Mini-Monet',
    source: 'Reading and Use of English · Part 2',
    test: 'READING AND USE OF ENGLISH',
    printedPage: null,
    example: 'WHICH',
    answers: ['COME', 'IS', 'MORE', 'AGO', 'FROM', 'WOULD', 'SO', 'HOW'],
  },
  {
    id: 'reading-and-use-of-english-blanca-huertas',
    pdfPage: 13,
    title: 'Blanca Huertas: butterfly expert',
    source: 'Reading and Use of English · Part 2',
    test: 'READING AND USE OF ENGLISH',
    printedPage: null,
    example: 'UP',
    answers: ['ONE', 'THAT', 'WHEN', 'COULD', 'FOR', 'WHICH', 'BEEN', 'AS'],
  },
  {
    id: 'reading-and-use-of-english-choosing-the-best-shades',
    pdfPage: 14,
    title: 'Choosing the best shades',
    source: 'Reading and Use of English · Part 2',
    test: 'READING AND USE OF ENGLISH',
    printedPage: null,
    example: 'OF',
    answers: ['PUT', 'BUT', 'MORE', 'TO', 'ALTHOUGH', 'THAT', 'AS', 'TAKE'],
  },
  {
    id: 'reading-and-use-of-english-tree-climbing',
    pdfPage: 15,
    title: 'Tree-climbing',
    source: 'Reading and Use of English · Part 2',
    test: 'READING AND USE OF ENGLISH',
    printedPage: null,
    example: 'AS',
    answers: ['INTO', 'ONE', 'BEFORE', 'TAKE', 'NEED', 'CASE', 'AFTER', 'WHICH'],
  },
  {
    id: 'reading-and-use-of-english-the-recyclists',
    pdfPage: 16,
    title: 'The Recyclists',
    source: 'Reading and Use of English · Part 2',
    test: 'READING AND USE OF ENGLISH',
    printedPage: null,
    example: 'THEMSELVES',
    answers: ['AROUND', 'WHERE', 'RETURN', 'AGO', 'IN', 'WHEN', 'WHICH', 'SAME'],
  },
  {
    id: 'reading-and-use-of-english-snow-holing',
    pdfPage: 17,
    title: 'Snow-holing',
    source: 'Reading and Use of English · Part 2',
    test: 'READING AND USE OF ENGLISH',
    printedPage: null,
    example: 'OF',
    answers: ['YOURSELF', 'AS', 'INTO', 'ORDER', 'TAKE', 'NOT', 'ACCORDING', 'DOWN'],
  },
  {
    id: 'test-1-a-bicycle-you-can-fold-up',
    pdfPage: 19,
    title: 'A bicycle you can fold up',
    source: 'Test 1 · Part 2',
    test: 'TEST 1',
    printedPage: null,
    example: 'BEEN',
    answers: ['CAN', 'SO', 'WITH', 'NOT', 'AND', 'HAVE', 'WHERE', 'IF'],
  },
  {
    id: 'test-2-an-irish-cookery-school',
    pdfPage: 20,
    title: 'An Irish cookery school',
    source: 'Test 2 · Part 2',
    test: 'TEST 2',
    printedPage: null,
    example: 'UP',
    answers: ['ONE', 'FAR', 'IT', 'EVERY', 'BECAUSE', 'LIKE', 'WHICH', 'AS'],
  },
  {
    id: 'test-4-visit-to-a-sweets-factory',
    pdfPage: 21,
    title: 'Visit to a sweets factory',
    source: 'Test 4 · Part 2',
    test: 'TEST 4',
    printedPage: null,
    example: 'BETWEEN',
    answers: ['AS', 'LIKE', 'WHAT', 'WHICH', 'AND', 'A', 'SINCE', 'ONE'],
  },
  {
    id: 'test-3-animal-communication',
    pdfPage: 22,
    title: 'Animal communication',
    source: 'Test 3 · Part 2',
    test: 'TEST 3',
    printedPage: null,
    example: 'IS',
    answers: ['ONE', 'AS', 'WHAT', 'OF', 'IN', 'BEEN', 'ORDER', 'AMOUNT'],
  },
];

const expectedGapNumbers = (pdfPage) =>
  pdfPage <= 10
    ? Array.from({ length: 12 }, (_, index) => index + 13)
    : Array.from({ length: 8 }, (_, index) => index + 9);

test('all 21 Open Cloze exercises are present in PDF order with unique ids', () => {
  assert.equal(openClozeExercises.length, 21);
  assert.deepEqual(
    openClozeExercises.map((item) => item.pdfPage),
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 19, 20, 21, 22],
  );
  assert.equal(
    new Set(openClozeExercises.map((item) => item.id)).size,
    openClozeExercises.length,
  );
  assert.equal(
    openClozeExercises.some((item) => item.pdfPage === 18),
    false,
  );
});

test('every exercise matches the PDF metadata, answer key and placeholder order', () => {
  assert.equal(openClozeExercises.length, EXPECTED_EXERCISES.length);

  for (const [index, expected] of EXPECTED_EXERCISES.entries()) {
    const current = openClozeExercises[index];
    const numbers = expectedGapNumbers(expected.pdfPage);
    const text = current.paragraphs.join(' ');

    assert.equal(current.id, expected.id);
    assert.equal(current.pdfPage, expected.pdfPage);
    assert.equal(current.title, expected.title);
    assert.equal(current.source, expected.source);
    assert.equal(current.test, expected.test);
    assert.equal(current.part, 2);
    assert.equal(current.printedPage, expected.printedPage);
    assert.equal(current.example.number, 0);
    assert.equal(current.example.answer, expected.example);
    assert.equal(current.instructions.length, 2);
    assert.ok(current.paragraphs.every((paragraph) => paragraph.length > 20));
    assert.deepEqual(
      current.gaps.map((entry) => entry.number),
      numbers,
    );
    assert.equal(current.gaps.length, expected.answers.length);
    assert.deepEqual(
      current.gaps.map((entry) => entry.answer),
      expected.answers,
    );

    for (const gapEntry of current.gaps) {
      assert.ok(
        gapEntry.explanation.length > 10,
        `${current.id} gap ${gapEntry.number} explanation`,
      );

      if (gapEntry.acceptable) {
        assert.ok(Array.isArray(gapEntry.acceptable));
        assert.ok(gapEntry.acceptable.length > 0);
        assert.ok(gapEntry.acceptable.every((value) => /^[A-Z]+$/.test(value)));
        assert.equal(gapEntry.acceptable.includes(gapEntry.answer), false);
      }
    }

    assert.deepEqual(
      [...text.matchAll(/\[\[(\d+)\]\]/g)].map((match) => Number(match[1])),
      [0, ...numbers],
    );

    if (expected.pdfPage <= 10) {
      assert.ok(current.instructions[0].startsWith('For questions 13–24,'));
      assert.equal(
        current.instructions[1],
        'Write your answers IN CAPITAL LETTERS on the separate answer sheet.',
      );
    } else if (expected.pdfPage <= 17) {
      assert.ok(current.instructions[0].startsWith('For questions 9–16,'));
      assert.equal(
        current.instructions[1],
        'In the exam, write your answers IN CAPITAL LETTERS on the separate answer sheet.',
      );
    } else {
      assert.ok(current.instructions[0].startsWith('For questions 9–16,'));
      assert.equal(
        current.instructions[1],
        'Write your answers IN CAPITAL LETTERS on the separate answer sheet.',
      );
    }
  }
});

test('accepted alternatives are checked case-insensitively', () => {
  const alternativeCases = [
    [1, 18, 'CALLED'],
    [1, 22, 'UPON'],
    [2, 22, 'THOUGH'],
    [4, 17, 'ALL'],
    [4, 20, 'THOUGH'],
    [6, 24, 'EVERYONE'],
    [7, 13, 'THAT'],
    [7, 20, 'NAMED'],
    [8, 23, 'SOMEBODY'],
    [10, 19, 'THEM'],
    [10, 22, 'UP'],
    [11, 14, 'THOUGH'],
    [14, 13, 'THOUGH'],
    [14, 14, 'WHICH'],
    [16, 11, 'EXCHANGE'],
    [20, 15, 'THAT'],
    [21, 12, 'THAT'],
  ];

  for (const [pdfPage, number, answer] of alternativeCases) {
    const current = openClozeExercises.find((item) => item.pdfPage === pdfPage);
    const gapEntry = current.gaps.find((entry) => entry.number === number);

    assert.equal(
      checkOpenClozeAnswer(gapEntry, answer.toLowerCase()).correct,
      true,
      `page ${pdfPage} gap ${number} should accept ${answer}`,
    );
  }
});

test('scoreOpenClozeExercise scores an eight-gap exercise out of 8', () => {
  const last = openClozeExercises.at(-1);
  const answers = Object.fromEntries(
    last.gaps.map((entry) => [entry.number, entry.answer.toLowerCase()]),
  );
  const result = scoreOpenClozeExercise(last, answers);

  assert.equal(result.total, 8);
  assert.equal(result.score, 8);
  assert.equal(result.percentage, 100);
  assert.equal(result.results.length, 8);
});

test('getOpenClozeExercise finds an eight-gap exercise by id', () => {
  const last = openClozeExercises.at(-1);

  assert.equal(getOpenClozeExercise(last.id), last);
  assert.equal(getOpenClozeExercise(last.id).pdfPage, 22);
});
