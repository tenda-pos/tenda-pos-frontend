<template>
  <Transition name="slide-up">
    <div
      v-if="showUpdatePrompt"
      class="fixed bottom-4 right-4 z-50 max-w-md bg-white rounded-lg shadow-xl border border-gray-200 p-4"
    >
      <div class="flex items-start gap-3">
        <div class="flex-shrink-0">
          <div class="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
            <i class="ti ti-refresh text-primary-600 text-xl"></i>
          </div>
        </div>
        <div class="flex-1">
          <h3 class="text-sm font-semibold text-gray-900 mb-1">
            Update Available
          </h3>
          <p class="text-sm text-gray-600 mb-3">
            A new version of the app is available. Update now to get the latest features and improvements.
          </p>
          <div class="flex gap-2">
            <button
              @click="updateApp"
              :disabled="isApplyingUpdate"
              class="px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-md hover:bg-primary-700 transition-colors disabled:opacity-50"
            >
              {{ isApplyingUpdate ? 'Updating...' : 'Update Now' }}
            </button>
            <button
              @click="dismissUpdate"
              class="px-4 py-2 bg-gray-100 text-gray-700 text-sm font-medium rounded-md hover:bg-gray-200 transition-colors"
            >
              Later
            </button>
          </div>
        </div>
        <button
          @click="dismissUpdate"
          class="flex-shrink-0 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <i class="ti ti-x text-lg"></i>
        </button>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { usePWAUpdate } from '@/composables/usePWAUpdate'

const { showUpdatePrompt, isApplyingUpdate, updateApp, dismissUpdate } = usePWAUpdate()
</script>

<style scoped>
.slide-up-enter-active,
.slide-up-leave-active {
  transition: all 0.3s ease;
}

.slide-up-enter-from {
  transform: translateY(100%);
  opacity: 0;
}

.slide-up-leave-to {
  transform: translateY(100%);
  opacity: 0;
}
</style>
