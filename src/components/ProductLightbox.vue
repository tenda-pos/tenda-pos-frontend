<script setup lang="ts">
import { computed, ref } from 'vue'
import { DEFAULT_PLACEHOLDER } from '@/utils/placeholder'
import type { ProductImage } from '@/types/product'

interface Props {
  images: ProductImage[]
  modelValue: boolean
  initialIndex?: number
}

const props = withDefaults(defineProps<Props>(), {
  initialIndex: 0,
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()

const currentIndex = ref(props.initialIndex)

const currentImage = computed(() => props.images[currentIndex.value])

const close = () => emit('update:modelValue', false)

const next = () => {
  currentIndex.value = (currentIndex.value + 1) % props.images.length
}

const prev = () => {
  currentIndex.value = (currentIndex.value - 1 + props.images.length) % props.images.length
}
</script>

<template>
  <Teleport to="body">
    <div
      v-if="modelValue"
      class="fixed inset-0 z-50 bg-black/90 flex items-center justify-center"
      @click="close"
    >
      <button
        class="absolute top-4 right-4 p-2 text-white hover:text-gray-300"
        @click="close"
      >
        <i class="ti ti-x text-2xl"></i>
      </button>

      <div class="absolute top-4 left-1/2 -translate-x-1/2 text-white text-sm">
        {{ currentIndex + 1 }} / {{ images.length }}
      </div>

      <button
        v-if="images.length > 1"
        class="absolute left-4 top-1/2 -translate-y-1/2 p-3 text-white hover:bg-white/10 rounded-full"
        @click.stop="prev"
      >
        <i class="ti ti-chevron-left text-3xl"></i>
      </button>

      <button
        v-if="images.length > 1"
        class="absolute right-4 top-1/2 -translate-y-1/2 p-3 text-white hover:bg-white/10 rounded-full"
        @click.stop="next"
      >
        <i class="ti ti-chevron-right text-3xl"></i>
      </button>

      <div class="max-w-[90vw] max-h-[90vh] overflow-auto" @click.stop>
        <img
          :src="currentImage?.url || DEFAULT_PLACEHOLDER"
          alt="Product preview"
          class="max-w-none max-h-none transition-transform duration-200 hover:scale-150 cursor-zoom-in"
          style="min-width: 100%; min-height: 100%"
        />
      </div>
    </div>
  </Teleport>
</template>
