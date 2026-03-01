<template>
  <div class="bg-white rounded-lg p-6 max-w-md w-full mx-4">
    <h3 class="text-lg font-medium text-gray-900 mb-4">Change PIN</h3>
    <p class="text-sm text-gray-500 mb-6">Enter your current PIN and choose a new 6-digit PIN</p>
    
    <div class="space-y-4">
      <div>
        <label for="current-pin" class="block text-sm font-medium text-gray-700 mb-2">Current PIN</label>
        <input
          id="current-pin"
          v-model="currentPin"
          type="password"
          maxlength="6"
          autocomplete="current-password"
          class="w-full text-center text-2xl font-mono tracking-widest border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
          placeholder="••••••"
          @input="currentPin = currentPin.replace(/\D/g, '')"
        >
      </div>
      <div>
        <label for="new-pin" class="block text-sm font-medium text-gray-700 mb-2">New PIN</label>
        <input
          id="new-pin"
          v-model="newPin"
          type="password"
          maxlength="6"
          autocomplete="new-password"
          class="w-full text-center text-2xl font-mono tracking-widest border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
          placeholder="••••••"
          @input="newPin = newPin.replace(/\D/g, '')"
        >
      </div>
      <div>
        <label for="confirm-new-pin" class="block text-sm font-medium text-gray-700 mb-2">Confirm New PIN</label>
        <input
          id="confirm-new-pin"
          v-model="confirmNewPin"
          type="password"
          maxlength="6"
          autocomplete="new-password"
          class="w-full text-center text-2xl font-mono tracking-widest border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
          placeholder="••••••"
          @input="confirmNewPin = confirmNewPin.replace(/\D/g, '')"
        >
      </div>
    </div>
    
    <div class="flex justify-end gap-3 mt-6">
      <button @click="$emit('close')" class="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50">
        Cancel
      </button>
      <button @click="handleChangePin" :disabled="!isValid || loading" class="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 disabled:opacity-50">
        <i v-if="loading" class="ti ti-loader animate-spin mr-2"></i>
        {{ loading ? 'Changing PIN...' : 'Change PIN' }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useAuthStore } from '@/stores/auth'

const emit = defineEmits<{
  close: []
  success: []
}>()

const authStore = useAuthStore()
const currentPin = ref('')
const newPin = ref('')
const confirmNewPin = ref('')
const loading = ref(false)

const isValid = computed(() => {
  return currentPin.value.length === 6 && 
         newPin.value.length === 6 && 
         newPin.value === confirmNewPin.value
})

const handleChangePin = async () => {
  if (!isValid.value) return
  
  loading.value = true
  try {
    await authStore.changePin(currentPin.value, newPin.value)
    emit('success')
  } catch (error: any) {
    console.error('Error changing PIN:', error)
    alert(error.response?.data?.message || 'Failed to change PIN. Please check your current PIN and try again.')
  } finally {
    loading.value = false
  }
}
</script>
