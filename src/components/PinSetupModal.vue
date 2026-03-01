<template>
  <div class="bg-white rounded-lg p-6 max-w-md w-full mx-4">
    <h3 class="text-lg font-medium text-gray-900 mb-4">Set PIN</h3>
    <p class="text-sm text-gray-500 mb-6">Choose a 6-digit PIN for quick login</p>
    
    <div class="space-y-4">
      <input
        v-model="pin"
        type="password"
        maxlength="6"
        class="w-full text-center text-2xl font-mono tracking-widest border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
        placeholder="000000"
        @input="pin = pin.replace(/\D/g, '')"
      >
      <input
        v-model="confirmPin"
        type="password"
        maxlength="6"
        class="w-full text-center text-2xl font-mono tracking-widest border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
        placeholder="000000"
        @input="confirmPin = confirmPin.replace(/\D/g, '')"
      >
    </div>
    
    <div class="flex justify-end gap-3 mt-6">
      <button @click="$emit('close')" class="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50">
        Cancel
      </button>
      <button @click="handleSetPin" :disabled="pin.length !== 6 || pin !== confirmPin || loading" class="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 disabled:opacity-50">
        <i v-if="loading" class="ti ti-loader animate-spin mr-2"></i>
        {{ loading ? 'Setting PIN...' : 'Set PIN' }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useAuthStore } from '@/stores/auth'

const emit = defineEmits<{
  close: []
  success: []
}>()

const authStore = useAuthStore()
const pin = ref('')
const confirmPin = ref('')
const loading = ref(false)

const handleSetPin = async () => {
  if (pin.value.length !== 6 || pin.value !== confirmPin.value) return
  
  loading.value = true
  try {
    await authStore.enablePin(pin.value)
    emit('success')
  } catch (error: any) {
    console.error('Error setting PIN:', error)
    alert(error.response?.data?.message || 'Failed to set PIN')
  } finally {
    loading.value = false
  }
}
</script>
