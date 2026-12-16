<script setup>
import { ref, defineAsyncComponent } from 'vue'
import Navbar from './components/Navbar.vue'
import RewriteView from './views/RewriteView.vue'
import WordFormationView from './views/WordFormationView.vue'
import OptionsView from './views/OptionsView.vue'
import OpenClozeView from './views/OpenClozeView.vue'

// Lazy-loaded so the phrasal-verb dataset stays out of the initial bundle.
const PhrasalVerbsView = defineAsyncComponent(() => import('./views/PhrasalVerbsView.vue'))

const currentMode = ref('rewrite') // 'rewrite' | 'phrasal' | 'word-formation' | 'options' | 'open-cloze'
</script>

<template>
  <div class="min-h-screen flex flex-col bg-nordic-50 text-nordic-900">
    <!-- Clean Minimalist Header -->
    <Navbar
      :current-mode="currentMode"
      @set-mode="currentMode = $event"
    />

    <!-- Main Workspace -->
    <main class="flex-1 pb-16">
      <Transition name="fade" mode="out-in">
        <RewriteView
          v-if="currentMode === 'rewrite'"
          :key="'rewrite'"
        />

        <PhrasalVerbsView
          v-else-if="currentMode === 'phrasal'"
          :key="'phrasal'"
        />

        <WordFormationView
          v-else-if="currentMode === 'word-formation'"
          :key="'word-formation'"
        />

        <OptionsView
          v-else-if="currentMode === 'options'"
          :key="'options'"
        />

        <OpenClozeView
          v-else-if="currentMode === 'open-cloze'"
          :key="'open-cloze'"
        />
      </Transition>
    </main>
  </div>
</template>
