<template>
  <div class="space-y-2">
    <label class="block text-sm font-medium text-gray-700">
      Business Logo
    </label>
    
    <!-- Upload Area -->
    <div
      v-if="!logoUrl"
      @dragover.prevent="dragActive = true"
      @dragleave.prevent="dragActive = false"
      @drop.prevent="handleDrop"
      :class="[
        'border-2 border-dashed rounded-lg p-6 text-center transition-colors cursor-pointer',
        dragActive ? 'border-primary-500 bg-primary-50' : 'border-gray-300 hover:border-gray-400'
      ]"
      @click="triggerFileInput"
    >
      <input
        ref="fileInputRef"
        type="file"
        accept="image/*"
        class="hidden"
        @change="handleFileSelect"
      />
      
      <div class="flex flex-col items-center">
        <i class="ti ti-upload text-4xl text-gray-400 mb-2"></i>
        <p class="text-sm text-gray-600 mb-1">
          <span class="font-medium text-primary-600">Click to upload</span> or drag and drop
        </p>
        <p class="text-xs text-gray-500">
          PNG, JPG, SVG up to 5MB
        </p>
      </div>
    </div>

    <!-- Preview -->
    <div v-else class="relative">
      <div class="border-2 border-gray-200 rounded-lg p-4 bg-gray-50">
        <img
          :src="fullLogoUrl"
          alt="Business Logo"
          class="max-h-32 mx-auto object-contain"
          @error="handleImageError"
        />
      </div>
      <button
        type="button"
        @click="removeLogo"
        class="absolute top-2 right-2 p-1.5 bg-red-100 text-red-600 rounded-full hover:bg-red-200 transition-colors"
      >
        <i class="ti ti-x text-sm"></i>
      </button>
    </div>

    <!-- Upload Progress -->
    <div v-if="isUploading" class="mt-2">
      <div class="flex items-center gap-2 text-sm text-gray-600">
        <i class="ti ti-loader animate-spin"></i>
        <span>Uploading...</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { apiService } from '@/services/api'

interface Props {
  modelValue: string | null
  maxFileSize?: number // in MB
}

const props = withDefaults(defineProps<Props>(), {
  maxFileSize: 5,
})

const emit = defineEmits<{
  'update:modelValue': [url: string | null]
  'error': [message: string]
}>()

const isUploading = ref(false)
const dragActive = ref(false)
const fileInputRef = ref<HTMLInputElement | null>(null)

const logoUrl = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val),
})

const fullLogoUrl = computed(() => {
  if (!logoUrl.value) return ''
  
  // If it's already a full URL, return as is
  if (logoUrl.value.startsWith('http://') || logoUrl.value.startsWith('https://')) {
    return logoUrl.value
  }
  
  // Construct full URL from relative path
  const baseUrl = apiService.getBaseUrl().replace('/api/v1', '')
  return `${baseUrl}${logoUrl.value}`
})

function handleImageError() {
  console.error('Failed to load logo image:', fullLogoUrl.value)
  emit('error', 'Failed to load logo preview')
}

function triggerFileInput() {
  fileInputRef.value?.click()
}

function handleDrop(event: DragEvent) {
  dragActive.value = false
  const files = event.dataTransfer?.files
  if (files && files.length > 0) {
    uploadFile(files[0])
  }
}

function handleFileSelect(event: Event) {
  const target = event.target as HTMLInputElement
  const files = target.files
  if (files && files.length > 0) {
    uploadFile(files[0])
  }
}

async function uploadFile(file: File) {
  // Validate file type
  if (!file.type.startsWith('image/')) {
    emit('error', 'Please select an image file')
    return
  }

  // Validate file size
  const fileSizeMB = file.size / (1024 * 1024)
  if (fileSizeMB > props.maxFileSize) {
    emit('error', `File size must be less than ${props.maxFileSize}MB`)
    return
  }

  try {
    isUploading.value = true

    const formData = new FormData()
    formData.append('image', file)

    // Use public setup endpoint for logo upload (no authentication required)
    const response = await apiService.post<{ url: string; thumbnailUrl: string }>('/setup/upload-logo', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })

    if (response && response.url) {
      logoUrl.value = response.url
    }
  } catch (error: any) {
    console.error('Logo upload failed:', error)
    emit('error', error.response?.data?.message || 'Failed to upload logo')
  } finally {
    isUploading.value = false
    // Reset file input
    if (fileInputRef.value) {
      fileInputRef.value.value = ''
    }
  }
}

function removeLogo() {
  logoUrl.value = null
}
</script>
