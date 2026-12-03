<script setup>
import { ref, computed } from 'vue'
import {
  Search,
  Check,
  X,
  RotateCcw,
  ArrowRight,
  Trophy,
  Target,
  Sparkles
} from 'lucide-vue-next'
import {
  getAllPhrasalVerbs,
  getTopics,
  searchPhrasalVerbs,
  buildQuiz,
  isCorrect,
  loadProgress,
  saveAnswer,
  getWrongIds,
  resetProgress
} from '../services/phrasalVerbs.js'

const allEntries = getAllPhrasalVerbs()
const topics = getTopics()
const quizSize = 10

const activeTab = ref('study')

// Study
const query = ref('')
const selectedTopic = ref('all')
const filtered = computed(() => searchPhrasalVerbs(query.value, selectedTopic.value))

// Progress
const progress = ref(loadProgress())
const progressStats = computed(() => {
  const values = Object.values(progress.value || {})
  return {
    studied: values.filter((stats) => stats.seen > 0).length,
    toReview: values.filter((stats) => stats.wrong > 0).length
  }
})
const total = allEntries.length
const wrongCount = computed(() => getWrongIds(progress.value).length)

// Practice
const quiz = ref([])
const quizIndex = ref(0)
const selectedOption = ref(null)
const answered = ref(false)
const score = ref(0)
const finished = ref(false)

const currentQuestion = computed(() => quiz.value[quizIndex.value] || null)
const currentEntry = computed(() => currentQuestion.value?.entry || null)
const isLastQuestion = computed(() => quizIndex.value >= quiz.value.length - 1)
const progressPercent = computed(() => {
  if (!quiz.value.length) return 0
  const done = quizIndex.value + (answered.value ? 1 : 0)
  return Math.round((done / quiz.value.length) * 100)
})

function startQuiz(entries = allEntries, size = quizSize) {
  quiz.value = buildQuiz(entries, size, Math.random, allEntries)
  quizIndex.value = 0
  selectedOption.value = null
  answered.value = false
  score.value = 0
  finished.value = false
  activeTab.value = 'practice'
}

function startReview() {
  const wrongIds = new Set(getWrongIds(progress.value))
  const entries = allEntries.filter((entry) => wrongIds.has(entry.id))
  if (!entries.length) return
  startQuiz(entries, entries.length)
}

function choose(index) {
  if (answered.value || !currentQuestion.value) return
  selectedOption.value = index
  answered.value = true
  const correct = isCorrect(currentQuestion.value, index)
  if (correct) score.value += 1
  progress.value = saveAnswer(currentQuestion.value.entry.id, correct)
}

function nextQuestion() {
  if (isLastQuestion.value) {
    finished.value = true
    return
  }
  quizIndex.value += 1
  selectedOption.value = null
  answered.value = false
}

function restartQuiz() {
  startQuiz()
}

function resetAllProgress() {
  resetProgress()
  progress.value = loadProgress()
}

function optionClass(index) {
  if (!answered.value) {
    return 'border-nordic-200 bg-white hover:border-cobalt hover:bg-nordic-50'
  }
  if (index === currentQuestion.value.answerIndex) {
    return 'border-emerald-300 bg-emerald-50 text-emerald-900'
  }
  if (index === selectedOption.value) {
    return 'border-rose-300 bg-rose-50 text-rose-900'
  }
  return 'border-nordic-200 bg-white opacity-60'
}

function optionBadge(index) {
  if (!answered.value) return null
  if (index === currentQuestion.value.answerIndex) return 'correct'
  if (index === selectedOption.value) return 'wrong'
  return null
}
</script>

