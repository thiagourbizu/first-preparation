import test from 'node:test';
import assert from 'node:assert/strict';

import phrasalVerbs from '../data/phrasalVerbs.js';
import {
  getAllPhrasalVerbs,
  getTopics,
  searchPhrasalVerbs,
  shuffle,
  buildMeaningQuestion,
  buildVerbQuestion,
  buildQuiz,
  isCorrect,
  loadProgress,
  saveAnswer,
  getWrongIds,
  resetProgress,
} from './phrasalVerbs.js';

const rng = () => 0.42;
const entry = phrasalVerbs.find((e) => e.phrasal_verb === 'give up');

test('dataset has at least 60 curated entries', () => {
  assert.ok(phrasalVerbs.length >= 60, `only ${phrasalVerbs.length} entries`);
});

test('dataset entries have unique ids and phrasal verbs', () => {
  const ids = new Set();
  const verbs = new Set();
  for (const e of phrasalVerbs) {
    assert.ok(!ids.has(e.id), `duplicate id ${e.id}`);
    assert.ok(!verbs.has(e.phrasal_verb), `duplicate verb ${e.phrasal_verb}`);
    ids.add(e.id);
    verbs.add(e.phrasal_verb);
  }
});

test('every entry has the required non-empty fields', () => {
  const required = ['id', 'phrasal_verb', 'meaning_en', 'meaning_es', 'example', 'topic'];
  for (const e of phrasalVerbs) {
    for (const key of required) {
      assert.equal(typeof e[key], 'string', `${e.id}.${key} must be a string`);
      assert.ok(e[key].trim().length > 0, `${e.id}.${key} must not be empty`);
    }
    assert.equal(typeof e.separable, 'boolean', `${e.id}.separable must be a boolean`);
    assert.equal(typeof e.transitive, 'boolean', `${e.id}.transitive must be a boolean`);
  }
});

test('every example is a full sentence', () => {
  for (const e of phrasalVerbs) {
    assert.ok(e.example.split(/\s+/).length >= 3, `${e.id} example is too short`);
    assert.match(e.example, /[.!?]$/, `${e.id} example should end with punctuation`);
  }
});

test('getAllPhrasalVerbs returns the full dataset', () => {
  assert.equal(getAllPhrasalVerbs().length, phrasalVerbs.length);
});

test('getTopics returns unique sorted topics', () => {
  const topics = getTopics();
  assert.deepEqual(topics, [...new Set(topics)].sort());
  assert.ok(topics.includes('travel'));
});

test('searchPhrasalVerbs returns every entry for an empty query and "all" topic', () => {
  assert.equal(searchPhrasalVerbs('', 'all').length, phrasalVerbs.length);
});

test('searchPhrasalVerbs matches the phrasal verb', () => {
  const results = searchPhrasalVerbs('give', 'all');
  assert.ok(results.some((e) => e.phrasal_verb === 'give up'));
});

test('searchPhrasalVerbs matches Spanish meanings', () => {
  const results = searchPhrasalVerbs('cuidar', 'all');
  assert.ok(results.some((e) => e.phrasal_verb === 'look after'));
});

test('searchPhrasalVerbs filters by topic', () => {
  const results = searchPhrasalVerbs('', 'travel');
  assert.ok(results.length > 0);
  assert.ok(results.every((e) => e.topic === 'travel'));
});

test('searchPhrasalVerbs combines query and topic', () => {
  const results = searchPhrasalVerbs('check', 'travel');
  assert.ok(results.some((e) => e.phrasal_verb === 'check in'));
  assert.ok(results.every((e) => e.topic === 'travel'));
});

test('shuffle preserves items and does not mutate the input', () => {
  const input = [1, 2, 3, 4, 5];
  const out = shuffle(input, rng);
  assert.deepEqual([...input], [1, 2, 3, 4, 5]);
  assert.deepEqual([...out].sort((a, b) => a - b), [1, 2, 3, 4, 5]);
});

test('buildMeaningQuestion asks for the meaning of a phrasal verb', () => {
  const q = buildMeaningQuestion(entry, phrasalVerbs, 4, rng);
  assert.equal(q.type, 'meaning');
  assert.equal(q.prompt, 'give up');
  assert.equal(q.options.length, 4);
  assert.equal(new Set(q.options).size, 4);
  assert.equal(q.options[q.answerIndex], entry.meaning_en);
});

test('buildVerbQuestion asks for the phrasal verb matching a meaning', () => {
  const q = buildVerbQuestion(entry, phrasalVerbs, 4, rng);
  assert.equal(q.type, 'verb');
  assert.equal(q.prompt, entry.meaning_en);
  assert.equal(q.options.length, 4);
  assert.equal(new Set(q.options).size, 4);
  assert.equal(q.options[q.answerIndex], entry.phrasal_verb);
});

test('question builders use the correct answer exactly once', () => {
  for (const e of phrasalVerbs) {
    const meaning = buildMeaningQuestion(e, phrasalVerbs, 4, rng);
    const verb = buildVerbQuestion(e, phrasalVerbs, 4, rng);
    assert.equal(meaning.options.filter((o) => o === e.meaning_en).length, 1);
    assert.equal(verb.options.filter((o) => o === e.phrasal_verb).length, 1);
  }
});

test('buildQuiz returns the requested number of unique questions', () => {
  const quiz = buildQuiz(phrasalVerbs, 10, rng);
  assert.equal(quiz.length, 10);
  assert.equal(new Set(quiz.map((q) => q.entry.id)).size, 10);
  assert.ok(quiz.every((q) => q.options.length === 4));
  assert.ok(quiz.every((q) => typeof q.options[q.answerIndex] === 'string'));
});

test('buildQuiz alternates meaning and verb questions', () => {
  const quiz = buildQuiz(phrasalVerbs, 6, rng);
  assert.deepEqual(
    quiz.map((q) => q.type),
    ['meaning', 'verb', 'meaning', 'verb', 'meaning', 'verb'],
  );
});

test('buildQuiz keeps four options when the selected pool is small', () => {
  const quiz = buildQuiz([entry], 1, rng, phrasalVerbs);
  assert.equal(quiz.length, 1);
  assert.equal(quiz[0].options.length, 4);
});

test('buildQuiz never asks more questions than there are entries', () => {
  const quiz = buildQuiz(phrasalVerbs, 999, rng);
  assert.equal(quiz.length, phrasalVerbs.length);
});

test('isCorrect checks the answer index', () => {
  const q = buildMeaningQuestion(entry, phrasalVerbs, 4, rng);
  assert.equal(isCorrect(q, q.answerIndex), true);
  assert.equal(isCorrect(q, (q.answerIndex + 1) % q.options.length), false);
});

test('loadProgress returns an empty object when nothing is stored', () => {
  resetProgress();
  assert.deepEqual(loadProgress(), {});
});

test('saveAnswer accumulates seen, correct and wrong counts', () => {
  resetProgress();
  const first = saveAnswer('pv-001', true);
  assert.deepEqual(first['pv-001'], { seen: 1, correct: 1, wrong: 0 });
  const second = saveAnswer('pv-001', false);
  assert.deepEqual(second['pv-001'], { seen: 2, correct: 1, wrong: 1 });
});

test('getWrongIds returns the ids with at least one wrong answer', () => {
  const progress = {
    'pv-001': { seen: 1, correct: 0, wrong: 1 },
    'pv-002': { seen: 1, correct: 1, wrong: 0 },
  };
  assert.deepEqual(getWrongIds(progress), ['pv-001']);
});
