<script setup lang="ts">
import { ref, computed } from 'vue'
import { apiService } from '@/services/api'
import { DEFAULT_PLACEHOLDER } from '@/utils/placeholder'
import { useToast } from '@/composables/useToast'

export interface ProductImage {
  id?: string
  url: string
  thumbnailUrl?: string
  filename: string
  mimeType: string
  size: number
  width?: number
  height?: number
  isPrimary?: boolean
  sortOrder?: number
}

interface Props {
  modelValue: ProductImage[]
  maxImages?: number
  maxFileSize?: number // in MB
}

const props = withDefaults(defineProps<Props>(), {
  maxImages: 10,
  maxFileSize: 5,
})

const emit = defineEmits<{
  'update:modelValue': [images: ProductImage[]]
}>()

const { error: showError } = useToast()

const isUploading = ref(false)
const dragActive = ref(false)
const currentPreviewIndex = ref(0)
const showLightbox = ref(false)
const fileInputRef = ref<HTMLInputElement | null>(null)

const images = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val),
})

const canAddMore = computed(() => images.value.length < props.maxImages)

function triggerFileInput() {
  fileInputRef.value?.click()
}

// Validation constants
const MIN_DIMENSION = 500
const MAX_DIMENSION = 2560
const ALLOWED_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp'])

function validateFile(file: File): string | null {
  // Check file type
  if (!ALLOWED_TYPES.has(file.type)) {
    return 'Invalid file type. Allowed formats: JPG, JPEG, PNG, WebP'
  }

  // Check file size (convert MB to bytes)
  const maxBytes = props.maxFileSize * 1024 * 1024
  if (file.size > maxBytes) {
    return `File size exceeds ${props.maxFileSize}MB limit`
  }

  return null
}

async function validateDimensions(file: File): Promise<string | null> {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(img.src)
      if (img.width < MIN_DIMENSION || img.height < MIN_DIMENSION) {
        resolve(`Image dimensions too small. Minimum: ${MIN_DIMENSION}x${MIN_DIMENSION}px`)
      } else if (img.width > MAX_DIMENSION || img.height > MAX_DIMENSION) {
        resolve(`Image dimensions too large. Maximum: ${MAX_DIMENSION}x${MAX_DIMENSION}px`)
      } else {
        resolve(null)
      }
    }
    img.onerror = () => {
      resolve('Failed to load image for validation')
    }
    img.src = URL.createObjectURL(file)
  })
}

async function handleFileSelect(event: Event) {
  const input = event.target as HTMLInputElement
  if (input.files && input.files.length > 0) {
    await processFiles(Array.from(input.files))
  }
  input.value = '' // Reset input
}

async function handleDrop(event: DragEvent) {
  event.preventDefault()
  dragActive.value = false
  if (event.dataTransfer?.files && event.dataTransfer.files.length > 0) {
    await processFiles(Array.from(event.dataTransfer.files))
  }
}

function handleDragOver(event: DragEvent) {
  event.preventDefault()
  dragActive.value = true
}

function handleDragLeave() {
  dragActive.value = false
}

async function processFiles(files: File[]) {
  // Check if adding these would exceed max
  if (images.value.length + files.length > props.maxImages) {
    showError(`You can only upload a maximum of ${props.maxImages} images`)
    return
  }

  // Validate each file
  for (const file of files) {
    const error = validateFile(file)
    if (error) {
      showError(`${file.name}: ${error}`)
      return
    }

    const dimensionError = await validateDimensions(file)
    if (dimensionError) {
      showError(`${file.name}: ${dimensionError}`)
      return
    }
  }

  // Upload files
  isUploading.value = true
  try {
    const formData = new FormData()
    files.forEach((file) => formData.append('images', file))

    const response = await apiService.post<any>('/uploads/images', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })

    if (response.success && response.images) {
      const newImages: ProductImage[] = response.images.map((img: any, index: number) => ({
        url: img.url,
        thumbnailUrl: img.thumbnailUrl,
        filename: img.filename,
        mimeType: img.mimeType,
        size: img.size,
        width: img.width,
        height: img.height,
        isPrimary: images.value.length === 0 && index === 0, // First image is primary
        sortOrder: images.value.length + index,
      }))

      images.value = [...images.value, ...newImages]
    }
  } catch (err: any) {
    showError(err?.response?.data?.message || 'Failed to upload images')
  } finally {
    isUploading.value = false
  }
}

