<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
    <div class="max-w-md w-full space-y-8">
      <!-- Logo and Title -->
      <div class="text-center">
        <div class="flex justify-center mb-4">
          <AppLogo :height="80" />
        </div>
        <h2 class="mt-6 text-3xl font-extrabold text-gray-900">Sign in to your account</h2>
        <p class="mt-2 text-sm text-gray-600">
          Or
          <a
            href="#"
            @click="showPinLogin = !showPinLogin"
            class="font-medium text-primary-600 hover:text-primary-500"
          >
            use your PIN
          </a>
        </p>
      </div>

      <!-- Error Alert -->
      <div v-if="error" class="rounded-md bg-red-50 p-4">
        <div class="flex">
          <div class="flex-shrink-0">
            <i class="ti ti-alert-circle text-red-400 text-xl"></i>
          </div>
          <div class="ml-3">
            <h3 class="text-sm font-medium text-red-800">
              {{ error }}
            </h3>
          </div>
          <div class="ml-auto pl-3">
            <div class="-mx-1.5 -my-1.5">
              <button
                @click="clearError"
                class="inline-flex bg-red-50 rounded-md p-1.5 text-red-500 hover:bg-red-100"
              >
                <i class="ti ti-x text-lg"></i>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Email/Password Login Form -->
      <form v-if="!showPinLogin" class="mt-8 space-y-6" autocomplete="on" @submit.prevent="handleLogin">
        <div class="space-y-4">
          <div>
            <label for="username" class="block text-sm font-medium text-gray-700"> Username </label>
            <div class="mt-1 relative">
              <input
                id="username"
                v-model="loginForm.username"
                name="username"
                type="text"
                autocomplete="username"
                required
                class="appearance-none relative block w-full px-3 py-2 pl-10 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                placeholder="Enter your username"
              />
              <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <i class="ti ti-user text-gray-400"></i>
              </div>
            </div>
          </div>

          <div>
            <label for="password" class="block text-sm font-medium text-gray-700"> Password </label>
            <div class="mt-1 relative">
              <input
                id="password"
                v-model="loginForm.password"
                name="password"
                :type="showPassword ? 'text' : 'password'"
                :autocomplete="showPassword ? 'off' : 'current-password'"
                required
                class="appearance-none relative block w-full px-3 py-2 pl-10 pr-10 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                placeholder="Enter your password"
              />
              <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <i class="ti ti-lock text-gray-400"></i>
              </div>
              <button
                type="button"
                @click="showPassword = !showPassword"
                class="absolute inset-y-0 right-0 pr-3 flex items-center"
              >
                <i
                  :class="showPassword ? 'ti ti-eye-off' : 'ti ti-eye'"
                  class="text-gray-400 hover:text-gray-500"
                ></i>
              </button>
            </div>
          </div>
        </div>

        <div class="flex items-center justify-between">
          <div class="flex items-center">
            <input
              id="remember-me"
              v-model="rememberMe"
              name="remember-me"
              type="checkbox"
              class="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
            />
            <label for="remember-me" class="ml-2 block text-sm text-gray-900"> Remember me </label>
          </div>

          <div class="text-sm">
            <a href="#" class="font-medium text-primary-600 hover:text-primary-500">
              Forgot your password?
            </a>
          </div>
        </div>

        <div>
          <button
            type="submit"
            :disabled="isLoading"
            class="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span class="absolute left-0 inset-y-0 flex items-center pl-3">
              <i v-if="!isLoading" class="ti ti-login text-lg"></i>
              <svg
                v-else
                class="animate-spin h-5 w-5"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  class="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  stroke-width="4"
                ></circle>
                <path
                  class="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
            </span>
            {{ isLoading ? 'Signing in...' : 'Sign in' }}
          </button>
        </div>

        <div class="text-center">
          <router-link to="/forgot-password" class="text-sm font-medium text-primary-600 hover:text-primary-500">
            Forgot your password?
          </router-link>
        </div>
      </form>

      <!-- PIN Login Form -->
      <form v-else class="mt-8 space-y-6" @submit.prevent="handlePinLogin">
        <div class="space-y-4">
          <div>
            <label for="pin-username" class="block text-sm font-medium text-gray-700">
              Username
            </label>
            <div class="mt-1 relative">
              <input
                id="pin-username"
                v-model="pinForm.username"
                name="pin-username"
                type="text"
                autocomplete="username"
                required
                class="appearance-none relative block w-full px-3 py-2 pl-10 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                placeholder="Enter your username"
              />
              <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <i class="ti ti-user text-gray-400"></i>
              </div>
            </div>
          </div>

          <div>
            <label for="pin" class="block text-sm font-medium text-gray-700"> PIN Code </label>
            <div class="mt-1 relative">
              <input
                id="pin"
                v-model="pinForm.pin"
                name="pin"
                type="text"
                inputmode="numeric"
                pattern="[0-9]*"
                maxlength="6"
                autocomplete="one-time-code"
                required
                class="appearance-none relative block w-full px-3 py-2 pl-10 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500 text-center text-2xl tracking-widest"
                placeholder="••••••"
              />
              <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <i class="ti ti-pin text-gray-400 text-xl"></i>
              </div>
            </div>
          </div>
        </div>

        <div>
          <button
            type="submit"
            :disabled="isLoading || pinForm.pin.length !== 6"
            class="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-secondary-600 hover:bg-secondary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-secondary-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span class="absolute left-0 inset-y-0 flex items-center pl-3">
              <i v-if="!isLoading" class="ti ti-fingerprint text-lg"></i>
              <svg
                v-else
                class="animate-spin h-5 w-5"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  class="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  stroke-width="4"
                ></circle>
                <path
                  class="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
            </span>
            {{ isLoading ? 'Verifying...' : 'Sign in with PIN' }}
          </button>
        </div>

        <div class="text-center">
          <a
            href="#"
            @click="showPinLogin = false"
            class="text-sm text-primary-600 hover:text-primary-500"
          >
            Use email and password instead
          </a>
        </div>
      </form>
    </div>

    <!-- Toast Notifications -->
    <ToastContainer />

    <!-- Version Footer -->
    <div class="fixed bottom-0 left-0 right-0 text-center py-4 text-sm text-gray-500">
      Version {{ APP_VERSION }} &bull; {{ BUILD_DATE }}
    </div>

    <!-- MFA Modal -->
    <div v-if="showMfaModal" class="fixed inset-0 z-50 overflow-y-auto">
      <div class="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
        <div
          class="relative transform overflow-hidden rounded-lg bg-white text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-lg"
        >
          <div class="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div class="sm:flex sm:items-start">
              <div
                class="mx-auto flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-yellow-100 sm:mx-0 sm:h-10 sm:w-10"
              >
                <i class="ti ti-shield-lock text-yellow-600 text-xl"></i>
              </div>
              <div class="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
                <h3 class="text-lg font-medium leading-6 text-gray-900">
                  Two-Factor Authentication
                </h3>
                <div class="mt-2">
                  <p class="text-sm text-gray-500">
                    Enter the 6-digit code from your authenticator app to complete sign in.
                  </p>
                </div>
              </div>
            </div>
            <div class="mt-4">
              <input
                v-model="mfaCode"
                type="text"
                inputmode="numeric"
                pattern="[0-9]*"
                maxlength="6"
                class="block w-full appearance-none rounded-md border border-gray-300 px-3 py-2 placeholder-gray-400 shadow-sm focus:border-primary-500 focus:outline-none focus:ring-primary-500 sm:text-sm text-center text-2xl tracking-widest"
                placeholder="000000"
                @keyup.enter="handleMfaVerify"
              />
            </div>
          </div>
          <div class="bg-gray-50 px-4 py-3 sm:flex sm:flex-row-reverse sm:px-6">
            <button
              type="button"
              @click="handleMfaVerify"
              :disabled="isLoading || mfaCode.length !== 6"
              class="inline-flex w-full justify-center rounded-md border border-transparent bg-primary-600 px-4 py-2 text-base font-medium text-white shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50"
            >
              Verify
            </button>
            <button
              type="button"
              @click="cancelMfa"
              class="mt-3 inline-flex w-full justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-base font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { APP_VERSION, BUILD_DATE } from '@/constants/version'
