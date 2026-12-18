<script setup>
import { computed, nextTick, reactive, ref } from 'vue';
import { BookOpen, RotateCcw, X } from 'lucide-vue-next';
import {
  getOptionsCollections,
  getOptionsExercise,
  getOptionsExercises,
  scoreOptionsExercise,
  shuffleOptionsExercise,
  toggleOptionsAnswer,
} from '../services/options.js';

const LETTERS = ['A', 'B', 'C', 'D'];

const collections = getOptionsCollections();
const exercises = getOptionsExercises();
const selectedId = ref(exercises[0]?.id || '');
const activeExercise = ref(
  shuffleOptionsExercise(getOptionsExercise(selectedId.value) || exercises[0]),
);
const exercise = computed(() => activeExercise.value);
const groupedExercises = computed(() =>
  collections
    .map((collection) => ({
      ...collection,
      exercises: exercises.filter((item) => item.collection === collection.id),
    }))
    .filter((group) => group.exercises.length > 0),
);

const answers = reactive({});
const submitted = ref(false);
const result = ref(null);
const resultEl = ref(null);

const example = computed(() => exercise.value.example || null);

const paragraphs = computed(() =>
  exercise.value.paragraphs.map((paragraph) =>
    paragraph
      .split(/(\[\[\d+\]\])/g)
      .filter(Boolean)
      .map((part) => {
        const match = part.match(/^\[\[(\d+)\]\]$/);
        if (!match) return { type: 'text', value: part };

        return {
          type: 'gap',
          number: Number(match[1]),
        };
      }),
  ),
);

const incorrectResults = computed(
  () => result.value?.results.filter((entry) => !entry.correct) || [],
);

const answeredCount = computed(
  () =>
    exercise.value.gaps.filter((gap) => Boolean(answers[gap.number])).length,
);

function entryFor(number) {
  return result.value?.results.find((entry) => entry.number === number) || null;
}

function gapBlankText(number) {
  if (example.value && number === example.value.number) {
    return example.value.answer;
  }
  return answers[number] || '.......';
}

function gapBlankClass(number) {
  if (example.value && number === example.value.number) {
    return 'text-cobalt font-bold';
  }
  if (!answers[number]) {
    return 'text-nordic-400 font-normal tracking-[0.12em]';
  }
  if (!submitted.value) {
    return 'text-cobalt font-bold';
  }
  return entryFor(number)?.correct
    ? 'text-emerald-600 font-bold'
    : 'text-rose-600 font-bold';
}

function optionClass(gap, letter) {
  const selected = answers[gap.number] === letter;

  if (!submitted.value) {
    return selected
      ? 'border-cobalt bg-cobalt-subtle text-cobalt-dark ring-1 ring-cobalt'
      : 'border-nordic-200 bg-white text-nordic-800 hover:border-nordic-400 hover:bg-nordic-50';
  }

  if (selected) {
    return entryFor(gap.number)?.correct
      ? 'border-emerald-400 bg-emerald-50 text-emerald-800'
      : 'border-rose-400 bg-rose-50 text-rose-800';
  }
  return 'border-nordic-200 bg-nordic-50 text-nordic-400';
}

function toggleAnswer(number, letter) {
  const next = toggleOptionsAnswer(answers[number], letter);
  if (next) {
    answers[number] = next;
  } else {
    delete answers[number];
  }
}

