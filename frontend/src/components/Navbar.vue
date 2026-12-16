<script setup>
defineProps({
  currentMode: { type: String, required: true }
})

const emit = defineEmits(['set-mode'])
</script>

<template>
  <header class="w-full bg-white/95 border-b border-nordic-200 sticky top-0 z-40 backdrop-blur-sm">
    <div class="max-w-5xl mx-auto px-4 sm:px-6 py-2 sm:py-0 sm:h-16 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 sm:gap-4">

      <!-- Brand & Tag -->
      <div class="flex items-center gap-3 cursor-pointer" @click="emit('set-mode', 'rewrite')">
        <span class="font-heading font-bold text-base sm:text-lg tracking-tight text-nordic-900">
          B2 First Rewrite
        </span>
        <span class="hidden sm:inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold tracking-wider uppercase bg-nordic-100 text-nordic-600 border border-nordic-200">
          Part 4 · Use of English
        </span>
      </div>

      <!-- Segmented Control Tray (Center) -->
      <nav class="order-3 sm:order-none w-full sm:w-auto flex items-center p-1 rounded-xl bg-nordic-100 border border-nordic-200 text-xs font-semibold overflow-x-auto">
        <button
          @click="emit('set-mode', 'phrasal')"
          title="Phrasal Verbs"
          :class="[
            'shrink-0 px-3.5 py-1.5 rounded-lg transition-all',
            currentMode === 'phrasal'
              ? 'bg-white text-nordic-900 shadow-sm font-bold'
              : 'text-nordic-500 hover:text-nordic-900'
          ]"
        >
          Phrasal
        </button>
        <button
          @click="emit('set-mode', 'rewrite')"
          :class="[
            'shrink-0 px-3.5 py-1.5 rounded-lg transition-all',
            currentMode === 'rewrite'
              ? 'bg-white text-nordic-900 shadow-sm font-bold'
              : 'text-nordic-500 hover:text-nordic-900'
          ]"
        >
          Re-write
        </button>
        <button
          @click="emit('set-mode', 'word-formation')"
          :class="[
            'shrink-0 px-3.5 py-1.5 rounded-lg transition-all',
            currentMode === 'word-formation'
              ? 'bg-white text-nordic-900 shadow-sm font-bold'
              : 'text-nordic-500 hover:text-nordic-900'
          ]"
        >
          Word Formation
        </button>
        <button
          @click="emit('set-mode', 'options')"
          :class="[
            'shrink-0 px-3.5 py-1.5 rounded-lg transition-all',
            currentMode === 'options'
              ? 'bg-white text-nordic-900 shadow-sm font-bold'
              : 'text-nordic-500 hover:text-nordic-900'
          ]"
        >
          Options
        </button>
        <button
          @click="emit('set-mode', 'open-cloze')"
          :class="[
            'shrink-0 px-3.5 py-1.5 rounded-lg transition-all',
            currentMode === 'open-cloze'
              ? 'bg-white text-nordic-900 shadow-sm font-bold'
              : 'text-nordic-500 hover:text-nordic-900'
          ]"
        >
          Open Cloze
        </button>
      </nav>

    </div>
  </header>
</template>