import AppLogo from '@/components/AppLogo.vue'
import ToastContainer from '@/components/ToastContainer.vue'
import { useToast } from '@/composables/useToast'
import { useFullPageLoader } from '@/composables/useFullPageLoader'

const authStore = useAuthStore()
const { login, loginWithPin, verifyMfa, isLoading, error, clearError } = authStore
const toast = useToast()
const { showLoader, hideLoader } = useFullPageLoader()

// Form state
const showPassword = ref(false)
const showPinLogin = ref(false)
const rememberMe = ref(false)
const showMfaModal = ref(false)
const mfaCode = ref('')

const loginForm = reactive({
  username: '',
  password: '',
})

const pinForm = reactive({
  username: '',
  pin: '',
})

// Methods
const handleLogin = async () => {
  try {
    clearError()
    showLoader('Signing in...')
    await login({
      username: loginForm.username,
      password: loginForm.password,
      deviceFingerprint: navigator.userAgent,
      rememberMe: rememberMe.value
    })
    hideLoader()
    toast.success('Login successful! Redirecting...')
    // Router navigation is handled by the auth store
  } catch (err: any) {
    hideLoader()
    if (err.message === 'MFA_REQUIRED') {
      showMfaModal.value = true
      toast.info('Please enter your 2FA code to continue')
    } else if (err.message?.includes('Network') || err.message?.includes('network')) {
      toast.error('Network error: Unable to connect to server. Please check your connection.')
    } else if (err.message?.includes('credentials') || err.message?.includes('Invalid')) {
      toast.error('Invalid username or password. Please try again.')
    } else {
      toast.error(err.message || 'Login failed. Please try again.')
    }
  }
}

