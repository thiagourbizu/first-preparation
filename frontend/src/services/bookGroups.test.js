import test from 'node:test';
import assert from 'node:assert/strict';

import { BOOK_GROUPS, getBookGroup, groupBooks } from './bookGroups.js';

const OLD_SOURCES = [
  'libro_clase',
  'ENG Exam',
  'Flo-Joe',
  'ESL Lounge',
  'ENG XAM',
];

const NEW_SOURCES = [
  'EnglishRevealed',
  'KSE Academy',
  'Autoenglish',
  'UsingEnglish',
  'EnglishSmarts',
];

test('new web providers are grouped separately from the original sources', () => {
  for (const key of OLD_SOURCES) {
    assert.equal(getBookGroup(key), 'old', `${key} should be an old source`);
  }
  for (const key of NEW_SOURCES) {
    assert.equal(getBookGroup(key), 'new', `${key} should be a new source`);
  }
});

test('unknown source keys fall back to the old group', () => {
  assert.equal(getBookGroup('future-source'), 'old');
});

test('groupBooks keeps group order, labels, and source order', () => {
  const grouped = groupBooks([
    { key: 'EnglishRevealed', group: 'new' },
    { key: 'libro_clase', group: 'old' },
    { key: 'Autoenglish', group: 'new' },
  ]);

  assert.deepEqual(BOOK_GROUPS.map((group) => group.label), ['Old sources', 'New sources']);
  assert.deepEqual(grouped.map((group) => group.id), ['old', 'new']);
  assert.deepEqual(grouped[0].books.map((book) => book.key), ['libro_clase']);
  assert.deepEqual(grouped[1].books.map((book) => book.key), ['EnglishRevealed', 'Autoenglish']);
});

test('groupBooks omits empty groups', () => {
  const grouped = groupBooks([
    { key: 'UsingEnglish', group: 'new' },
  ]);

  assert.deepEqual(grouped.map((group) => group.id), ['new']);
  assert.deepEqual(grouped[0].books.map((book) => book.key), ['UsingEnglish']);
});
