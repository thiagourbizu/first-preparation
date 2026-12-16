import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const exercises = JSON.parse(
  fs.readFileSync(new URL('./exercises.json', import.meta.url), 'utf8'),
);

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
