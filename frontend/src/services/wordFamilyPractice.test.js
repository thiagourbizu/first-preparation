import test from 'node:test';
import assert from 'node:assert/strict';

import { wordFormationPassages } from '../data/wordFormation.js';
import { normalizeWordFormationAnswer } from './wordFormation.js';
import {
  buildRandomWordFamilyQuestions,
  buildWordFamilyQuestion,
  checkWordFamilyAnswers,
  getWordFamilyPracticePool,
  getWordFamilyQuestion,
  loadWordFamilyProgress,
  recordWordFamilyResult,
  saveWordFamilyProgress,
  WORD_FAMILY_PROGRESS_STORAGE_KEY,
} from './wordFamilyPractice.js';

const pool = getWordFamilyPracticePool();
const family = (root) => pool.find((entry) => entry.root === root);
const target = (root, form) =>
  family(root).targets.find(
    (entry) => entry.answer === form || entry.accepted.includes(form),
  );

test('getWordFamilyPracticePool builds families from every exercise gap', () => {
  assert.equal(wordFormationPassages.length, 17);
  assert.equal(pool.length, 126);
  assert.equal(new Set(pool.map((entry) => entry.root)).size, 126);

  for (const entry of pool) {
    assert.match(entry.root, /^[A-Z]+$/);
    assert.ok(
      entry.targets.length >= 2,
      `${entry.root} should keep only practice families`,
    );

    const keys = entry.targets.map((item) => item.key);
    assert.equal(new Set(keys).size, keys.length, `${entry.root} target keys`);

    for (const item of entry.targets) {
      assert.ok(item.answer, `${entry.root} target has no answer`);
      assert.ok(
        item.accepted.includes(item.answer),
        `${entry.root} target does not accept its answer`,
      );
      assert.ok(
        item.accepted.every((form) => form === form.toLowerCase()),
        `${entry.root} target has an unnormalized spelling`,
      );
    }
  }
});

test('pool merges British and American spelling variants into one target', () => {
  const marvel = family('MARVEL');
  assert.equal(marvel.targets.length, 3);
  assert.deepEqual([...target('MARVEL', 'marvellous').accepted].sort(), [
    'marvellous',
    'marvelous',
  ]);
  assert.deepEqual([...target('MARVEL', 'marvelously').accepted].sort(), [
    'marvellously',
    'marvelously',
  ]);

  const favour = family('FAVOUR');
  assert.equal(favour.targets.length, 4);
  assert.deepEqual([...target('FAVOUR', 'favour').accepted].sort(), [
    'favor',
    'favour',
  ]);

  const far = family('FAR');
  assert.equal(far.targets.length, 3);
  assert.ok(
    far.targets.some(
      (item) =>
        item.accepted.includes('further') && item.accepted.includes('farther'),
    ),
  );
});

test('pool filters out roots with fewer than two practice targets', () => {
  const custom = [
    {
      gaps: [
        { root: 'ONE', family: ['one'] },
        { root: 'PAIR', family: ['favour', 'favor'] },
      ],
    },
  ];

  assert.deepEqual(getWordFamilyPracticePool(custom), []);
});

test('buildWordFamilyQuestion selects deterministically and skips the current root', () => {
  const first = buildWordFamilyQuestion(pool, () => 0);
  assert.equal(first.root, pool[0].root);
  assert.equal(first.total, pool[0].targets.length);
  assert.deepEqual(first.targets, pool[0].targets);

  const next = buildWordFamilyQuestion(pool, () => 0, first.root);
  assert.equal(next.root, pool[1].root);

  const last = buildWordFamilyQuestion(pool, () => 1);
  assert.equal(last.root, pool[pool.length - 1].root);

  assert.equal(buildWordFamilyQuestion([]), null);
});

test('buildWordFamilyQuestion falls back to the only family available', () => {
  const lone = [
    {
      root: 'LONE',
      targets: [
        { key: 'lone', answer: 'lone', accepted: ['lone'] },
        { key: 'lonely', answer: 'lonely', accepted: ['lonely'] },
      ],
    },
  ];

  assert.equal(buildWordFamilyQuestion(lone, () => 0, 'LONE').root, 'LONE');
});

test('checkWordFamilyAnswers accepts forms in any order and both spellings', () => {
  const question = buildWordFamilyQuestion([family('MARVEL')], () => 0);
  const result = checkWordFamilyAnswers(question, [
    'marvelously',
    'MARVEL',
    'marvelous',
  ]);

  assert.equal(result.score, 3);
  assert.equal(result.total, 3);
  assert.equal(result.percentage, 100);
  assert.ok(result.results.every((item) => item.correct));
  assert.ok(result.entries.every((item) => item.correct));
  assert.equal(result.unmatched.length, 0);
});

test('checkWordFamilyAnswers accepts American spellings from grouped targets', () => {
  const question = buildWordFamilyQuestion([family('FAVOUR')], () => 0);
  const answers = question.targets.map(
    (item) => item.accepted[item.accepted.length - 1],
  );
  const result = checkWordFamilyAnswers(question, answers);

  assert.equal(result.score, question.total);
  assert.equal(result.percentage, 100);
});

