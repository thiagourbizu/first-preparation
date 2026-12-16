<script setup>
import { computed, nextTick, reactive, ref } from 'vue';
import { BookOpen, RotateCcw, X } from 'lucide-vue-next';
import {
  getOpenClozeExercise,
  getOpenClozeExercises,
  scoreOpenClozeExercise,
} from '../services/openCloze.js';

const exercises = getOpenClozeExercises();
const selectedId = ref(exercises[0]?.id || '');
const exercise = computed(
  () => getOpenClozeExercise(selectedId.value) || exercises[0],
);

const answers = reactive({});
const submitted = ref(false);
const result = ref(null);
const resultEl = ref(null);

const example = computed(() => exercise.value.example);
const exampleLetters = computed(() =>
  example.value.answer.padEnd(12, ' ').slice(0, 12).split(''),
);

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
    exercise.value.gaps.filter((gap) => (answers[gap.number] || '').trim().length > 0)
      .length,
);

function resultFor(number) {
  return result.value?.results.find((entry) => entry.number === number) || null;
}

function gapInputClass(number) {
  const entry = resultFor(number);
  if (!submitted.value || !entry) {
    return 'border-nordic-300 bg-white text-nordic-900';
  }
  return entry.correct
    ? 'border-emerald-400 bg-emerald-50 text-emerald-800'
    : 'border-rose-400 bg-rose-50 text-rose-800';
}

function submit() {
  result.value = scoreOpenClozeExercise(exercise.value, answers);
  submitted.value = true;
  nextTick(() => {
    resultEl.value?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}

function reset() {
  for (const key of Object.keys(answers)) delete answers[key];
  submitted.value = false;
  result.value = null;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
</script>

<template>
  <div class="max-w-4xl mx-auto px-4 py-8 sm:py-12 space-y-6">
    <!-- Header -->
    <div class="bg-white rounded-2xl border border-nordic-200 p-6 sm:p-8 space-y-3">
      <div class="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span class="text-xs font-semibold tracking-wider uppercase text-nordic-400">
            Cambridge B2 First · Part {{ exercise.part }}
          </span>
          <h1 class="font-heading font-bold text-2xl sm:text-3xl text-nordic-900">
            Open Cloze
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
          @change="reset"
        >
          <option v-for="item in exercises" :key="item.id" :value="item.id">
            {{ item.title }}
          </option>
        </select>
      </label>

      <p class="text-sm text-nordic-500 leading-relaxed">
        Type one word that best fits each gap. One mark per correct answer.
      </p>
    </div>

    <!-- Book-style exam page -->
    <div class="bg-white rounded-2xl border border-nordic-200 p-5 sm:p-8 shadow-xs">
      <div class="max-w-3xl mx-auto space-y-5">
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
        <div class="space-y-2">
          <p class="font-heading font-bold text-sm text-nordic-900">
            Example:
          </p>

          <div
            class="inline-flex border border-nordic-900/70 text-center font-mono text-xs font-bold"
            role="group"
            :aria-label="`Example answer row. Answer ${example.answer}.`"
          >
            <div class="w-7 border-r border-nordic-900/70 py-1.5">
              {{ example.number }}
            </div>
            <div
              v-for="(letter, index) in exampleLetters"
              :key="index"
              :class="[
                'w-6 border-r border-nordic-900/70 py-1.5 last:border-r-0',
                letter.trim() ? 'bg-cobalt-subtle text-cobalt-dark' : 'text-transparent',
              ]"
            >
              {{ letter }}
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

              <!-- Example gap 0 -->
              <span
                v-else-if="segment.number === example.number"
                class="inline-flex items-baseline gap-1 mx-1 align-baseline"
              >
                <span class="font-mono text-[10px] font-bold text-nordic-400">
                  ({{ example.number }})
                </span>
                <span
                  class="px-1.5 py-0.5 rounded bg-cobalt-subtle border border-cobalt/30 font-bold text-cobalt-dark"
                >
                  {{ example.answer }}
                </span>
              </span>

              <!-- Open Cloze gaps -->
              <span
                v-else
                class="inline-flex items-baseline gap-1 mx-1 align-baseline"
              >
                <span class="font-mono text-[10px] font-bold text-nordic-400">
                  ({{ segment.number }})
                </span>
                <input
                  v-model="answers[segment.number]"
                  type="text"
                  :disabled="submitted"
                  :aria-label="`Gap ${segment.number}`"
                  :class="[
                    'w-24 sm:w-28 px-2 py-1 rounded-lg border font-mono text-sm font-bold uppercase text-center placeholder:font-normal placeholder:tracking-[0.12em] placeholder:text-nordic-300 focus:outline-none focus:ring-1 focus:ring-cobalt focus:border-cobalt transition disabled:opacity-90',
                    gapInputClass(segment.number),
                  ]"
                  autocapitalize="characters"
                  autocomplete="off"
                  spellcheck="false"
                  placeholder="......."
                />
              </span>
            </template>
          </p>
        </div>

        <p class="text-[11px] text-nordic-400 border-t border-nordic-100 pt-3">
          One word per gap. Case-insensitive in this trainer. The real exam requires CAPITAL LETTERS.
        </p>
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
          @click="reset"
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
              ? 'Perfect score. Every word fits the gap.'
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

            <span
              class="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200"
            >
              <X class="w-3.5 h-3.5" />
              Incorrect
            </span>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono">
            <div class="p-2.5 rounded-lg bg-nordic-50 border border-nordic-200/80">
              <span class="text-nordic-400 block text-[10px] uppercase font-semibold">
                Your answer
              </span>
              <span class="font-bold text-nordic-900">
                {{ entry.userAnswer || '(blank)' }}
              </span>
            </div>
            <div class="p-2.5 rounded-lg bg-nordic-50 border border-nordic-200/80">
              <span class="text-nordic-400 block text-[10px] uppercase font-semibold">
                Correct answer
              </span>
              <span class="font-bold text-emerald-600">{{ entry.correctAnswer }}</span>
            </div>
          </div>

          <p
            v-if="entry.tooManyWords"
            class="text-[11px] font-semibold text-rose-600"
          >
            Use one word only in each gap.
          </p>

          <p class="text-xs text-nordic-500 leading-relaxed">
            {{ entry.explanation }}
          </p>
        </div>
      </div>
    </div>
  </div>
</template>
