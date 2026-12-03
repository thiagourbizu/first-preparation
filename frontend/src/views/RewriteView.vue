<script setup>
import { ref } from 'vue'
import PracticeView from './PracticeView.vue'
import ExamView from './ExamView.vue'

const activeTab = ref('practice') // 'practice' | 'exam'
</script>

<template>
  <div>
    <!-- Sub-control: Practice / Timed Exam -->
    <div class="max-w-3xl mx-auto px-4 pt-8">
      <div class="inline-flex p-1 rounded-xl bg-nordic-100 border border-nordic-200 text-xs font-semibold">
        <button
          @click="activeTab = 'practice'"
          :class="[
            'px-4 py-1.5 rounded-lg transition-all',
            activeTab === 'practice'
              ? 'bg-white text-nordic-900 shadow-sm font-bold'
              : 'text-nordic-500 hover:text-nordic-900'
          ]"
        >
          Practice
        </button>
        <button
          @click="activeTab = 'exam'"
          :class="[
            'px-4 py-1.5 rounded-lg transition-all',
            activeTab === 'exam'
              ? 'bg-white text-nordic-900 shadow-sm font-bold'
              : 'text-nordic-500 hover:text-nordic-900'
          ]"
        >
          Timed Exam
        </button>
      </div>
    </div>

    <PracticeView v-if="activeTab === 'practice'" />
    <ExamView v-else />
  </div>
</template>
