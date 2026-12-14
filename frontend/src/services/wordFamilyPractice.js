import { wordFormationPassages } from '../data/wordFormation.js';
import { normalizeWordFormationAnswer } from './wordFormation.js';

const SPELLING_VARIANT_GROUPS = [
  ['marvellous', 'marvelous'],
  ['marvellously', 'marvelously'],
  ['favourable', 'favorable'],
  ['favourably', 'favorably'],
  ['favour', 'favor'],
  ['unfavourable', 'unfavorable'],
  ['organisation', 'organization'],
  ['organise', 'organize'],
  ['organiser', 'organizer'],
  ['minimise', 'minimize'],
  ['minimisation', 'minimization'],
  ['labour', 'labor'],
  ['labourer', 'laborer'],
  ['labourers', 'laborers'],
  ['travelling', 'traveling'],
  ['traveller', 'traveler'],
  ['glamour', 'glamor'],
  ['glamourous', 'glamorous'],
  ['energise', 'energize'],
  ['characterise', 'characterize'],
  ['familiarise', 'familiarize'],
  ['criticise', 'criticize'],
  ['further', 'farther'],
  ['furthest', 'farthest'],
];

const variantLookup = new Map();

for (const group of SPELLING_VARIANT_GROUPS) {
  const accepted = [
    ...new Set(group.map(normalizeWordFormationAnswer).filter(Boolean)),
  ];
  if (!accepted.length) continue;

  const variant = {
    key: accepted[0],
    answer: accepted[0],
    accepted,
  };

  for (const form of accepted) {
    variantLookup.set(form, variant);
  }
}

export function getWordFamilyPracticePool(passages = wordFormationPassages) {
  const families = new Map();

  for (const passage of passages || []) {
    for (const gap of passage?.gaps || []) {
      const root = String(gap?.root || '').trim().toUpperCase();
      if (!root) continue;

      if (!families.has(root)) {
        families.set(root, { root, targets: new Map() });
      }

      const family = families.get(root);

      for (const rawForm of gap.family || []) {
        const normalized = normalizeWordFormationAnswer(rawForm);
        if (!normalized) continue;

        const variant = variantLookup.get(normalized);
        const key = variant?.key || normalized;
        const answer = variant?.answer || normalized;
        const accepted = variant?.accepted || [normalized];

        if (!family.targets.has(key)) {
          family.targets.set(key, {
            key,
            answer,
            accepted: new Set(),
          });
        }

        const target = family.targets.get(key);
        for (const form of accepted) {
          target.accepted.add(form);
        }
      }
    }
  }

  return [...families.values()]
    .map(({ root, targets }) => ({
      root,
      targets: [...targets.values()].map(({ key, answer, accepted }) => ({
        key,
        answer,
        accepted: [...accepted],
      })),
    }))
    .filter((family) => family.targets.length >= 2);
}

export function buildWordFamilyQuestion(
  pool = getWordFamilyPracticePool(),
  random = Math.random,
  excludeRoot = null,
) {
  const candidates = (pool || []).filter(
    (family) =>
      family?.root &&
      Array.isArray(family.targets) &&
      family.targets.length >= 2,
  );

  const withoutCurrent = excludeRoot
    ? candidates.filter((family) => family.root !== excludeRoot)
    : candidates;
  const source = withoutCurrent.length ? withoutCurrent : candidates;

  if (!source.length) return null;

  const rawRandom = typeof random === 'function' ? random() : random;
  const value = Number(rawRandom);
  const ratio = Number.isFinite(value) ? Math.min(Math.max(value, 0), 1) : 0;
  const index = Math.min(source.length - 1, Math.floor(ratio * source.length));
  const selected = source[index];

  return {
    root: selected.root,
    total: selected.targets.length,
    targets: selected.targets.map((target) => ({
      key: target.key,
      answer: target.answer,
      accepted: [...target.accepted],
    })),
  };
}

export function checkWordFamilyAnswers(question, answers = []) {
  const targets = Array.isArray(question?.targets) ? question.targets : [];
  const total = targets.length;
  const answerList = Array.isArray(answers) ? answers : [];

  const normalizedTargets = targets.map((target, index) => {
    const answer = normalizeWordFormationAnswer(target?.answer || target?.key);
    const accepted = [
      ...new Set(
        [target?.answer, target?.key, ...(target?.accepted || [])]
          .map(normalizeWordFormationAnswer)
          .filter(Boolean),
      ),
    ];

    return {
      index,
      key: normalizeWordFormationAnswer(target?.key) || answer,
      answer,
      accepted,
    };
  });

  const slotCount = Math.max(total, answerList.length);
  const matched = new Map();
  const results = [];
  const unmatched = [];

  for (let index = 0; index < slotCount; index += 1) {
    const normalized = normalizeWordFormationAnswer(answerList[index]);

    if (!normalized) {
      results.push({
        index,
        userAnswer: '',
        normalizedAnswer: '',
        blank: true,
        correct: false,
        targetKey: null,
        expectedAnswer: null,
      });
      continue;
    }

    const targetIndex = normalizedTargets.findIndex(
      (target) =>
        !matched.has(target.index) && target.accepted.includes(normalized),
    );

    if (targetIndex === -1) {
      results.push({
        index,
        userAnswer: normalized,
        normalizedAnswer: normalized,
        blank: false,
        correct: false,
        targetKey: null,
        expectedAnswer: null,
      });
      unmatched.push({ index, userAnswer: normalized });
      continue;
    }

    const target = normalizedTargets[targetIndex];
    matched.set(target.index, index);
    results.push({
      index,
      userAnswer: normalized,
      normalizedAnswer: normalized,
      blank: false,
      correct: true,
      targetKey: target.key,
      expectedAnswer: target.answer,
    });
  }

  const entries = normalizedTargets.map((target) => {
    const resultIndex = matched.get(target.index);

    return {
      key: target.key,
      answer: target.answer,
      accepted: [...target.accepted],
      correct: resultIndex !== undefined,
      userAnswer:
        resultIndex !== undefined ? results[resultIndex].normalizedAnswer : '',
      resultIndex: resultIndex ?? null,
    };
  });

  const score = entries.filter((entry) => entry.correct).length;

  return {
    score,
    total,
    percentage: total ? Math.round((score / total) * 1000) / 10 : 0,
    results,
    entries,
    unmatched,
  };
}
