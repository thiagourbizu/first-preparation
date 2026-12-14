<script setup>
import { computed, nextTick, reactive, ref } from 'vue';
import { BookOpen, Lightbulb, RotateCcw, Sparkles, X } from 'lucide-vue-next';
import WordFamilyPractice from '../components/WordFamilyPractice.vue';
import {
  getWordFormationPassage,
  getWordFormationPassages,
  scoreWordFormationPassage,
} from '../services/wordFormation.js';

const passages = getWordFormationPassages();
const selectedId = ref(passages[0]?.id || '');
const passage = computed(
  () => getWordFormationPassage(selectedId.value) || passages[0],
);

const answers = reactive({});
const submitted = ref(false);
const result = ref(null);
const resultEl = ref(null);
const practiceMode = ref(false);

const example = computed(() => passage.value.example);
const gapMap = computed(
  () => new Map(passage.value.gaps.map((gap) => [gap.number, gap])),
);

const paragraphs = computed(() =>
  passage.value.paragraphs.map((paragraph) =>
    paragraph.split('\n').map((line) => {
      const segments = line
        .split(/(\[\[\d+\]\])/g)
        .filter(Boolean)
        .map((part) => {
          const match = part.match(/^\[\[(\d+)\]\]$/);
          if (!match) return { type: 'text', value: part };

          const number = Number(match[1]);
          return {
            type: 'gap',
            number,
            gap: number === example.value.number ? example.value : gapMap.value.get(number),
          };
        });

      const roots = [...line.matchAll(/\[\[(\d+)\]\]/g)]
        .map((match) => {
          const number = Number(match[1]);
          return number === example.value.number
            ? example.value.root
            : gapMap.value.get(number)?.root;
        })
        .filter(Boolean);

      return { segments, roots };
    }),
  ),
);

const incorrectResults = computed(
  () => result.value?.results.filter((entry) => !entry.correct) || [],
);

