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

export function toggleOptionsAnswer(currentAnswer, optionLetter) {
  const current = normalizeOptionsAnswer(currentAnswer);
  const option = normalizeOptionsAnswer(optionLetter);
  return current === option ? '' : option;
}

function shuffle(items, random) {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
}

export function shuffleOptions(options, answer, random = Math.random) {
  const letters = Object.keys(options);
  const shuffledLetters = shuffle(letters, random);
  const shuffledOptions = {};
  const targetLetter = normalizeOptionsAnswer(answer);
  let shuffledAnswer = targetLetter;

  shuffledLetters.forEach((originalLetter, index) => {
    const newLetter = letters[index];
    shuffledOptions[newLetter] = options[originalLetter];
    if (originalLetter === targetLetter) {
      shuffledAnswer = newLetter;
    }
  });

  return {
    options: shuffledOptions,
    answer: shuffledAnswer,
  };
}

export function shuffleOptionsExercise(exercise, random = Math.random) {
  if (!exercise) return exercise;

  return {
    ...exercise,
    example: exercise.example
      ? {
          ...exercise.example,
          ...shuffleOptions(exercise.example.options, exercise.example.answer, random),
        }
      : exercise.example,
    gaps: exercise.gaps.map((gap) => ({
      ...gap,
      ...shuffleOptions(gap.options, gap.answer, random),
    })),
  };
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
