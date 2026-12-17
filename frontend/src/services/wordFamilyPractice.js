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

export const WORD_FAMILY_PROGRESS_STORAGE_KEY = 'fce-word-family-progress-v1';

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

function toWordFamilyQuestion(family) {
  return {
    root: family.root,
    total: family.targets.length,
    targets: family.targets.map((target) => ({
      key: target.key,
      answer: target.answer,
      accepted: [...target.accepted],
    })),
  };
}

export function getWordFamilyQuestion(pool, root) {
  const normalizedRoot = String(root || '').trim().toUpperCase();
  if (!normalizedRoot) return null;

  const family = (pool || []).find(
    (entry) =>
      entry?.root === normalizedRoot &&
      Array.isArray(entry.targets) &&
      entry.targets.length >= 2,
  );

  return family ? toWordFamilyQuestion(family) : null;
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

  return toWordFamilyQuestion(source[index]);
}

export function buildRandomWordFamilyQuestions(
  pool = getWordFamilyPracticePool(),
  count = 10,
  random = Math.random,
) {
  const source = (pool || []).filter(
    (family) =>
      family?.root &&
      Array.isArray(family.targets) &&
      family.targets.length >= 2,
  );
  const limit = Math.max(
    0,
    Math.min(Math.floor(Number(count) || 0), source.length),
  );
  if (!limit) return [];

  for (let index = source.length - 1; index > 0; index -= 1) {
    const rawRandom = typeof random === 'function' ? random() : random;
    const value = Number(rawRandom);
    const ratio = Number.isFinite(value) ? Math.min(Math.max(value, 0), 1) : 0;
    const swapIndex = Math.min(index, Math.floor(ratio * (index + 1)));
    [source[index], source[swapIndex]] = [source[swapIndex], source[index]];
  }

  return source.slice(0, limit).map(toWordFamilyQuestion);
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

function normalizeCount(value, fallback = 0) {
  const number = Number(value);
  return Number.isFinite(number) && number >= 0
    ? Math.floor(number)
    : fallback;
}

export function normalizeWordFamilyProgress(raw) {
  const families = {};

  if (raw && typeof raw === 'object' && raw.families && typeof raw.families === 'object') {
    for (const [root, stats] of Object.entries(raw.families)) {
      const normalizedRoot = String(root || '').trim().toUpperCase();
      if (!normalizedRoot || !stats || typeof stats !== 'object') continue;

      const lastTotal = normalizeCount(stats.lastTotal);
      if (!lastTotal) continue;

      const lastScore = Math.min(normalizeCount(stats.lastScore), lastTotal);
      const lastMissed = Array.isArray(stats.lastMissed)
        ? [
            ...new Set(
              stats.lastMissed
                .map((item) => String(item || '').trim())
                .filter(Boolean),
            ),
          ]
        : [];

      families[normalizedRoot] = {
        attempts: normalizeCount(stats.attempts),
        lastScore,
        lastTotal,
        lastMissed,
        lastPracticedAt: normalizeCount(stats.lastPracticedAt),
      };
    }
  }

  return { version: 1, families };
}

export function loadWordFamilyProgress(storage = globalThis.localStorage) {
  try {
    const raw = storage?.getItem(WORD_FAMILY_PROGRESS_STORAGE_KEY);
    return normalizeWordFamilyProgress(raw ? JSON.parse(raw) : null);
  } catch {
    return normalizeWordFamilyProgress(null);
  }
}

export function saveWordFamilyProgress(
  progress,
  storage = globalThis.localStorage,
) {
  const normalized = normalizeWordFamilyProgress(progress);

  try {
    storage?.setItem(
      WORD_FAMILY_PROGRESS_STORAGE_KEY,
      JSON.stringify(normalized),
    );
  } catch {}

  return normalized;
}

export function recordWordFamilyResult(
  progress,
  question,
  result,
  timestamp = Date.now(),
) {
  const normalized = normalizeWordFamilyProgress(progress);
  const root = String(question?.root || '').trim().toUpperCase();
  const total = normalizeCount(result?.total ?? question?.total);
  if (!root || !total) return normalized;

  const previous = normalized.families[root];
  const score = Math.min(normalizeCount(result?.score), total);
  const missed = Array.isArray(result?.entries)
    ? result.entries
        .filter((entry) => !entry.correct)
        .map((entry) => String(entry.answer || '').trim())
        .filter(Boolean)
    : [];

  normalized.families[root] = {
    attempts: (previous?.attempts || 0) + 1,
    lastScore: score,
    lastTotal: total,
    lastMissed: [...new Set(missed)],
    lastPracticedAt: normalizeCount(timestamp),
  };

  return normalized;
}
