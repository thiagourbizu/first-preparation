<script setup>
import { computed, nextTick, reactive, ref } from 'vue';
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Layers,
  Lightbulb,
  RotateCcw,
  Search,
  Shuffle,
  X,
} from 'lucide-vue-next';
import {
  buildRandomWordFamilyQuestions,
  checkWordFamilyAnswers,
  getWordFamilyPracticePool,
  getWordFamilyQuestion,
  loadWordFamilyProgress,
  recordWordFamilyResult,
  saveWordFamilyProgress,
} from '../services/wordFamilyPractice.js';

const emit = defineEmits(['back']);

const STATUS_META = {
  new: {
    label: 'Not tried',
    badgeClass: 'border-nordic-200 bg-nordic-100 text-nordic-500',
  },
  review: {
    label: 'Needs review',
    badgeClass: 'border-rose-200 bg-rose-50 text-rose-700',
  },
  mastered: {
    label: 'Full marks',
    badgeClass: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  },
};

const pool = getWordFamilyPracticePool();
const progress = ref(loadWordFamilyProgress());
const view = ref('list');
const query = ref('');
const filter = ref('all');
const question = ref(null);
const randomSession = ref([]);
const randomIndex = ref(0);
const answers = reactive([]);
const submitted = ref(false);
const result = ref(null);
const resultEl = ref(null);

const isRandomMode = computed(() => randomSession.value.length > 0);
const isLastRandomQuestion = computed(
  () =>
    isRandomMode.value &&
    randomIndex.value >= randomSession.value.length - 1,
);

function statusFor(stats) {
  if (!stats?.attempts) return 'new';
  return stats.lastScore < stats.lastTotal ? 'review' : 'mastered';
}

function statusMeta(status) {
  return STATUS_META[status] || STATUS_META.new;
}

const familyItems = computed(() =>
  pool.map((entry) => {
    const stats = progress.value?.families?.[entry.root] || null;

    return {
      root: entry.root,
      total: entry.targets.length,
      stats,
      status: statusFor(stats),
      searchText: [
        entry.root,
        ...entry.targets.flatMap((target) => [
          target.answer,
          ...(target.accepted || []),
        ]),
      ]
        .join(' ')
        .toLowerCase(),
    };
  }),
);

const filterOptions = computed(() => {
  const counts = { all: familyItems.value.length, review: 0, new: 0, mastered: 0 };
  for (const item of familyItems.value) counts[item.status] += 1;

  return [
    { key: 'all', label: 'All' },
    { key: 'review', label: 'Needs review' },
    { key: 'new', label: 'Not tried' },
    { key: 'mastered', label: 'Full marks' },
  ].map((option) => ({ ...option, count: counts[option.key] }));
});

const filteredFamilies = computed(() => {
  const search = query.value.trim().toLowerCase();

  return familyItems.value.filter((item) => {
    if (filter.value !== 'all' && item.status !== filter.value) return false;
    return !search || item.searchText.includes(search);
  });
});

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

