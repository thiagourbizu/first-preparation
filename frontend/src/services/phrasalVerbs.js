import phrasalVerbs from '../data/phrasalVerbs.js';

const PROGRESS_KEY = 'b2_pv_progress';
let memoryProgress = {};

export function getAllPhrasalVerbs() {
  return phrasalVerbs;
}

export function getTopics() {
  return [...new Set(phrasalVerbs.map((entry) => entry.topic))].sort();
}

export function searchPhrasalVerbs(query = '', topic = 'all') {
  const needle = String(query || '').trim().toLowerCase();
  return phrasalVerbs.filter((entry) => {
    if (topic && topic !== 'all' && entry.topic !== topic) return false;
    if (!needle) return true;
    return [entry.phrasal_verb, entry.meaning_en, entry.meaning_es].some((value) =>
      value.toLowerCase().includes(needle),
    );
  });
}

export function shuffle(list, rng = Math.random) {
  const result = [...list];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function buildOptions(correct, values, optionCount, rng) {
  const unique = [...new Set(values)].filter((value) => value !== correct);
  const distractors = shuffle(unique, rng).slice(0, Math.max(0, optionCount - 1));
  const options = shuffle([correct, ...distractors], rng);
  return { options, answerIndex: options.indexOf(correct) };
}

export function buildMeaningQuestion(entry, pool = phrasalVerbs, optionCount = 4, rng = Math.random) {
  const { options, answerIndex } = buildOptions(
    entry.meaning_en,
    pool.map((item) => item.meaning_en),
    optionCount,
    rng,
  );
  return {
    type: 'meaning',
    entry,
    prompt: entry.phrasal_verb,
    options,
    answerIndex,
  };
}

export function buildVerbQuestion(entry, pool = phrasalVerbs, optionCount = 4, rng = Math.random) {
  const { options, answerIndex } = buildOptions(
    entry.phrasal_verb,
    pool.map((item) => item.phrasal_verb),
    optionCount,
    rng,
  );
  return {
    type: 'verb',
    entry,
    prompt: entry.meaning_en,
    options,
    answerIndex,
  };
}

// `entries` are the phrasal verbs that become questions; `distractorPool` supplies
// the wrong options. They differ for a "review mistakes" round with few entries.
export function buildQuiz(entries, size = 10, rng = Math.random, distractorPool = entries) {
  const selected = shuffle(entries, rng).slice(0, Math.min(size, entries.length));
  return selected.map((entry, index) =>
    index % 2 === 0
      ? buildMeaningQuestion(entry, distractorPool, 4, rng)
      : buildVerbQuestion(entry, distractorPool, 4, rng),
  );
}

export function isCorrect(question, selectedIndex) {
  return question.answerIndex === selectedIndex;
}

function readProgress() {
  if (typeof localStorage !== 'undefined') {
    try {
      const raw = localStorage.getItem(PROGRESS_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  }
  return { ...memoryProgress };
}

function writeProgress(progress) {
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
    } catch {
      // Storage can be unavailable (private mode, quota); keep the in-memory copy.
    }
  } else {
    memoryProgress = { ...progress };
  }
}

export function loadProgress() {
  return readProgress();
}

export function saveAnswer(id, correct) {
  const progress = readProgress();
  const previous = progress[id] || { seen: 0, correct: 0, wrong: 0 };
  progress[id] = {
    seen: previous.seen + 1,
    correct: previous.correct + (correct ? 1 : 0),
    wrong: previous.wrong + (correct ? 0 : 1),
  };
  writeProgress(progress);
  return progress;
}

export function getWrongIds(progress = readProgress()) {
  return Object.entries(progress)
    .filter(([, stats]) => stats && stats.wrong > 0)
    .map(([id]) => id);
}

export function resetProgress() {
  memoryProgress = {};
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.removeItem(PROGRESS_KEY);
    } catch {
      // Ignore unavailable storage.
    }
  }
}
