import test from 'node:test';
import assert from 'node:assert/strict';

import { wordFormationPassages } from '../data/wordFormation.js';
import {
  normalizeWordFormationAnswer,
  checkWordFormationAnswer,
  getWordFormationPassage,
  scoreWordFormationPassage,
} from './wordFormation.js';

const passage = wordFormationPassages[0];
const gap = (n) => passage.gaps.find((g) => g.number === n);

test('Early Clocks passage has the 10 exam gaps and roots', () => {
  assert.equal(passage.title, 'Early Clocks');
  assert.equal(passage.gaps.length, 10);
  assert.deepEqual(
    passage.gaps.map((g) => g.number),
    [25, 26, 27, 28, 29, 30, 31, 32, 33, 34],
  );
  assert.deepEqual(
    passage.gaps.map((g) => g.root),
    ['AGREE', 'INVENT', 'DIRECT', 'ACCURATE', 'HISTORY', 'EARLY', 'DEPEND', 'FASHION', 'CONTAIN', 'IMPROVE'],
  );
  for (const g of passage.gaps) {
    assert.ok(g.answer, `gap ${g.number} has no answer`);
    assert.ok(g.explanation, `gap ${g.number} has no explanation`);
    assert.ok(
      passage.paragraphs.join(' ').includes(`[[${g.number}]]`),
      `gap ${g.number} is missing from the passage text`,
    );
  }
});

test('example gap 0 is present and is not part of the scored gaps', () => {
  assert.equal(passage.example.number, 0);
  assert.equal(passage.example.root, 'DEVELOP');
  assert.equal(passage.example.answer, 'development');
  assert.ok(passage.paragraphs.join(' ').includes('[[0]]'));
  assert.ok(!passage.gaps.some((g) => g.number === 0));
});

test('normalizeWordFormationAnswer trims, lowercases and collapses spaces', () => {
  assert.equal(normalizeWordFormationAnswer('  Disagreement  '), 'disagreement');
  assert.equal(normalizeWordFormationAnswer('IMPROVEMENTS.'), 'improvements');
  assert.equal(normalizeWordFormationAnswer(''), '');
});

test('checkWordFormationAnswer accepts the key case-insensitively', () => {
  assert.equal(checkWordFormationAnswer(gap(25), 'DISAGREEMENT').correct, true);
  assert.equal(checkWordFormationAnswer(gap(25), 'disagreement').correct, true);
});

test('checkWordFormationAnswer rejects a wrong form and flags a blank', () => {
  assert.equal(checkWordFormationAnswer(gap(31), 'depend').correct, false);

  const blank = checkWordFormationAnswer(gap(31), '   ');
  assert.equal(blank.correct, false);
  assert.equal(blank.blank, true);
});

test('scoreWordFormationPassage awards 1 mark per correct gap', () => {
  const answers = Object.fromEntries(passage.gaps.map((g) => [g.number, g.answer]));
  const result = scoreWordFormationPassage(passage, answers);

  assert.equal(result.score, 10);
  assert.equal(result.total, 10);
  assert.equal(result.percentage, 100);
  assert.equal(result.results.length, 10);
});

test('scoreWordFormationPassage handles partial and blank answers', () => {
  const answers = { 25: 'disagreement', 26: 'INVENTION', 31: 'dependant' };
  const result = scoreWordFormationPassage(passage, answers);

  assert.equal(result.score, 2);
  assert.equal(result.total, 10);
  assert.equal(result.percentage, 20);
  assert.equal(result.results.find((r) => r.number === 31).correct, false);
});

test('all 17 word formation passages are present and uniquely identified', () => {
  assert.equal(wordFormationPassages.length, 17);
  assert.equal(new Set(wordFormationPassages.map((p) => p.id)).size, 17);
});

test('every passage has complete, contiguous gaps and matching placeholders', () => {
  for (const p of wordFormationPassages) {
    assert.ok(p.id, 'passage has no id');
    assert.ok(p.title, `${p.id} has no title`);
    assert.ok(p.source, `${p.id} has no source`);
    assert.ok(p.instructions, `${p.id} has no instructions`);
    assert.ok(p.tip, `${p.id} has no tip`);
    assert.ok(p.example, `${p.id} has no example`);

    const firstGap = p.gaps[0]?.number;
    const expected = firstGap === 17
      ? Array.from({ length: 8 }, (_, i) => 17 + i)
      : Array.from({ length: 10 }, (_, i) => 25 + i);

    assert.deepEqual(p.gaps.map((gap) => gap.number), expected, `${p.id} gap range`);

    const text = p.paragraphs.join('\n');
    assert.ok(text.includes(`[[${p.example.number}]]`), `${p.id} missing example placeholder`);

    for (const gap of p.gaps) {
      assert.ok(text.includes(`[[${gap.number}]]`), `${p.id} missing placeholder ${gap.number}`);
      assert.ok(gap.root, `${p.id} gap ${gap.number} has no root`);
      assert.equal(gap.root, gap.root.toUpperCase(), `${p.id} gap ${gap.number} root not uppercase`);
      assert.ok(gap.answer, `${p.id} gap ${gap.number} has no answer`);
      assert.ok(gap.acceptable.includes(gap.answer), `${p.id} gap ${gap.number} acceptable missing answer`);
      assert.ok(gap.explanation, `${p.id} gap ${gap.number} has no explanation`);
      assert.ok(Array.isArray(gap.family) && gap.family.length > 0, `${p.id} gap ${gap.number} has no family`);
    }
  }
});

test('getWordFormationPassage returns passages by id', () => {
  assert.equal(getWordFormationPassage('tea')?.title, 'Tea');
  assert.equal(getWordFormationPassage('understanding-time')?.gaps.length, 8);
  assert.equal(getWordFormationPassage('missing'), null);
});

test('every passage scores full marks with its own answer key', () => {
  for (const p of wordFormationPassages) {
    const answers = Object.fromEntries(p.gaps.map((gap) => [gap.number, gap.answer]));
    const result = scoreWordFormationPassage(p, answers);

    assert.equal(result.score, p.gaps.length, `${p.id} score`);
    assert.equal(result.total, p.gaps.length, `${p.id} total`);
    assert.equal(result.percentage, 100, `${p.id} percentage`);
  }
});

test('accepted spelling variants are marked correct', () => {
  const motorcycling = getWordFormationPassage('practice-test-9-motorcycling');
  assert.equal(checkWordFormationAnswer(motorcycling.gaps.find((gap) => gap.number === 30), 'traveling').correct, true);
  assert.equal(checkWordFormationAnswer(motorcycling.gaps.find((gap) => gap.number === 33), 'marvelous').correct, true);
  assert.equal(checkWordFormationAnswer(motorcycling.gaps.find((gap) => gap.number === 34), 'favorable').correct, true);

  const games = getWordFormationPassage('games-in-space');
  assert.equal(checkWordFormationAnswer(games.gaps.find((gap) => gap.number === 21), 'mix').correct, true);
});
