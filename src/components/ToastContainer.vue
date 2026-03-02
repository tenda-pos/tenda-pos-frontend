<script setup lang="ts">
import { useToast, typeStyles } from '@/composables/useToast'

const { toasts, removeToast } = useToast()
</script>

<template>
  <div class="fixed top-4 right-4 z-[60] space-y-2">
    <TransitionGroup name="toast">
      <div
        v-for="toast in toasts"
        :key="toast.id"
        class="flex items-start gap-3 p-4 rounded-md shadow-lg min-w-[300px] max-w-[400px]"
        :class="typeStyles[toast.type].container"
      >
        <i :class="typeStyles[toast.type].icon" class="text-xl flex-shrink-0"></i>
        <p class="text-sm font-medium">{{ toast.message }}</p>
        <button
          @click="removeToast(toast.id)"
          class="flex-shrink-0 text-current opacity-60 hover:opacity-100 transition-opacity"
        >
          <i class="ti ti-x"></i>
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.toast-enter-active,
.toast-leave-active {
  transition: all 0.3s ease;
}

.toast-enter-from {
  opacity: 0;
  transform: translateX(100%);
}

.toast-leave-to {
  opacity: 0;
  transform: translateX(100%);
}
</style>
