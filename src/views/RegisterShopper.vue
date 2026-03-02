<template>
  <div class="min-h-screen bg-gray-100 flex items-center justify-center p-4">
    <div class="bg-white w-full max-w-md rounded-xl border border-gray-200 p-8">
      <div class="text-center mb-6">
        <h1 class="text-2xl font-bold text-gray-900">Create Your Account</h1>
        <p class="mt-2 text-sm text-gray-500">Register as a shopper to start purchasing</p>
      </div>

      <!-- Success state -->
      <div v-if="success" class="text-center py-4">
        <div class="text-emerald-600 mb-4">
          <i class="ti ti-check-circle text-4xl"></i>
        </div>
        <p class="text-emerald-600 font-medium">{{ successMessage }}</p>
        <p class="mt-4 text-sm text-gray-500">
          Please check your email and click the activation link to complete your registration.
        </p>
        <router-link
          to="/login"
          class="mt-6 inline-block bg-primary-600 text-white hover:bg-primary-700 px-6 py-2 rounded-md text-sm font-medium transition-colors"
        >
          Go to Login
        </router-link>
      </div>

      <!-- Form state -->
      <form v-else class="space-y-4" @submit.prevent="register">
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label for="firstName" class="block text-sm font-medium text-gray-700 mb-1">
              First Name
            </label>
            <input
              id="firstName"
              v-model="form.firstName"
              type="text"
              required
              class="w-full border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
              placeholder="First name"
            />
          </div>
          <div>
            <label for="lastName" class="block text-sm font-medium text-gray-700 mb-1">
              Last Name
            </label>
            <input
              id="lastName"
              v-model="form.lastName"
              type="text"
              required
              class="w-full border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
              placeholder="Last name"
            />
          </div>
        </div>

        <div>
          <label for="email" class="block text-sm font-medium text-gray-700 mb-1">
            Email
          </label>
          <input
            id="email"
            v-model="form.email"
            type="email"
            required
            class="w-full border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
            placeholder="your@email.com"
          />
        </div>

        <div>
          <label for="phone" class="block text-sm font-medium text-gray-700 mb-1">
            Phone Number
          </label>
          <input
            id="phone"
            v-model="form.phone"
            type="tel"
            required
            minlength="5"
            maxlength="20"
            class="w-full border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
            placeholder="+1234567890"
          />
        </div>

        <p v-if="errorMessage" class="text-sm text-red-600">{{ errorMessage }}</p>

        <button
          type="submit"
          :disabled="submitting"
          class="w-full bg-primary-600 text-white hover:bg-primary-700 px-4 py-2 rounded-md text-sm font-medium transition-colors disabled:opacity-60"
        >
          {{ submitting ? 'Creating Account...' : 'Create Account' }}
        </button>

        <p class="text-center text-sm text-gray-500">
          Already have an account?
          <router-link to="/login" class="text-primary-600 hover:text-primary-700 font-medium">
            Log in
          </router-link>
        </p>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { apiService } from '@/services/api'

const form = ref({
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
})

const success = ref(false)
const successMessage = ref('')
const errorMessage = ref('')
const submitting = ref(false)

const register = async () => {
  errorMessage.value = ''
  submitting.value = true

  try {
    const response: { message: string } = await apiService.post('/users/register', {
      firstName: form.value.firstName,
      lastName: form.value.lastName,
      email: form.value.email,
      phone: form.value.phone,
    })

    success.value = true
    successMessage.value = response.message || 'Account created successfully!'
  } catch (err: any) {
    errorMessage.value = err?.response?.data?.message || 'Failed to create account. Please try again.'
  } finally {
    submitting.value = false
  }
}
</script>