function removeImage(index: number) {
  const wasPrimary = images.value[index].isPrimary
  const newImages = [...images.value]
  newImages.splice(index, 1)

  // If we removed the primary image, make the first remaining one primary
  if (wasPrimary && newImages.length > 0) {
    newImages[0].isPrimary = true
  }

  // Re-sort
  newImages.forEach((img, i) => {
    img.sortOrder = i
  })

  images.value = newImages
}

function setPrimaryImage(index: number) {
  images.value = images.value.map((img, i) => ({
    ...img,
    isPrimary: i === index,
  }))
}

function moveImage(index: number, direction: 'up' | 'down') {
  if (direction === 'up' && index === 0) return
  if (direction === 'down' && index === images.value.length - 1) return

  const newImages = [...images.value]
  const newIndex = direction === 'up' ? index - 1 : index + 1

  // Swap
  const temp = newImages[index]
  newImages[index] = newImages[newIndex]
  newImages[newIndex] = temp

  // Update sort orders
  newImages.forEach((img, i) => {
    img.sortOrder = i
  })

  images.value = newImages
}

function openLightbox(index: number) {
  currentPreviewIndex.value = index
  showLightbox.value = true
}

function closeLightbox() {
  showLightbox.value = false
}

function nextImage() {
  currentPreviewIndex.value = (currentPreviewIndex.value + 1) % images.value.length
}

function prevImage() {
  currentPreviewIndex.value =
    (currentPreviewIndex.value - 1 + images.value.length) % images.value.length
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}

function resolveImageUrl(path?: string): string {
  if (!path) return DEFAULT_PLACEHOLDER
  if (path.startsWith('http://') || path.startsWith('https://')) return path

  const apiBase = apiService.getBaseUrl()

  try {
    const origin = new URL(apiBase).origin
    return `${origin}${path.startsWith('/') ? path : `/${path}`}`
  } catch {
    return path
  }
}
</script>

