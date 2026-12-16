import { openClozeExercises } from '../data/openCloze.js';

export function getOpenClozeExercises() {
  return openClozeExercises;
}

export function getOpenClozeExercise(id) {
  return openClozeExercises.find((exercise) => exercise.id === id) ?? null;
}

export function normalizeOpenClozeAnswer(value) {
  return String(value ?? '')
    .trim()
    .toUpperCase()
    .replace(/[’`]/g, "'")
    .replace(/\s+/g, ' ')
    .replace(/^[.,!?;:]+|[.,!?;:]+$/g, '')
    .trim();
}

export function checkOpenClozeAnswer(gap, userAnswer) {
  const correctAnswer = normalizeOpenClozeAnswer(gap.answer);
  const normalized = normalizeOpenClozeAnswer(userAnswer);
  const wordCount = normalized ? normalized.split(' ').length : 0;
  const acceptable = [gap.answer, ...(gap.acceptable ?? [])].map(
    normalizeOpenClozeAnswer,
  );

  return {
    number: gap.number,
    correct:
      normalized.length > 0 &&
      wordCount === 1 &&
      acceptable.includes(normalized),
    blank: normalized.length === 0,
    userAnswer: normalized,
    correctAnswer,
    wordCount,
    tooManyWords: wordCount > 1,
    explanation: gap.explanation,
  };
}

export function scoreOpenClozeExercise(exercise, answers = {}) {
  const total = exercise.gaps.length;
  const results = exercise.gaps.map((gap) =>
    checkOpenClozeAnswer(gap, answers[gap.number] ?? ''),
  );
  const score = results.filter((result) => result.correct).length;

  return {
    score,
    total,
    percentage: total === 0 ? 0 : Math.round((score / total) * 1000) / 10,
    results,
  };
}
