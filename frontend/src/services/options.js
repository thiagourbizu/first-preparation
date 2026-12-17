import { optionsCollections, optionsExercises } from '../data/options.js';

export function getOptionsCollections() {
  return optionsCollections;
}

export function getOptionsExercises() {
  return optionsExercises;
}

export function getOptionsExercise(id) {
  return optionsExercises.find((exercise) => exercise.id === id) || null;
}

export function normalizeOptionsAnswer(value) {
  return String(value || '')
    .trim()
    .toUpperCase();
}

export function checkOptionsAnswer(gap, userAnswer) {
  const correctAnswer = normalizeOptionsAnswer(gap.answer);
  const normalized = normalizeOptionsAnswer(userAnswer);

  if (!normalized) {
    return {
      correct: false,
      blank: true,
      userAnswer: '',
      userWord: '',
      correctAnswer,
      correctWord: gap.options[correctAnswer] || '',
      explanation: gap.explanation,
    };
  }

  return {
    correct: normalized === correctAnswer,
    blank: false,
    userAnswer: normalized,
    userWord: gap.options[normalized] || '',
    correctAnswer,
    correctWord: gap.options[correctAnswer] || '',
    explanation: gap.explanation,
  };
}

export function scoreOptionsExercise(exercise, answers = {}) {
  const results = exercise.gaps.map((gap) => ({
    number: gap.number,
    ...checkOptionsAnswer(gap, answers[gap.number]),
  }));

  const total = exercise.gaps.length;
  const score = results.filter((result) => result.correct).length;

  return {
    score,
    total,
    percentage: total ? Math.round((score / total) * 1000) / 10 : 0,
    results,
  };
}