const handlePinLogin = async () => {
  try {
    clearError()
    showLoader('Verifying PIN...')
    await loginWithPin({
      username: pinForm.username,
      pin: pinForm.pin,
      deviceFingerprint: navigator.userAgent
    })
    hideLoader()
    toast.success('Login successful! Redirecting...')
    // Router navigation is handled by the auth store
  } catch (err: any) {
    hideLoader()
    if (err.message?.includes('Network') || err.message?.includes('network')) {
      toast.error('Network error: Unable to connect to server. Please check your connection.')
    } else if (err.message?.includes('Invalid') || err.message?.includes('incorrect')) {
      toast.error('Invalid PIN. Please try again.')
    } else {
      toast.error(err.message || 'PIN login failed. Please try again.')
    }
    console.error('PIN login failed:', err)
  }
}

const handleMfaVerify = async () => {
  try {
    clearError()
    showLoader('Verifying 2FA code...')
    await verifyMfa(mfaCode.value)
    hideLoader()
    showMfaModal.value = false
    mfaCode.value = ''
    toast.success('2FA verification successful! Redirecting...')
    // Router navigation is handled by the auth store
  } catch (err: any) {
    hideLoader()
    if (err.message?.includes('Network') || err.message?.includes('network')) {
      toast.error('Network error: Unable to verify code. Please check your connection.')
    } else if (err.message?.includes('Invalid') || err.message?.includes('incorrect')) {
      toast.error('Invalid 2FA code. Please try again.')
    } else {
      toast.error(err.message || '2FA verification failed. Please try again.')
    }
    console.error('MFA verification failed:', err)
  }
}

const cancelMfa = () => {
  showMfaModal.value = false
  mfaCode.value = ''
  clearError()
}
</script>
