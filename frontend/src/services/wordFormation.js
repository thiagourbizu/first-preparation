import { wordFormationPassages } from '../data/wordFormation.js';

export function getWordFormationPassages() {
  return wordFormationPassages;
}

export function getWordFormationPassage(id) {
  return wordFormationPassages.find((passage) => passage.id === id) || null;
}

export function normalizeWordFormationAnswer(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[’`]/g, "'")
    .replace(/[.,!?;:]+$/g, '')
    .replace(/\s+/g, ' ');
}

export function checkWordFormationAnswer(gap, userAnswer) {
  const correctAnswer = gap.answer;
  const normalized = normalizeWordFormationAnswer(userAnswer);

  if (!normalized) {
    return {
      correct: false,
      blank: true,
      userAnswer: '',
      correctAnswer,
      explanation: gap.explanation,
      family: gap.family || [],
    };
  }

  const candidates = [correctAnswer, ...(gap.acceptable || [])].map(
    normalizeWordFormationAnswer,
  );

  return {
    correct: candidates.includes(normalized),
    blank: false,
    userAnswer: normalized,
    correctAnswer,
    explanation: gap.explanation,
    family: gap.family || [],
  };
}

export function scoreWordFormationPassage(passage, answers = {}) {
  const results = passage.gaps.map((gap) => ({
    number: gap.number,
    root: gap.root,
    ...checkWordFormationAnswer(gap, answers[gap.number]),
  }));

  const total = passage.gaps.length;
  const score = results.filter((result) => result.correct).length;

  return {
    score,
    total,
    percentage: total ? Math.round((score / total) * 1000) / 10 : 0,
    results,
  };
}
