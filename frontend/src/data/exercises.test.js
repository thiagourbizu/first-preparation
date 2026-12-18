import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const exercises = JSON.parse(
  fs.readFileSync(new URL('./exercises.json', import.meta.url), 'utf8'),
);

const EXPANDED_SOURCES = {
  EnglishRevealed: 18,
  'KSE Academy': 23,
  Autoenglish: 16,
  UsingEnglish: 7,
  EnglishSmarts: 10,
};

function words(text) {
  return (text || '').toLowerCase().replace(/[’‘`]/g, "'").match(/[a-z0-9']+/g) || [];
}

test('rewrite exercise dataset has unique ids and complete, well-formed entries', () => {
  assert.ok(Array.isArray(exercises));
  assert.ok(exercises.length > 0);
  assert.equal(
    new Set(exercises.map((exercise) => exercise.id)).size,
    exercises.length,
  );

  for (const exercise of exercises) {
    const label = `exercise ${exercise.id}`;

    assert.ok(exercise.sentence_given?.trim(), `${label} sentence_given`);
    assert.doesNotMatch(
      exercise.sentence_given.trim(),
      /^\(.*\)$/,
      `${label} sentence_given must contain a sentence, not a note`,
    );
    assert.match(exercise.keyword, /^[A-Z]+$/, `${label} keyword`);
    assert.match(
      exercise.incomplete_phrase,
      /\.\.\./,
      `${label} incomplete_phrase must contain a gap marker`,
    );
    assert.ok(exercise.correct_answer?.trim(), `${label} correct_answer`);
  }
});

test('web rewrite expansion adds exercises from the five new sources', () => {
  const counts = {};
  for (const exercise of exercises) {
    if (Object.hasOwn(EXPANDED_SOURCES, exercise.book)) {
      counts[exercise.book] = (counts[exercise.book] || 0) + 1;
    }
  }

  assert.deepEqual(counts, EXPANDED_SOURCES);
  assert.equal(exercises.length, 894);
});

test('web rewrite expansion entries keep provenance and valid answer keys', () => {
  const expanded = exercises.filter((exercise) =>
    Object.hasOwn(EXPANDED_SOURCES, exercise.book),
  );

  assert.equal(expanded.length, 74);
  assert.equal(
    new Set(expanded.map((exercise) => exercise.id)).size,
    expanded.length,
  );
  assert.equal(
    new Set(expanded.map((exercise) => `${exercise.sentence_given}|${exercise.keyword}`)).size,
    expanded.length,
  );

  for (const exercise of expanded) {
    const label = `exercise ${exercise.id}`;

    assert.match(exercise.source_url, /^https:\/\//, `${label} source_url`);
    assert.ok(
      exercise.page_identifier.startsWith(exercise.book),
      `${label} page_identifier should name its source`,
    );
    assert.equal(exercise.verified, true, `${label} verified`);
    assert.equal(exercise.is_locked, false, `${label} is_locked`);
    assert.ok(
      exercise.acceptable_answers.includes(exercise.correct_answer),
      `${label} acceptable_answers should include correct_answer`,
    );

    for (const answer of [exercise.correct_answer, ...exercise.acceptable_answers]) {
      const wordCount = answer.trim().split(/\s+/).length;
      assert.ok(
        wordCount >= 2 && wordCount <= 5,
        `${label} answer must use 2-5 words: ${answer}`,
      );
      assert.ok(
        answer.toLowerCase().includes(exercise.keyword.toLowerCase()),
        `${label} answer must contain ${exercise.keyword}: ${answer}`,
      );
    }
  }
});

test('Flo-Joe Two Changes exercise 3 has its fields restored', () => {
  const exercise = exercises.find((entry) => entry.id === 750);

  assert.ok(exercise);
  assert.equal(exercise.page_identifier, 'Flo-Joe - Two Changes');
  assert.equal(exercise.exercise_number, 3);
  assert.equal(
    exercise.sentence_given,
    "'I DON'T SHARE YOUR VIEWS ON POLITICS' HE SAID.",
  );
  assert.equal(exercise.keyword, 'AGREE');
  assert.equal(exercise.incomplete_phrase, '... my views on politics.');
  assert.equal(exercise.correct_answer, 'he did not agree with');
  assert.ok(exercise.acceptable_answers.includes("he didn't agree with"));
  assert.ok(exercise.acceptable_answers.includes('he did not agree with'));
  assert.equal(exercise.explanation, '(Reported speech + verb change)');
});

test('ENG Exam Test 3 exercise 2 combines into a grammatical sentence', () => {
  const exercise = exercises.find((entry) => entry.id === 321);

  assert.ok(exercise);
  assert.equal(exercise.incomplete_phrase, 'The reason ... was its poor state.');
  assert.equal(exercise.correct_answer, 'why the building was demolished');
  assert.ok(exercise.acceptable_answers.includes('why the building got demolished'));

  for (const answer of [exercise.correct_answer, ...exercise.acceptable_answers]) {
    const wordCount = answer.split(/\s+/).length;
    assert.ok(wordCount >= 2 && wordCount <= 5, `${answer} must use 2-5 words`);
    assert.equal(
      exercise.incomplete_phrase.replace('...', answer),
      `The reason ${answer} was its poor state.`,
    );
  }
});

test('ENG Exam Test 21 exercise 2 combines into a grammatical sentence', () => {
  const exercise = exercises.find((entry) => entry.id === 501);

  assert.ok(exercise);
  assert.equal(exercise.incomplete_phrase, 'It is ... for the current crisis.');
  assert.equal(exercise.correct_answer, 'the management we should blame');
  assert.ok(exercise.acceptable_answers.includes('the management we must blame'));

  for (const answer of [exercise.correct_answer, ...exercise.acceptable_answers]) {
    const wordCount = answer.split(/\s+/).length;
    assert.ok(wordCount >= 2 && wordCount <= 5, `${answer} must use 2-5 words`);
    assert.equal(
      exercise.incomplete_phrase.replace('...', answer),
      `It is ${answer} for the current crisis.`,
    );
  }
});

test('ENG Exam Test 21 exercise 3 keeps the outer "to" outside the gap', () => {
  const exercise = exercises.find((entry) => entry.id === 502);

  assert.ok(exercise);
  assert.equal(exercise.incomplete_phrase, 'Our ... to the traffic.');
  assert.equal(exercise.correct_answer, 'delay was due');
  assert.ok(exercise.acceptable_answers.includes('delay was due'));
  assert.ok(!exercise.acceptable_answers.includes('delay was due to'));
  assert.equal(
    exercise.incomplete_phrase.replace('...', exercise.correct_answer),
    'Our delay was due to the traffic.',
  );
});

test('answer keys do not repeat words already adjacent to the gap', () => {
  for (const exercise of exercises) {
    const gap = exercise.incomplete_phrase.indexOf('...');
    if (gap === -1) continue;

    const before = words(exercise.incomplete_phrase.slice(0, gap));
    const after = words(exercise.incomplete_phrase.slice(gap + 3));

    for (const answer of [exercise.correct_answer, ...exercise.acceptable_answers]) {
      const answerWords = words(answer);
      if (!answerWords.length) continue;

      assert.notEqual(
        answerWords[answerWords.length - 1],
        after[0],
        `exercise ${exercise.id} repeats a word after the gap: ${answer}`,
      );
      assert.notEqual(
        answerWords[0],
        before[before.length - 1],
        `exercise ${exercise.id} repeats a word before the gap: ${answer}`,
      );
    }
  }
});

test('answer keys do not contain consecutive duplicate words', () => {
  for (const exercise of exercises) {
    for (const answer of [exercise.correct_answer, ...exercise.acceptable_answers]) {
      const answerWords = words(answer);

      for (let index = 1; index < answerWords.length; index += 1) {
        assert.notEqual(
          answerWords[index],
          answerWords[index - 1],
          `exercise ${exercise.id} repeats a word in its answer: ${answer}`,
        );
      }
    }
  }
});