<template>
  <div class="space-y-4">
    <!-- Upload Area -->
    <div
      v-if="canAddMore"
      :class="[
        'border-2 border-dashed rounded-lg p-6 text-center transition-colors cursor-pointer',
        dragActive ? 'border-primary-500 bg-primary-50' : 'border-gray-300 hover:border-gray-400',
        isUploading ? 'opacity-50 pointer-events-none' : '',
      ]"
      @dragover="handleDragOver"
      @dragleave="handleDragLeave"
      @drop="handleDrop"
      @click="triggerFileInput"
    >
      <input
        ref="fileInputRef"
        type="file"
        accept=".jpg,.jpeg,.png,.webp"
        multiple
        class="hidden"
        @change="handleFileSelect"
      />
      <i v-if="!isUploading" class="ti ti-photo-plus text-3xl text-gray-400 mb-2"></i>
      <i v-else class="ti ti-loader-2 animate-spin text-3xl text-primary-600 mb-2"></i>
      <p class="text-sm font-medium text-gray-700">
        {{ isUploading ? 'Uploading...' : 'Click or drag images here' }}
      </p>
      <p class="text-xs text-gray-500 mt-1">
        JPG, JPEG, PNG, WebP • {{ maxFileSize }}MB max • {{ MIN_DIMENSION }}-{{ MAX_DIMENSION }}px
      </p>
      <p class="text-xs text-gray-400 mt-1">{{ images.length }} / {{ maxImages }} images</p>
    </div>

    <!-- Image Grid -->
    <div
      v-if="images.length > 0"
      class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4"
    >
      <div
        v-for="(image, index) in images"
        :key="image.filename"
        class="relative group aspect-square bg-gray-100 rounded-lg overflow-hidden border-2"
        :class="image.isPrimary ? 'border-primary-500' : 'border-gray-200'"
      >
        <!-- Image -->
        <img
          :src="resolveImageUrl(image.thumbnailUrl || image.url)"
          :alt="`Product ${index + 1}`"
          class="w-full h-full object-contain"
        />

        <!-- Primary Badge -->
        <div
          v-if="image.isPrimary"
          class="absolute top-2 left-2 bg-primary-600 text-white text-xs px-2 py-1 rounded-full font-medium"
        >
          Primary
        </div>

        <!-- Hover Overlay -->
        <div
          class="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2"
        >
          <!-- View Button -->
          <button
            @click.stop="openLightbox(index)"
            class="p-2 bg-white rounded-full hover:bg-gray-100 transition-colors"
            title="View"
          >
            <i class="ti ti-eye text-gray-700"></i>
          </button>

          <!-- Set Primary Button -->
          <button
            v-if="!image.isPrimary"
            @click.stop="setPrimaryImage(index)"
            class="p-2 bg-white rounded-full hover:bg-gray-100 transition-colors"
            title="Set as Primary"
          >
            <i class="ti ti-photo-star text-gray-700"></i>
          </button>

          <!-- Move Buttons -->
          <div class="flex gap-1">
            <button
              v-if="index > 0"
              @click.stop="moveImage(index, 'up')"
              class="p-1.5 bg-white rounded-full hover:bg-gray-100 transition-colors"
              title="Move Left"
            >
              <i class="ti ti-chevron-left text-gray-700 text-sm"></i>
            </button>
            <button
              v-if="index < images.length - 1"
              @click.stop="moveImage(index, 'down')"
              class="p-1.5 bg-white rounded-full hover:bg-gray-100 transition-colors"
              title="Move Right"
            >
              <i class="ti ti-chevron-right text-gray-700 text-sm"></i>
            </button>
          </div>

          <!-- Remove Button -->
          <button
            @click.stop="removeImage(index)"
            class="p-2 bg-red-500 rounded-full hover:bg-red-600 transition-colors"
            title="Remove"
          >
            <i class="ti ti-trash text-white"></i>
          </button>
        </div>

        <!-- Image Info Tooltip -->
        <div
          class="absolute bottom-0 left-0 right-0 bg-black/70 text-white text-xs px-2 py-1 opacity-0 group-hover:opacity-100 transition-opacity"
        >
          {{ image.width }}x{{ image.height }} • {{ formatFileSize(image.size) }}
        </div>
      </div>
    </div>

    <!-- Lightbox -->
    <Teleport to="body">
      <div
        v-if="showLightbox"
        class="fixed inset-0 z-50 bg-black/90 flex items-center justify-center"
        @click="closeLightbox"
      >
        <!-- Close Button -->
        <button
          @click="closeLightbox"
          class="absolute top-4 right-4 p-2 text-white hover:text-gray-300 transition-colors z-10"
        >
          <i class="ti ti-x text-2xl"></i>
        </button>

        <!-- Image Counter -->
        <div class="absolute top-4 left-1/2 -translate-x-1/2 text-white text-sm">
          {{ currentPreviewIndex + 1 }} / {{ images.length }}
        </div>

        <!-- Navigation Arrows -->
        <button
          v-if="images.length > 1"
          @click.stop="prevImage"
          class="absolute left-4 top-1/2 -translate-y-1/2 p-3 text-white hover:bg-white/10 rounded-full transition-colors"
        >
          <i class="ti ti-chevron-left text-3xl"></i>
        </button>
        <button
          v-if="images.length > 1"
          @click.stop="nextImage"
          class="absolute right-4 top-1/2 -translate-y-1/2 p-3 text-white hover:bg-white/10 rounded-full transition-colors"
        >
          <i class="ti ti-chevron-right text-3xl"></i>
        </button>

        <!-- Image Container with Zoom -->
        <div class="max-w-[90vw] max-h-[90vh] overflow-auto" @click.stop>
          <img
            :src="resolveImageUrl(images[currentPreviewIndex]?.url)"
            :alt="`Preview ${currentPreviewIndex + 1}`"
            class="max-w-none max-h-none cursor-zoom-in hover:scale-150 transition-transform duration-300"
            style="min-width: 100%; min-height: 100%"
          />
        </div>

        <!-- Thumbnail Strip -->
        <div
          class="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 max-w-[80vw] overflow-x-auto px-4 py-2 bg-black/50 rounded-lg"
        >
          <button
            v-for="(image, index) in images"
            :key="image.filename"
            @click.stop="currentPreviewIndex = index"
            class="w-16 h-16 rounded overflow-hidden border-2 transition-colors flex-shrink-0"
            :class="
              index === currentPreviewIndex
                ? 'border-primary-500'
                : 'border-transparent hover:border-gray-500'
            "
          >
            <img
              :src="resolveImageUrl(image.thumbnailUrl || image.url)"
              :alt="`Thumbnail ${index + 1}`"
              class="w-full h-full object-cover"
            />
          </button>
        </div>
      </div>
    </Teleport>
  </div>
</template>
