<script setup>
import { computed, nextTick, reactive, ref } from 'vue';
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Layers,
  Lightbulb,
  RotateCcw,
  X,
} from 'lucide-vue-next';
import {
  buildWordFamilyQuestion,
  checkWordFamilyAnswers,
  getWordFamilyPracticePool,
} from '../services/wordFamilyPractice.js';

const emit = defineEmits(['back']);

const pool = getWordFamilyPracticePool();
const question = ref(buildWordFamilyQuestion(pool));
const answers = reactive(createEmptyAnswers(question.value));
const submitted = ref(false);
const result = ref(null);
const resultEl = ref(null);

const answeredCount = computed(
  () => answers.filter((answer) => String(answer || '').trim().length > 0).length,
);

function createEmptyAnswers(current) {
  return Array.from({ length: current?.targets?.length || 0 }, () => '');
}

function replaceAnswers(current) {
  answers.splice(0, answers.length, ...createEmptyAnswers(current));
}

function resultFor(index) {
  return result.value?.results.find((entry) => entry.index === index) || null;
}

function inputClass(index) {
  const entry = resultFor(index);

  if (!submitted.value || !entry) {
    return 'border-nordic-300 bg-white text-nordic-900';
  }

  return entry.correct
    ? 'border-emerald-400 bg-emerald-50 text-emerald-800'
    : 'border-rose-400 bg-rose-50 text-rose-800';
}