function submit() {
  result.value = scoreOptionsExercise(exercise.value, answers);
  submitted.value = true;
  nextTick(() => {
    resultEl.value?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}

function clearAnswers() {
  for (const key of Object.keys(answers)) delete answers[key];
  submitted.value = false;
  result.value = null;
}

function loadExercise() {
  activeExercise.value = shuffleOptionsExercise(
    getOptionsExercise(selectedId.value) || exercises[0],
  );
  clearAnswers();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function retryExercise() {
  loadExercise();
}
</script>

<template>
  <div class="max-w-5xl mx-auto px-4 py-8 sm:py-12 space-y-6">
    <!-- Header -->
    <div class="bg-white rounded-2xl border border-nordic-200 p-6 sm:p-8 space-y-3">
      <div class="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span class="text-xs font-semibold tracking-wider uppercase text-nordic-400">
            Cambridge B2 First · Part {{ exercise.part }}
          </span>
          <h1 class="font-heading font-bold text-2xl sm:text-3xl text-nordic-900">
            Options
          </h1>
        </div>
        <span
          class="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-md bg-nordic-100 text-nordic-700 border border-nordic-200"
        >
          <BookOpen class="w-3.5 h-3.5 text-nordic-400" />
          {{ exercise.source }}
        </span>
      </div>

      <label class="flex flex-col sm:flex-row sm:items-center gap-2">
        <span class="text-[11px] font-semibold tracking-wider uppercase text-nordic-400">
          Choose exercise
        </span>
        <select
          v-model="selectedId"
          class="w-full sm:w-auto sm:min-w-[22rem] rounded-xl border border-nordic-200 bg-white px-3 py-2 text-sm font-semibold text-nordic-800 focus:outline-none focus:ring-1 focus:ring-cobalt focus:border-cobalt"
          @change="loadExercise"
        >
          <optgroup
            v-for="group in groupedExercises"
            :key="group.id"
            :label="group.label"
          >
            <option
              v-for="item in group.exercises"
              :key="item.id"
              :value="item.id"
            >
              {{ item.title }}
            </option>
          </optgroup>
        </select>
      </label>

      <p class="text-sm text-nordic-500 leading-relaxed">
        Choose the best answer (A, B, C or D) for each gap. One mark per correct answer.
        Option positions are shuffled each time you load or restart an exercise.
        Click a selected option again to clear it.
      </p>
    </div>

    <!-- Book-style exam page -->
    <div class="bg-white rounded-2xl border border-nordic-200 p-5 sm:p-8 shadow-xs">
      <div class="max-w-3xl mx-auto">
        <!-- Main exam column -->
        <div class="min-w-0 space-y-5">
          <p class="text-center font-heading font-bold text-base text-nordic-900">
            Part {{ exercise.part }}
          </p>

          <div class="space-y-2">
            <p
              v-for="(line, index) in exercise.instructions"
              :key="index"
              class="text-sm leading-relaxed text-nordic-800"
            >
              {{ line }}
            </p>
          </div>

          <!-- Example -->
          <div v-if="example" class="space-y-2">
            <p class="font-heading font-bold text-sm text-nordic-900">
              Example:
            </p>

            <div class="flex flex-wrap items-baseline gap-x-5 gap-y-1 text-sm text-nordic-800">
              <span class="font-heading font-bold text-xs text-nordic-900">
                {{ example.number }}
              </span>
              <span
                v-for="letter in LETTERS"
                :key="letter"
                class="inline-flex items-baseline gap-2"
              >
                <span class="font-heading font-bold text-xs text-nordic-900">
                  {{ letter }}
                </span>
                <span>{{ example.options[letter] }}</span>
              </span>
            </div>

            <div
              class="grid grid-cols-5 w-full max-w-xs border border-nordic-900/70 text-center font-mono text-xs font-bold"
              role="group"
              :aria-label="`Example answer row. Answer ${example.answer}.`"
            >
              <div class="border-r border-nordic-900/70 py-1.5">
                {{ example.number }}
              </div>
              <div
                v-for="letter in LETTERS"
                :key="letter"
                class="border-r border-nordic-900/70 py-1.5 last:border-r-0"
              >
                <span
                  :class="letter === example.answer ? 'underline decoration-2 underline-offset-2' : ''"
                >
                  {{ letter }}
                </span>
              </div>
            </div>
          </div>

          <div class="border-t border-nordic-300"></div>

          <h2 class="font-heading font-bold text-2xl sm:text-3xl text-nordic-900 text-center">
            {{ exercise.title }}
          </h2>

          <!-- Passage with numbered gaps -->
          <div class="space-y-5">
            <p
              v-for="(paragraph, paragraphIndex) in paragraphs"
              :key="paragraphIndex"
              class="text-[15px] sm:text-base leading-8 text-nordic-900"
            >
              <template
                v-for="(segment, segmentIndex) in paragraph"
                :key="segmentIndex"
              >
                <span v-if="segment.type === 'text'">{{ segment.value }}</span>
                <span
                  v-else
                  class="inline-flex items-baseline gap-1 mx-0.5 align-baseline"
                >
                  <span class="font-semibold text-nordic-900">
                    ({{ segment.number }})
                  </span>
                  <span
                    :class="[
                      'inline-block text-center font-mono text-sm',
                      gapBlankClass(segment.number),
                    ]"
                  >
                    {{ gapBlankText(segment.number) }}
                  </span>
                </span>
              </template>
            </p>
          </div>

          <!-- Options grid: one row per gap, four A-D columns -->
          <div class="border-t border-nordic-200 pt-5 space-y-3">
            <div class="flex flex-wrap items-end justify-between gap-2">
              <h3 class="font-heading font-bold text-sm text-nordic-900">
                Choose the best answer
              </h3>
              <span class="text-[11px] font-semibold text-nordic-400">
                {{ answeredCount }} of {{ exercise.gaps.length }} answered
              </span>
            </div>

            <div class="space-y-2">
              <div
                v-for="gap in exercise.gaps"
                :key="gap.number"
                class="grid grid-cols-[1.75rem_minmax(0,1fr)] sm:grid-cols-[2.25rem_repeat(4,minmax(0,1fr))] items-stretch gap-1.5 sm:gap-2"
                role="group"
                :aria-label="`Question ${gap.number}`"
              >
                <span class="flex items-center justify-center font-heading font-bold text-sm text-nordic-900">
                  {{ gap.number }}
                </span>

                <div class="grid grid-cols-2 sm:contents gap-1.5">
                  <label
                    v-for="letter in LETTERS"
                    :key="letter"
                    :class="[
                      'flex items-center gap-1.5 rounded-lg border px-2 py-2 text-left transition focus-within:ring-2 focus-within:ring-cobalt/40',
                      submitted ? 'cursor-default' : 'cursor-pointer',
                      optionClass(gap, letter),
                    ]"
                  >
                    <input
                      :checked="answers[gap.number] === letter"
                      type="radio"
                      :name="`gap-${gap.number}`"
                      :value="letter"
                      :disabled="submitted"
                      :aria-label="`Question ${gap.number}, option ${letter}: ${gap.options[letter]}`"
                      class="sr-only"
                      @click="toggleAnswer(gap.number, letter)"
                    />
                    <span class="font-heading font-bold text-xs uppercase">
                      {{ letter }}
                    </span>
                    <span class="text-xs sm:text-sm leading-snug">
                      {{ gap.options[letter] }}
                    </span>
                  </label>
                </div>
              </div>
            </div>

            <p class="text-[11px] text-nordic-400 border-t border-nordic-100 pt-3">
              Select one option per gap. One mark per correct choice.
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- Submit bar -->
    <div class="bg-white rounded-2xl border border-nordic-200 p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xs">
      <div>
        <p class="font-heading font-bold text-sm text-nordic-900">
          {{ submitted ? 'Answers checked' : 'Ready to check your answers?' }}
        </p>
        <p class="text-xs text-nordic-500 mt-0.5">
          {{ answeredCount }} of {{ exercise.gaps.length }} gaps answered · 1 mark per gap
        </p>
      </div>

      <div class="flex items-center gap-3 w-full sm:w-auto">
        <button
          v-if="submitted"
          class="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-nordic-200 text-nordic-700 font-semibold text-xs hover:border-nordic-400 hover:bg-nordic-50 transition"
          @click="retryExercise"
        >
          <RotateCcw class="w-4 h-4" />
          Try again
        </button>
        <button
          v-else
          class="flex-1 sm:flex-none px-6 py-2.5 rounded-xl bg-nordic-900 hover:bg-cobalt text-white font-semibold text-sm transition shadow-xs"
          @click="submit"
        >
          Check answers
        </button>
      </div>
    </div>

    <!-- Results -->
    <div v-if="submitted && result" ref="resultEl" class="space-y-4">
      <div class="bg-white rounded-2xl border border-nordic-200 p-6 sm:p-8 text-center space-y-2">
        <span class="text-xs font-semibold tracking-wider uppercase text-nordic-400">
          Result
        </span>
        <h2 class="font-heading font-extrabold text-3xl sm:text-4xl text-nordic-900">
          {{ result.score }} / {{ result.total }}
          <span class="text-lg font-normal text-nordic-400">({{ result.percentage }}%)</span>
        </h2>
        <p class="text-xs text-nordic-500">
          {{
            result.score === result.total
              ? 'Perfect score. Every answer matches the key.'
              : 'Only the gaps you missed are shown below.'
          }}
        </p>
      </div>

      <div v-if="incorrectResults.length" class="space-y-3">
        <div class="flex items-end justify-between gap-3">
          <h3 class="font-heading font-bold text-sm text-nordic-900">
            Review missed gaps
          </h3>
          <span class="text-[11px] font-semibold text-nordic-400">
            {{ incorrectResults.length }} to review
          </span>
        </div>

        <div
          v-for="entry in incorrectResults"
          :key="entry.number"
          class="bg-white rounded-xl border border-nordic-200 p-4 sm:p-5 space-y-2"
        >
          <div class="flex items-center justify-between gap-3">
            <span class="font-mono text-xs font-bold text-nordic-500">
              ({{ entry.number }})
            </span>

            <span class="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200">
              <X class="w-3.5 h-3.5" />
              Incorrect
            </span>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            <div class="p-2.5 rounded-lg bg-nordic-50 border border-nordic-200/80">
              <span class="text-nordic-400 block text-[10px] uppercase font-semibold">
                Your answer
              </span>
              <span class="font-bold text-nordic-900">
                {{ entry.blank ? '(blank)' : entry.userAnswer + (entry.userWord ? ' · ' + entry.userWord : '') }}
              </span>
            </div>
            <div class="p-2.5 rounded-lg bg-nordic-50 border border-nordic-200/80">
              <span class="text-nordic-400 block text-[10px] uppercase font-semibold">
                Correct answer
              </span>
              <span class="font-bold text-emerald-600">
                {{ entry.correctAnswer }} · {{ entry.correctWord }}
              </span>
            </div>
          </div>

          <p class="text-xs text-nordic-500 leading-relaxed">
            {{ entry.explanation }}
          </p>
        </div>
      </div>
    </div>
  </div>
</template>