test('checkWordFamilyAnswers scores blanks, wrong answers and duplicates', () => {
  const question = buildWordFamilyQuestion([family('MARVEL')], () => 0);
  const result = checkWordFamilyAnswers(question, [
    'marvel',
    'marvel',
    'not-a-word',
  ]);

  assert.equal(result.score, 1);
  assert.equal(result.total, 3);
  assert.equal(result.percentage, 33.3);
  assert.deepEqual(
    result.results.map((item) => item.correct),
    [true, false, false],
  );
  assert.equal(result.unmatched.length, 2);
  assert.equal(result.entries.filter((item) => item.correct).length, 1);
  assert.equal(
    result.entries.find((item) => item.correct)?.answer,
    'marvel',
  );
});

test('checkWordFamilyAnswers pads missing answers as blanks', () => {
  const question = buildWordFamilyQuestion([family('MARVEL')], () => 0);
  const result = checkWordFamilyAnswers(question, ['MARVEL']);

  assert.equal(result.results.length, 3);
  assert.deepEqual(
    result.results.map((item) => item.blank),
    [false, true, true],
  );
  assert.equal(result.score, 1);
});

test('pool includes every practice form from every word formation passage', () => {
  for (const passage of wordFormationPassages) {
    for (const gap of passage.gaps || []) {
      const forms = (gap.family || [])
        .map(normalizeWordFormationAnswer)
        .filter(Boolean);
      if (!gap.root || forms.length < 2) continue;

      const entry = family(gap.root);
      assert.ok(entry, `${gap.root} is missing from the practice pool`);

      for (const form of forms) {
        assert.ok(
          entry.targets.some((item) => item.accepted.includes(form)),
          `${gap.root} is missing accepted form ${form}`,
        );
      }
    }
  }
});

test('getWordFamilyQuestion selects the requested family by root', () => {
  const question = getWordFamilyQuestion(pool, ' marvel ');

  assert.equal(question.root, 'MARVEL');
  assert.equal(question.total, 3);
  assert.deepEqual(question.targets, family('MARVEL').targets);
  assert.equal(getWordFamilyQuestion(pool, 'NOT_A_FAMILY'), null);
  assert.equal(getWordFamilyQuestion([], 'MARVEL'), null);
});

test('buildRandomWordFamilyQuestions returns ten unique valid family questions', () => {
  const originalOrder = pool.map((entry) => entry.root);
  const questions = buildRandomWordFamilyQuestions(pool, 10, () => 0);

  assert.equal(questions.length, 10);
  assert.equal(new Set(questions.map((entry) => entry.root)).size, 10);

  for (const question of questions) {
    assert.ok(question.total >= 2);
    assert.equal(question.targets.length, question.total);
    assert.deepEqual(question.targets, family(question.root).targets);
  }

  assert.deepEqual(
    pool.map((entry) => entry.root),
    originalOrder,
  );
  assert.equal(buildRandomWordFamilyQuestions(pool, 0).length, 0);
  assert.equal(
    buildRandomWordFamilyQuestions(pool, 999, () => 0).length,
    pool.length,
  );
});

function createMemoryStorage() {
  const values = new Map();

  return {
    getItem(key) {
      return values.has(key) ? values.get(key) : null;
    },
    setItem(key, value) {
      values.set(key, String(value));
    },
  };
}

test('loadWordFamilyProgress returns empty progress for missing or invalid data', () => {
  assert.deepEqual(loadWordFamilyProgress(createMemoryStorage()), {
    version: 1,
    families: {},
  });

  const broken = createMemoryStorage();
  broken.setItem(WORD_FAMILY_PROGRESS_STORAGE_KEY, '{not json');

  assert.deepEqual(loadWordFamilyProgress(broken), {
    version: 1,
    families: {},
  });
});

test('recordWordFamilyResult tracks attempts, last score and missed answers', () => {
  const question = buildWordFamilyQuestion([family('MARVEL')], () => 0);
  const failed = checkWordFamilyAnswers(question, ['marvel', 'wrong', '']);
  const first = recordWordFamilyResult(
    { version: 1, families: {} },
    question,
    failed,
    1000,
  );

  assert.deepEqual(first.families.MARVEL, {
    attempts: 1,
    lastScore: 1,
    lastTotal: 3,
    lastMissed: failed.entries
      .filter((entry) => !entry.correct)
      .map((entry) => entry.answer),
    lastPracticedAt: 1000,
  });

  const passed = checkWordFamilyAnswers(question, [
    'marvel',
    'marvellous',
    'marvelously',
  ]);
  const second = recordWordFamilyResult(first, question, passed, 2000);

  assert.deepEqual(second.families.MARVEL, {
    attempts: 2,
    lastScore: 3,
    lastTotal: 3,
    lastMissed: [],
    lastPracticedAt: 2000,
  });
  assert.deepEqual(first.families.MARVEL.lastMissed.length, 2);
});

test('saveWordFamilyProgress round-trips through storage and tolerates failures', () => {
  const storage = createMemoryStorage();
  const question = buildWordFamilyQuestion([family('MARVEL')], () => 0);
  const result = checkWordFamilyAnswers(question, ['marvel']);
  const saved = recordWordFamilyResult(
    { version: 1, families: {} },
    question,
    result,
    123,
  );

  saveWordFamilyProgress(saved, storage);
  assert.deepEqual(loadWordFamilyProgress(storage), saved);

  const throwingStorage = {
    getItem() {
      throw new Error('storage disabled');
    },
    setItem() {
      throw new Error('storage disabled');
    },
  };

  assert.deepEqual(loadWordFamilyProgress(throwingStorage), {
    version: 1,
    families: {},
  });
  assert.deepEqual(saveWordFamilyProgress(saved, throwingStorage), saved);
});