function submit() {
  if (!question.value) return;

  result.value = checkWordFamilyAnswers(question.value, answers);
  submitted.value = true;
  nextTick(() => {
    resultEl.value?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}

function tryAgain() {
  replaceAnswers(question.value);
  submitted.value = false;
  result.value = null;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function nextFamily() {
  question.value = buildWordFamilyQuestion(
    pool,
    Math.random,
    question.value?.root,
  );
  replaceAnswers(question.value);
  submitted.value = false;
  result.value = null;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function back() {
  emit('back');
}
</script>

<template>
  <div class="space-y-6">
    <div
      v-if="!question"
      class="bg-white rounded-2xl border border-nordic-200 p-6 sm:p-8 text-center space-y-4"
    >
      <p class="text-sm text-nordic-500">
        No word families are available in the exercise data.
      </p>
      <button
        class="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-nordic-200 text-nordic-700 font-semibold text-xs hover:border-nordic-400 hover:bg-nordic-50 transition"
        @click="back"
      >
        <ArrowLeft class="w-4 h-4" />
        Back to exercises
      </button>
    </div>

    <template v-else>
      <div class="bg-white rounded-2xl border border-nordic-200 p-6 sm:p-8 space-y-3">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span class="text-xs font-semibold tracking-wider uppercase text-nordic-400">
              Word formation · Word families
            </span>
            <h2 class="font-heading font-bold text-2xl sm:text-3xl text-nordic-900">
              Build the family of
              <span class="text-cobalt">{{ question.root }}</span>
            </h2>
          </div>
          <span
            class="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-md bg-nordic-100 text-nordic-700 border border-nordic-200"
          >
            <Layers class="w-3.5 h-3.5 text-nordic-400" />
            {{ question.total }} forms
          </span>
        </div>

        <p class="text-sm text-nordic-500 leading-relaxed">
          Write one word for each blank. The words can go in any order, and
          British or American spellings both count.
        </p>

        <div
          class="flex items-start gap-2 p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs"
        >
          <Lightbulb class="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
          <span>
            Start from <strong class="font-semibold">{{ question.root }}</strong>
            and build nouns, adjectives, adverbs, opposites and related forms.
          </span>
        </div>
      </div>

      <div class="bg-white rounded-2xl border border-nordic-200 p-6 sm:p-8 shadow-xs space-y-5">
        <div class="flex items-end justify-between gap-3">
          <h3 class="font-heading font-bold text-sm text-nordic-900">
            Your word family
          </h3>
          <span class="text-[11px] font-semibold text-nordic-400">
            {{ answeredCount }} of {{ question.total }} filled
          </span>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label
            v-for="(answer, index) in answers"
            :key="index"
            class="block space-y-1"
          >
            <span
              class="text-[10px] font-semibold tracking-wider uppercase text-nordic-400"
            >
              Word {{ index + 1 }}
            </span>
            <input
              v-model="answers[index]"
              type="text"
              :disabled="submitted"
              :aria-label="`Word ${index + 1} from root ${question.root}`"
              :class="[
                'w-full px-3 py-2.5 rounded-xl border font-mono text-sm focus:outline-none focus:ring-1 focus:ring-cobalt focus:border-cobalt transition disabled:opacity-90',
                inputClass(index),
              ]"
              autocapitalize="off"
              autocomplete="off"
              spellcheck="false"
              placeholder="type a form"
            />
          </label>
        </div>

        <p class="text-[11px] text-nordic-400 border-t border-nordic-100 pt-3">
          Case-insensitive in this trainer. Each correct form earns one mark.
        </p>
      </div>

      <div
        class="bg-white rounded-2xl border border-nordic-200 p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xs"
      >
        <div>
          <p class="font-heading font-bold text-sm text-nordic-900">
            {{ submitted ? 'Answers checked' : 'Ready to check your family?' }}
          </p>
          <p class="text-xs text-nordic-500 mt-0.5">
            {{ answeredCount }} of {{ question.total }} forms filled · 1 mark per form
          </p>
        </div>

        <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
          <button
            class="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-nordic-200 text-nordic-700 font-semibold text-xs hover:border-nordic-400 hover:bg-nordic-50 transition"
            @click="back"
          >
            <ArrowLeft class="w-4 h-4" />
            Back to exercises
          </button>

          <template v-if="submitted">
            <button
              class="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-nordic-200 text-nordic-700 font-semibold text-xs hover:border-nordic-400 hover:bg-nordic-50 transition"
              @click="tryAgain"
            >
              <RotateCcw class="w-4 h-4" />
              Try again
            </button>
            <button
              class="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-nordic-900 hover:bg-cobalt text-white font-semibold text-xs transition shadow-xs"
              @click="nextFamily"
            >
              Next family
              <ChevronRight class="w-4 h-4" />
            </button>
          </template>
          <button
            v-else
            class="inline-flex items-center justify-center px-6 py-2.5 rounded-xl bg-nordic-900 hover:bg-cobalt text-white font-semibold text-sm transition shadow-xs"
            @click="submit"
          >
            Check answers
          </button>
        </div>
      </div>

      <div v-if="submitted && result" ref="resultEl" class="space-y-4">
        <div
          class="bg-white rounded-2xl border border-nordic-200 p-6 sm:p-8 text-center space-y-2"
        >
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
                ? 'Perfect score. You rebuilt the whole family.'
                : 'The forms you missed are highlighted below.'
            }}
          </p>
        </div>

        <div class="bg-white rounded-2xl border border-nordic-200 p-6 sm:p-8 space-y-4">
          <div class="flex items-end justify-between gap-3">
            <h3 class="font-heading font-bold text-sm text-nordic-900">
              Full word family · {{ question.root }}
            </h3>
            <span class="text-[11px] font-semibold text-nordic-400">
              {{ result.score }} / {{ result.total }} found
            </span>
          </div>

          <div class="flex flex-wrap gap-2">
            <span
              v-for="entry in result.entries"
              :key="entry.key"
              :class="[
                'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-semibold',
                entry.correct
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-rose-50 border-rose-200 text-rose-800',
              ]"
            >
              <Check v-if="entry.correct" class="w-3.5 h-3.5" />
              <X v-else class="w-3.5 h-3.5" />
              {{ entry.answer }}
              <span
                v-if="entry.accepted.length > 1"
                class="font-normal opacity-70"
              >
                / {{ entry.accepted.filter((form) => form !== entry.answer).join(' / ') }}
              </span>
            </span>
          </div>

          <p
            v-if="result.unmatched.length"
            class="text-[11px] text-rose-600 leading-relaxed"
          >
            Not matched to a remaining form:
            {{ result.unmatched.map((item) => item.userAnswer).join(' · ') }}
          </p>

          <p class="text-[11px] text-nordic-400 border-t border-nordic-100 pt-3">
            British and American spellings are shown together on the same form.
          </p>
        </div>
      </div>
    </template>
  </div>
</template>
