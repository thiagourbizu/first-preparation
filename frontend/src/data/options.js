import { optionsTestExercises1 } from './optionsTests1.js';
import { optionsTestExercises2 } from './optionsTests2.js';
import { optionsPracticeExercises1 } from './optionsPractice1.js';
import { optionsPracticeExercises2 } from './optionsPractice2.js';
import { optionsBook2Exercises } from './optionsBook2.js';
import { optionsWebExercises } from './optionsWeb.js';

export const optionsCollections = [
  { id: 'class-book', label: 'Class book' },
  { id: 'extra', label: 'Extra practice' },
];

function withCollection(exercises, collection) {
  return exercises.map((exercise) => ({ ...exercise, collection }));
}

export const optionsExercises = [
  ...withCollection(optionsTestExercises1, 'class-book'),
  ...withCollection(optionsTestExercises2, 'class-book'),
  ...withCollection(optionsPracticeExercises1, 'class-book'),
  ...withCollection(optionsPracticeExercises2, 'class-book'),
  ...withCollection(optionsBook2Exercises, 'class-book'),
  ...withCollection(optionsWebExercises, 'extra'),
];