const answeredCount = computed(
  () =>
    passage.value.gaps.filter((gap) => (answers[gap.number] || '').trim().length > 0)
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
  result.value = scoreWordFormationPassage(passage.value, answers);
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

function startPractice() {
  practiceMode.value = true;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function leavePractice() {
  practiceMode.value = false;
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
            {{ practiceMode ? 'Cambridge B2 First · Word families' : 'Cambridge B2 First · Part 3' }}
          </span>
          <h1 class="font-heading font-bold text-2xl sm:text-3xl text-nordic-900">
            {{ practiceMode ? 'Word Family Practice' : 'Word Formation' }}
          </h1>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <span
            v-if="!practiceMode"
            class="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-md bg-nordic-100 text-nordic-700 border border-nordic-200"
          >
            <BookOpen class="w-3.5 h-3.5 text-nordic-400" />
            {{ passage.source }}
          </span>
          <button
            v-if="!practiceMode"
            class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-nordic-900 hover:bg-cobalt text-white font-semibold text-xs transition shadow-xs"
            @click="startPractice"
          >
            <Sparkles class="w-4 h-4" />
            Practice word families
          </button>
          <span
            v-else
            class="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-md bg-cobalt-subtle text-cobalt-dark border border-cobalt/20"
          >
            <Sparkles class="w-3.5 h-3.5" />
            Word family drill
          </span>
        </div>
      </div>

      <template v-if="!practiceMode">
        <label class="flex flex-col sm:flex-row sm:items-center gap-2">
          <span class="text-[11px] font-semibold tracking-wider uppercase text-nordic-400">
            Choose exercise
          </span>
          <select
            v-model="selectedId"
            class="w-full sm:w-auto sm:min-w-[22rem] rounded-xl border border-nordic-200 bg-white px-3 py-2 text-sm font-semibold text-nordic-800 focus:outline-none focus:ring-1 focus:ring-cobalt focus:border-cobalt"
            @change="reset"
          >
            <option v-for="item in passages" :key="item.id" :value="item.id">
              {{ item.title }}
            </option>
          </select>
        </label>

        <p class="text-sm text-nordic-500 leading-relaxed">
          {{ passage.instructions }}
        </p>

        <div
          class="flex items-start gap-2 p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs"
        >
          <Lightbulb class="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
          <span>{{ passage.tip }}</span>
        </div>
      </template>
    </div>

    <!-- Passage -->
    <div
      v-if="!practiceMode"
      class="bg-white rounded-2xl border border-nordic-200 p-6 sm:p-8 shadow-xs space-y-5"
    >
      <h2 class="font-heading font-bold text-2xl sm:text-3xl text-nordic-900 text-center">
        {{ passage.title }}
      </h2>

      <div class="space-y-5">
        <div
          v-for="(paragraph, paragraphIndex) in paragraphs"
          :key="paragraphIndex"
          class="space-y-1.5"
        >
          <div
            v-for="(line, lineIndex) in paragraph"
            :key="lineIndex"
            class="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_6.5rem] gap-x-4 gap-y-1 items-start"
          >
            <p class="text-[15px] sm:text-base leading-8 text-nordic-900">
              <template v-for="(segment, segmentIndex) in line.segments" :key="segmentIndex">
                <span v-if="segment.type === 'text'">{{ segment.value }}</span>

                <!-- Example gap 0 -->
                <span
                  v-else-if="segment.number === example.number"
                  class="inline-flex items-center gap-1 mx-1 align-middle"
                >
                  <span class="font-mono text-[10px] font-bold text-nordic-400">
                    ({{ example.number }})
                  </span>
                  <span
                    class="px-1.5 py-0.5 rounded bg-nordic-100 border border-nordic-200 font-semibold text-nordic-900"
                  >
                    {{ example.answer }}
                  </span>
                </span>

                <!-- Scored gaps -->
                <span
                  v-else-if="segment.gap"
                  class="inline-flex flex-wrap items-center gap-1 mx-1 align-middle"
                >
                  <span class="font-mono text-[10px] font-bold text-nordic-400">
                    ({{ segment.gap.number }})
                  </span>
                  <input
                    v-model="answers[segment.gap.number]"
                    type="text"
                    :disabled="submitted"
                    :aria-label="`Gap ${segment.gap.number}, root ${segment.gap.root}`"
                    :class="[
                      'w-32 sm:w-36 px-2 py-1 rounded-lg border font-mono text-sm focus:outline-none focus:ring-1 focus:ring-cobalt focus:border-cobalt transition disabled:opacity-90',
                      gapInputClass(segment.gap.number),
                    ]"
                    autocapitalize="off"
                    autocomplete="off"
                    spellcheck="false"
                    placeholder="answer"
                  />
                </span>
              </template>
            </p>

            <div
              v-if="line.roots.length"
              class="flex flex-wrap gap-2 sm:flex-col sm:items-start sm:gap-0.5 sm:pt-0.5"
            >
              <span
                v-for="(root, rootIndex) in line.roots"
                :key="rootIndex"
                class="text-sm font-semibold tracking-wide text-nordic-900 uppercase"
              >
                {{ root }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <p class="text-[11px] text-nordic-400 border-t border-nordic-100 pt-3">
        Case-insensitive in this trainer. The real exam requires CAPITAL LETTERS.
      </p>
    </div>

    <!-- Submit bar -->
    <div
      v-if="!practiceMode"
      class="bg-white rounded-2xl border border-nordic-200 p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xs"
    >
      <div>
        <p class="font-heading font-bold text-sm text-nordic-900">
          {{ submitted ? 'Answers checked' : 'Ready to check your answers?' }}
        </p>
        <p class="text-xs text-nordic-500 mt-0.5">
          {{ answeredCount }} of {{ passage.gaps.length }} gaps answered · 1 mark per gap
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
    <div
      v-if="!practiceMode && submitted && result"
      ref="resultEl"
      class="space-y-4"
    >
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
              ? 'Perfect score. Every form fits the context.'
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
            <div class="flex items-center gap-2">
              <span class="font-mono text-xs font-bold text-nordic-500">
                ({{ entry.number }})
              </span>
              <span class="font-mono text-[10px] font-bold tracking-wider text-nordic-500">
                ({{ entry.root }})
              </span>
            </div>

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

          <p class="text-xs text-nordic-500 leading-relaxed">{{ entry.explanation }}</p>
          <p
            v-if="entry.family && entry.family.length"
            class="text-[11px] text-nordic-400 leading-relaxed"
          >
            Word family: {{ entry.family.join(' · ') }}
          </p>
        </div>
      </div>
    </div>

    <WordFamilyPractice v-if="practiceMode" @back="leavePractice" />
  </div>
</template>