function showQuestion(next) {
  if (!next) return;

  question.value = next;
  replaceAnswers(next);
  submitted.value = false;
  result.value = null;
  view.value = 'practice';
  nextTick(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

function selectFamily(root) {
  randomSession.value = [];
  randomIndex.value = 0;
  showQuestion(getWordFamilyQuestion(pool, root));
}

function startRandomPractice() {
  const questions = buildRandomWordFamilyQuestions(pool, 10);
  if (!questions.length) return;

  randomSession.value = questions;
  randomIndex.value = 0;
  showQuestion(questions[0]);
}

function nextRandomFamily() {
  if (!isRandomMode.value) return;

  const nextIndex = randomIndex.value + 1;
  if (nextIndex >= randomSession.value.length) {
    backToFamilies();
    return;
  }

  randomIndex.value = nextIndex;
  showQuestion(randomSession.value[nextIndex]);
}

function backToFamilies() {
  randomSession.value = [];
  randomIndex.value = 0;
  view.value = 'list';
  question.value = null;
  answers.splice(0, answers.length);
  submitted.value = false;
  result.value = null;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function clearFilters() {
  query.value = '';
  filter.value = 'all';
}

function submit() {
  if (!question.value || submitted.value) return;

  const checked = checkWordFamilyAnswers(question.value, answers);
  result.value = checked;
  submitted.value = true;
  if (!isRandomMode.value) {
    progress.value = saveWordFamilyProgress(
      recordWordFamilyResult(progress.value, question.value, checked),
    );
  }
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

function back() {
  emit('back');
}
</script>

<template>
  <div class="space-y-6">
    <template v-if="!pool.length">
      <div
        class="bg-white rounded-2xl border border-nordic-200 p-6 sm:p-8 text-center space-y-4"
      >
        <p class="text-sm text-nordic-500">
          No word families are available in the exercise data.
        </p>
        <button
          type="button"
          class="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-nordic-200 text-nordic-700 font-semibold text-xs hover:border-nordic-400 hover:bg-nordic-50 transition"
          @click="back"
        >
          <ArrowLeft class="w-4 h-4" />
          Back to exercises
        </button>
      </div>
    </template>

    <template v-else-if="view === 'list'">
      <div class="bg-white rounded-2xl border border-nordic-200 p-6 sm:p-8 space-y-3">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span class="text-xs font-semibold tracking-wider uppercase text-nordic-400">
              Word formation · Word families
            </span>
            <h2 class="font-heading font-bold text-2xl sm:text-3xl text-nordic-900">
              Choose a family to practise
            </h2>
          </div>
          <span
            class="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-md bg-nordic-100 text-nordic-700 border border-nordic-200"
          >
            <Layers class="w-3.5 h-3.5 text-nordic-400" />
            {{ pool.length }} families
          </span>
        </div>

        <p class="text-sm text-nordic-500 leading-relaxed">
          Pick a root and rebuild its family. Every word used in the Word
          Formation exercises is included, and your latest score is saved on
          this device.
        </p>

        <div class="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            class="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-nordic-900 hover:bg-cobalt text-white font-semibold text-xs transition shadow-xs"
            @click="startRandomPractice"
          >
            <Shuffle class="w-4 h-4" />
            Practice 10 random families
          </button>
          <span class="text-[11px] text-nordic-400">
            Results from random practice are not saved to family status.
          </span>
        </div>
      </div>

      <div class="bg-white rounded-2xl border border-nordic-200 p-6 sm:p-8 space-y-5">
        <div class="flex flex-col lg:flex-row gap-3 lg:items-center">
          <label class="relative block flex-1">
            <span class="sr-only">Search word families</span>
            <Search
              class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-nordic-400"
            />
            <input
              v-model="query"
              type="search"
              placeholder="Search a root or word (e.g. AGREE, agreement)"
              autocomplete="off"
              class="w-full pl-9 pr-3 py-2.5 rounded-xl border border-nordic-200 bg-white text-sm text-nordic-900 placeholder:text-nordic-400 focus:outline-none focus:ring-1 focus:ring-cobalt focus:border-cobalt transition"
            />
          </label>

          <div class="flex flex-wrap gap-2">
            <button
              v-for="option in filterOptions"
              :key="option.key"
              type="button"
              :aria-pressed="filter === option.key"
              :class="[
                'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition',
                filter === option.key
                  ? 'border-nordic-900 bg-nordic-900 text-white'
                  : 'border-nordic-200 bg-white text-nordic-600 hover:border-nordic-400 hover:bg-nordic-50',
              ]"
              @click="filter = option.key"
            >
              {{ option.label }}
              <span
                :class="[
                  'text-[10px] font-bold',
                  filter === option.key ? 'text-white/70' : 'text-nordic-400',
                ]"
              >
                {{ option.count }}
              </span>
            </button>
          </div>
        </div>

        <div
          v-if="filteredFamilies.length"
          class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3"
        >
          <button
            v-for="item in filteredFamilies"
            :key="item.root"
            type="button"
            class="group text-left rounded-xl border border-nordic-200 bg-white p-4 hover:border-cobalt hover:shadow-xs transition"
            @click="selectFamily(item.root)"
          >
            <div class="flex items-start justify-between gap-3">
              <div class="min-w-0">
                <span
                  class="block font-heading font-bold text-base text-nordic-900 group-hover:text-cobalt transition"
                >
                  {{ item.root }}
                </span>
                <span class="text-[11px] text-nordic-400">
                  {{ item.total }} forms
                </span>
              </div>
              <span
                :class="[
                  'inline-flex shrink-0 items-center rounded-md border px-2 py-0.5 text-[10px] font-semibold',
                  statusMeta(item.status).badgeClass,
                ]"
              >
                {{ statusMeta(item.status).label }}
              </span>
            </div>

            <p
              v-if="item.status === 'review' && item.stats?.lastMissed?.length"
              class="mt-3 text-[11px] leading-relaxed text-rose-700"
            >
              Last score {{ item.stats.lastScore }}/{{ item.stats.lastTotal }} ·
              Missed: {{ item.stats.lastMissed.join(', ') }}
            </p>
            <p
              v-else-if="item.stats?.attempts"
              class="mt-3 text-[11px] text-nordic-500"
            >
              Last score {{ item.stats.lastScore }}/{{ item.stats.lastTotal }} ·
              Tried {{ item.stats.attempts }}
              {{ item.stats.attempts === 1 ? 'time' : 'times' }}
            </p>
            <p v-else class="mt-3 text-[11px] text-nordic-400">
              Not tried yet
            </p>
          </button>
        </div>

        <div
          v-else
          class="rounded-xl border border-dashed border-nordic-200 p-8 text-center space-y-3"
        >
          <p class="text-sm text-nordic-500">
            No families match your search or filter.
          </p>
          <button
            type="button"
            class="inline-flex items-center justify-center px-4 py-2 rounded-xl border border-nordic-200 text-nordic-700 font-semibold text-xs hover:border-nordic-400 hover:bg-nordic-50 transition"
            @click="clearFilters"
          >
            Clear filters
          </button>
        </div>
      </div>
    </template>

    <template v-else-if="question">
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
          <div class="flex flex-wrap items-center gap-2">
            <span
              v-if="isRandomMode"
              class="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-md bg-cobalt/10 text-cobalt border border-cobalt/20"
            >
              <Shuffle class="w-3.5 h-3.5" />
              Random {{ randomIndex + 1 }} / {{ randomSession.length }}
            </span>
            <span
              class="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-md bg-nordic-100 text-nordic-700 border border-nordic-200"
            >
              <Layers class="w-3.5 h-3.5 text-nordic-400" />
              {{ question.total }} forms
            </span>
          </div>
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
            type="button"
            class="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-nordic-200 text-nordic-700 font-semibold text-xs hover:border-nordic-400 hover:bg-nordic-50 transition"
            @click="back"
          >
            <ArrowLeft class="w-4 h-4" />
            Back to exercises
          </button>

          <template v-if="submitted">
            <button
              type="button"
              class="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-nordic-200 text-nordic-700 font-semibold text-xs hover:border-nordic-400 hover:bg-nordic-50 transition"
              @click="backToFamilies"
            >
              {{ isRandomMode ? 'Exit random' : 'All families' }}
            </button>
            <button
              type="button"
              class="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-nordic-200 text-nordic-700 font-semibold text-xs hover:border-nordic-400 hover:bg-nordic-50 transition"
              @click="tryAgain"
            >
              <RotateCcw class="w-4 h-4" />
              Try again
            </button>
            <button
              v-if="isRandomMode"
              type="button"
              class="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-nordic-900 hover:bg-cobalt text-white font-semibold text-xs transition shadow-xs"
              @click="nextRandomFamily"
            >
              {{ isLastRandomQuestion ? 'Finish random' : 'Next family' }}
              <ChevronRight class="w-4 h-4" />
            </button>
          </template>

          <template v-else>
            <button
              type="button"
              class="inline-flex items-center justify-center px-5 py-2.5 rounded-xl border border-nordic-200 text-nordic-700 font-semibold text-xs hover:border-nordic-400 hover:bg-nordic-50 transition"
              @click="backToFamilies"
            >
              {{ isRandomMode ? 'Exit random' : 'Change family' }}
            </button>
            <button
              type="button"
              class="inline-flex items-center justify-center px-6 py-2.5 rounded-xl bg-nordic-900 hover:bg-cobalt text-white font-semibold text-sm transition shadow-xs"
              @click="submit"
            >
              Check answers
            </button>
          </template>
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
          <p class="text-[11px] text-nordic-400">
            {{
              isRandomMode
                ? 'Random practice result was not saved to family status.'
                : 'Latest result saved on this device.'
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