<template>
  <div class="max-w-4xl mx-auto px-4 py-8 sm:py-12">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6">
      <div>
        <span class="text-[11px] font-semibold tracking-wider uppercase text-nordic-400">B2 First · Vocabulary</span>
        <h1 class="font-heading font-bold text-2xl sm:text-3xl text-nordic-900 mt-1">Phrasal Verbs</h1>
        <p class="text-sm text-nordic-500 mt-1">Study the list, then test yourself with quick multiple-choice rounds.</p>
      </div>
      <div class="flex flex-wrap items-center gap-2 text-xs text-nordic-500">
        <span class="px-2.5 py-1 rounded-lg bg-white border border-nordic-200">
          <strong class="text-nordic-900">{{ total }}</strong> verbs
        </span>
        <span class="px-2.5 py-1 rounded-lg bg-white border border-nordic-200">
          <strong class="text-emerald-600">{{ progressStats.studied }}</strong> studied
        </span>
        <span class="px-2.5 py-1 rounded-lg bg-white border border-nordic-200">
          <strong class="text-rose-600">{{ progressStats.toReview }}</strong> to review
        </span>
      </div>
    </div>

    <!-- Tabs -->
    <div class="inline-flex p-1 rounded-xl bg-nordic-100 border border-nordic-200 text-xs font-semibold mb-6">
      <button
        @click="activeTab = 'study'"
        :class="[
          'px-4 py-1.5 rounded-lg transition-all',
          activeTab === 'study' ? 'bg-white text-nordic-900 shadow-sm font-bold' : 'text-nordic-500 hover:text-nordic-900'
        ]"
      >
        Study
      </button>
      <button
        @click="activeTab = 'practice'"
        :class="[
          'px-4 py-1.5 rounded-lg transition-all',
          activeTab === 'practice' ? 'bg-white text-nordic-900 shadow-sm font-bold' : 'text-nordic-500 hover:text-nordic-900'
        ]"
      >
        Practice
      </button>
    </div>

    <!-- Study -->
    <div v-if="activeTab === 'study'" class="space-y-4">
      <div class="flex flex-col sm:flex-row gap-3">
        <div class="relative flex-1">
          <Search class="w-4 h-4 text-nordic-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            v-model="query"
            type="text"
            placeholder="Search a verb, meaning or Spanish translation..."
            class="w-full pl-9 pr-3 py-2.5 text-sm rounded-xl border border-nordic-200 bg-white text-nordic-900 focus:outline-none focus:border-cobalt focus:ring-1 focus:ring-cobalt"
          />
        </div>
        <select
          v-model="selectedTopic"
          class="appearance-none rounded-xl bg-white border border-nordic-200 px-3.5 py-2.5 text-xs font-semibold text-nordic-800 focus:outline-none focus:border-cobalt cursor-pointer"
        >
          <option value="all">All topics ({{ total }})</option>
          <option v-for="topic in topics" :key="topic" :value="topic">{{ topic }}</option>
        </select>
      </div>

      <p class="text-xs text-nordic-500 px-1">
        {{ filtered.length }} {{ filtered.length === 1 ? 'result' : 'results' }}
      </p>

      <div v-if="filtered.length" class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <article
          v-for="entry in filtered"
          :key="entry.id"
          class="bg-white rounded-2xl border border-nordic-200 p-4 sm:p-5 shadow-sm flex flex-col gap-2"
        >
          <div class="flex items-start justify-between gap-2">
            <h2 class="font-heading font-bold text-lg text-nordic-900">{{ entry.phrasal_verb }}</h2>
            <span class="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-nordic-100 text-nordic-500 border border-nordic-200 shrink-0">
              {{ entry.topic }}
            </span>
          </div>
          <p class="text-sm font-medium text-nordic-800 leading-snug">{{ entry.meaning_en }}</p>
          <p class="text-xs text-nordic-500 italic">{{ entry.meaning_es }}</p>
          <p class="text-xs text-nordic-600 bg-nordic-50 border border-nordic-200/70 rounded-lg px-3 py-2 leading-relaxed">
            "{{ entry.example }}"
          </p>
          <div class="flex items-center gap-1.5 pt-0.5">
            <span
              class="text-[10px] px-1.5 py-0.5 rounded font-semibold border"
              :class="entry.separable
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-nordic-100 text-nordic-500 border-nordic-200'"
            >
              {{ entry.separable ? 'separable' : 'inseparable' }}
            </span>
            <span
              class="text-[10px] px-1.5 py-0.5 rounded font-semibold border"
              :class="entry.transitive
                ? 'bg-cobalt/10 text-cobalt border-cobalt/20'
                : 'bg-nordic-100 text-nordic-500 border-nordic-200'"
            >
              {{ entry.transitive ? 'transitive' : 'intransitive' }}
            </span>
          </div>
        </article>
      </div>
      <div v-else class="text-center py-16 text-sm text-nordic-500">
        No phrasal verbs match your search.
      </div>
    </div>

    <!-- Practice -->
    <div v-else class="space-y-4">
      <!-- Intro -->
      <div
        v-if="!quiz.length && !finished"
        class="bg-white rounded-2xl border border-nordic-200 p-6 sm:p-10 shadow-sm text-center space-y-5"
      >
        <div class="w-12 h-12 mx-auto rounded-2xl bg-cobalt/10 text-cobalt flex items-center justify-center">
          <Target class="w-6 h-6" />
        </div>
        <div class="space-y-1">
          <h2 class="font-heading font-bold text-xl text-nordic-900">Ready to practise?</h2>
          <p class="text-sm text-nordic-500 max-w-md mx-auto">
            Ten multiple-choice questions mixing meanings and verbs. Instant feedback after every answer.
          </p>
        </div>
        <div class="flex flex-col sm:flex-row items-center justify-center gap-2">
          <button
            @click="startQuiz()"
            class="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-nordic-900 hover:bg-cobalt text-white font-semibold text-sm shadow-sm transition"
          >
            <Sparkles class="w-4 h-4" />
            Start quiz
          </button>
          <button
            v-if="wrongCount"
            @click="startReview"
            class="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-white border border-nordic-200 text-nordic-700 font-semibold text-sm hover:border-cobalt hover:text-cobalt transition"
          >
            <RotateCcw class="w-4 h-4" />
            Review mistakes ({{ wrongCount }})
          </button>
        </div>
      </div>

      <!-- Quiz -->
      <div v-else-if="quiz.length && !finished" class="space-y-4">
        <div class="flex items-center justify-between text-xs text-nordic-500 px-1">
          <span class="font-mono">Question {{ quizIndex + 1 }} / {{ quiz.length }}</span>
          <span class="font-mono">Score: <strong class="text-nordic-900">{{ score }}</strong></span>
        </div>
        <div class="h-1.5 rounded-full bg-nordic-100 overflow-hidden">
          <div class="h-full bg-cobalt transition-all duration-300" :style="{ width: progressPercent + '%' }" />
        </div>

        <div class="bg-white rounded-2xl border border-nordic-200 p-6 sm:p-8 shadow-sm space-y-5">
          <div class="space-y-1">
            <span class="text-[11px] font-semibold tracking-wider uppercase text-nordic-400">
              {{ currentQuestion.type === 'meaning' ? 'Choose the correct meaning' : 'Choose the correct phrasal verb' }}
            </span>
            <p class="font-heading font-bold text-xl sm:text-2xl text-nordic-900 leading-snug">
              {{ currentQuestion.prompt }}
            </p>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              v-for="(option, index) in currentQuestion.options"
              :key="option"
              @click="choose(index)"
              :disabled="answered"
              :class="[
                'flex items-center justify-between gap-2 text-left px-4 py-3 rounded-xl border text-sm font-medium transition',
                optionClass(index)
              ]"
            >
              <span>{{ option }}</span>
              <Check v-if="optionBadge(index) === 'correct'" class="w-4 h-4 shrink-0" />
              <X v-else-if="optionBadge(index) === 'wrong'" class="w-4 h-4 shrink-0" />
            </button>
          </div>

          <div
            v-if="answered"
            class="rounded-xl border p-4 space-y-2"
            :class="isCorrect(currentQuestion, selectedOption)
              ? 'border-emerald-200 bg-emerald-50/60'
              : 'border-rose-200 bg-rose-50/60'"
          >
            <div
              class="flex items-center gap-2 font-heading font-bold text-sm"
              :class="isCorrect(currentQuestion, selectedOption) ? 'text-emerald-800' : 'text-rose-800'"
            >
              <Check v-if="isCorrect(currentQuestion, selectedOption)" class="w-4 h-4" />
              <X v-else class="w-4 h-4" />
              {{ isCorrect(currentQuestion, selectedOption) ? 'Correct' : 'Not quite' }}
            </div>
            <p class="text-sm text-nordic-800">
              <strong>{{ currentEntry.phrasal_verb }}</strong> — {{ currentEntry.meaning_en }}
            </p>
            <p class="text-xs text-nordic-500 italic">{{ currentEntry.meaning_es }}</p>
            <p class="text-xs text-nordic-600 bg-white/70 border border-nordic-200/60 rounded-lg px-3 py-2">
              "{{ currentEntry.example }}"
            </p>
          </div>

          <div class="flex justify-end">
            <button
              v-if="answered"
              @click="nextQuestion"
              class="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-nordic-900 hover:bg-cobalt text-white font-semibold text-sm shadow-sm transition"
            >
              {{ isLastQuestion ? 'See results' : 'Next question' }}
              <ArrowRight class="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <!-- Results -->
      <div v-else class="bg-white rounded-2xl border border-nordic-200 p-6 sm:p-10 shadow-sm text-center space-y-5">
        <div class="w-14 h-14 mx-auto rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
          <Trophy class="w-7 h-7" />
        </div>
        <div class="space-y-1">
          <h2 class="font-heading font-bold text-2xl text-nordic-900">Round complete</h2>
          <p class="text-sm text-nordic-500">
            You scored <strong class="text-nordic-900">{{ score }} / {{ quiz.length }}</strong>.
          </p>
        </div>
        <div class="flex flex-col sm:flex-row items-center justify-center gap-2">
          <button
            @click="restartQuiz"
            class="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-nordic-900 hover:bg-cobalt text-white font-semibold text-sm shadow-sm transition"
          >
            <RotateCcw class="w-4 h-4" />
            Play again
          </button>
          <button
            v-if="wrongCount"
            @click="startReview"
            class="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-white border border-nordic-200 text-nordic-700 font-semibold text-sm hover:border-cobalt hover:text-cobalt transition"
          >
            <Target class="w-4 h-4" />
            Review mistakes ({{ wrongCount }})
          </button>
          <button
            @click="activeTab = 'study'"
            class="text-xs text-nordic-500 hover:text-nordic-800 underline"
          >
            Back to study list
          </button>
        </div>
        <button
          @click="resetAllProgress"
          class="text-[11px] text-nordic-400 hover:text-rose-600 underline"
        >
          Reset progress
        </button>
      </div>
    </div>
  </div>
</template>
