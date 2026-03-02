<template>
  <div class="min-h-screen bg-gray-100 flex items-center justify-center p-4">
    <div class="bg-white w-full max-w-md rounded-xl border border-gray-200 p-8">
      <div class="text-center mb-6">
        <h1 class="text-2xl font-bold text-gray-900">Activate Your Account</h1>
        <p class="mt-2 text-sm text-gray-500">Set your password to complete account activation</p>
      </div>

      <!-- Loading state -->
      <div v-if="loading" class="text-center py-8">
        <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
        <p class="mt-4 text-sm text-gray-500">Verifying your activation link...</p>
      </div>

      <!-- Error state -->
      <div v-else-if="error" class="text-center py-4">
        <div class="text-red-600 mb-4">
          <i class="ti ti-alert-circle text-4xl"></i>
        </div>
        <p class="text-red-600 font-medium">{{ error }}</p>
        <p class="mt-4 text-sm text-gray-500">
          The activation link may have expired or is invalid.
          Please contact the store administrator for assistance.
        </p>
        <router-link
          to="/login"
          class="mt-6 inline-block bg-primary-600 text-white hover:bg-primary-700 px-6 py-2 rounded-md text-sm font-medium transition-colors"
        >
          Go to Login
        </router-link>
      </div>

      <!-- Success state -->
      <div v-else-if="success" class="text-center py-4">
        <div class="text-emerald-600 mb-4">
          <i class="ti ti-check-circle text-4xl"></i>
        </div>
        <p class="text-emerald-600 font-medium">{{ successMessage }}</p>
        <router-link
          to="/login"
          class="mt-6 inline-block bg-primary-600 text-white hover:bg-primary-700 px-6 py-2 rounded-md text-sm font-medium transition-colors"
        >
          Log In
        </router-link>
      </div>

      <!-- Form state -->
      <form v-else class="space-y-4" @submit.prevent="activateAccount">
        <div>
          <label for="password" class="block text-sm font-medium text-gray-700 mb-1">
            Password
          </label>
          <input
            id="password"
            v-model="form.password"
            type="password"
            required
            minlength="8"
            class="w-full border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
            placeholder="Enter your password"
          />
          <p class="mt-1 text-xs text-gray-500">Must be at least 8 characters</p>
        </div>

        <div>
          <label for="confirmPassword" class="block text-sm font-medium text-gray-700 mb-1">
            Confirm Password
          </label>
          <input
            id="confirmPassword"
            v-model="form.confirmPassword"
            type="password"
            required
            minlength="8"
            class="w-full border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
            placeholder="Confirm your password"
          />
        </div>

        <p v-if="formError" class="text-sm text-red-600">{{ formError }}</p>

        <button
          type="submit"
          :disabled="submitting"
          class="w-full bg-primary-600 text-white hover:bg-primary-700 px-4 py-2 rounded-md text-sm font-medium transition-colors disabled:opacity-60"
        >
          {{ submitting ? 'Activating...' : 'Activate Account' }}
        </button>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { apiService } from '@/services/api'

const route = useRoute()

const loading = ref(true)
const error = ref('')
const success = ref(false)
const successMessage = ref('')
const formError = ref('')
const submitting = ref(false)

const form = ref({
  password: '',
  confirmPassword: '',
})

const token = ref('')

onMounted(() => {
  // Get token from URL query parameter
  const queryToken = route.query.token as string
  if (!queryToken) {
    error.value = 'Activation token is missing'
    loading.value = false
    return
  }
  token.value = queryToken
  loading.value = false
})

const activateAccount = async () => {
  formError.value = ''

  // Validate passwords match
  if (form.value.password !== form.value.confirmPassword) {
    formError.value = 'Passwords do not match'
    return
  }

  // Validate password length
  if (form.value.password.length < 8) {
    formError.value = 'Password must be at least 8 characters'
    return
  }

  submitting.value = true

  try {
    const response: { message: string } = await apiService.post('/users/activate', {
      token: token.value,
      password: form.value.password,
    })

    success.value = true
    successMessage.value = response.message || 'Account activated successfully!'
  } catch (err: any) {
    formError.value = err?.response?.data?.message || 'Failed to activate account. Please try again.'
  } finally {
    submitting.value = false
  }
}
</script>
