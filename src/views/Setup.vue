<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
    <div class="max-w-lg w-full space-y-8">
      <div class="text-center">
        <div class="flex justify-center mb-4">
          <AppLogo :height="80" />
        </div>
        <h2 class="mt-6 text-2xl font-bold text-gray-900">Initial Setup</h2>
        <p class="mt-2 text-sm text-gray-600">
          Let's create your administrator account and configure your business
        </p>
      </div>

      <!-- Setup Form -->
      <form v-if="!isComplete && !isLoading" class="mt-8 space-y-6" @submit.prevent="createAdmin">
        <!-- Business Information Section -->
        <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <h3 class="text-lg font-medium text-gray-900 mb-4 flex items-center">
            <i class="ti ti-building-store mr-2 text-primary-600"></i>
            Business Information
          </h3>
          
          <div class="space-y-4">
            <!-- Business Name -->
            <div>
              <label for="businessName" class="block text-sm font-medium text-gray-700 mb-1">
                Business Name <span class="text-red-500">*</span>
              </label>
              <input
                id="businessName"
                v-model="form.businessName"
                name="businessName"
                type="text"
                required
                class="appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500 focus:z-10 sm:text-sm"
                placeholder="Enter your business name"
              />
            </div>

            <!-- Business Address -->
            <div>
              <label for="businessAddress" class="block text-sm font-medium text-gray-700 mb-1">
                Business Address
              </label>
              <textarea
                id="businessAddress"
                v-model="form.businessAddress"
                name="businessAddress"
                rows="2"
                class="appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500 focus:z-10 sm:text-sm"
                placeholder="Enter your business address (optional)"
              ></textarea>
            </div>

            <!-- Business Phone -->
            <div>
              <label for="businessPhone" class="block text-sm font-medium text-gray-700 mb-1">
                Business Phone
              </label>
              <input
                id="businessPhone"
                v-model="form.businessPhone"
                name="businessPhone"
                type="tel"
                class="appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500 focus:z-10 sm:text-sm"
                placeholder="Business phone number (optional)"
              />
            </div>

            <!-- Business Email -->
            <div>
              <label for="businessEmail" class="block text-sm font-medium text-gray-700 mb-1">
                Business Email
              </label>
              <input
                id="businessEmail"
                v-model="form.businessEmail"
                name="businessEmail"
                type="email"
                class="appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500 focus:z-10 sm:text-sm"
                placeholder="Business email (optional)"
              />
            </div>

            <!-- Business Logo -->
            <div>
              <LogoUpload
                v-model="form.businessLogoUrl"
                @error="handleLogoError"
              />
              <p class="mt-1 text-xs text-gray-500">
                Leave empty to use default logo. You can upload a logo later in settings.
              </p>
            </div>

            <!-- Receipt Footer -->
            <div>
              <label for="receiptFooter" class="block text-sm font-medium text-gray-700 mb-1">
                Receipt Footer Text
              </label>
              <input
                id="receiptFooter"
                v-model="form.receiptFooter"
                name="receiptFooter"
                type="text"
                maxlength="500"
                class="appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500 focus:z-10 sm:text-sm"
                placeholder="Thank you for your business!"
              />
              <p class="mt-1 text-xs text-gray-500">
                This text will appear at the bottom of receipts.
              </p>
            </div>
          </div>
        </div>

        <!-- Admin Account Section -->
        <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <h3 class="text-lg font-medium text-gray-900 mb-4 flex items-center">
            <i class="ti ti-user-shield mr-2 text-primary-600"></i>
            Administrator Account
          </h3>
          
          <div class="space-y-4">
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label for="firstName" class="sr-only">First Name</label>
                <input
                  id="firstName"
                  v-model="form.firstName"
                  name="firstName"
                  type="text"
                  required
                  class="appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500 focus:z-10 sm:text-sm"
                  placeholder="First name"
                />
              </div>
              <div>
                <label for="lastName" class="sr-only">Last Name</label>
                <input
                  id="lastName"
                  v-model="form.lastName"
                  name="lastName"
                  type="text"
                  class="appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500 focus:z-10 sm:text-sm"
                  placeholder="Last name (optional)"
                />
              </div>
            </div>

            <div>
              <label for="phone" class="sr-only">Phone Number</label>
              <input
                id="phone"
                v-model="form.phone"
                name="phone"
                type="tel"
                class="appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500 focus:z-10 sm:text-sm"
                placeholder="Phone number (optional)"
              />
            </div>

            <div>
              <label for="username" class="sr-only">Username</label>
              <input
                id="username"
                v-model="form.username"
                name="username"
                type="text"
                required
                class="appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500 focus:z-10 sm:text-sm"
                placeholder="Username"
              />
            </div>

            <div>
              <label for="email" class="sr-only">Email address</label>
              <input
                id="email"
                v-model="form.email"
                name="email"
                type="email"
                autocomplete="email"
                required
                class="appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500 focus:z-10 sm:text-sm"
                placeholder="Email address"
              />
            </div>

            <div>
              <label for="password" class="sr-only">Password</label>
              <input
                id="password"
                v-model="form.password"
                name="password"
                type="password"
                autocomplete="new-password"
                required
                minlength="8"
                class="appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500 focus:z-10 sm:text-sm"
                placeholder="Password (minimum 8 characters)"
              />
            </div>
          </div>
        </div>

        <div>
          <button
            type="submit"
            :disabled="isLoading"
            class="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span v-if="isLoading">Creating...</span>
            <span v-else class="flex items-center">
              <i class="ti ti-check mr-2"></i>
              Complete Setup
            </span>
          </button>
        </div>
      </form>

      <!-- Setup Status -->
      <div v-if="isLoading && !form.username" class="rounded-md bg-blue-50 p-4">
        <div class="flex">
          <div class="flex-shrink-0">
            <svg class="animate-spin h-5 w-5 text-blue-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          </div>
          <div class="ml-3">
            <h3 class="text-sm font-medium text-blue-800">
              Setting up your admin account...
            </h3>
          </div>
        </div>
      </div>

      <!-- Success Message -->
      <div v-if="isComplete" class="rounded-md bg-green-50 p-4">
        <div class="flex">
          <div class="flex-shrink-0">
            <i class="ti ti-check text-green-400 text-xl"></i>
          </div>
          <div class="ml-3">
            <h3 class="text-sm font-medium text-green-800">
              Setup Complete!
            </h3>
            <div class="mt-2 text-sm text-green-700">
              <p>Your admin account has been created successfully!</p>
              <p class="mt-2 font-medium">You will be redirected to the login page.</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Error Message -->
      <div v-if="error" class="rounded-md bg-red-50 p-4">
        <div class="flex">
          <div class="flex-shrink-0">
            <i class="ti ti-alert-circle text-red-400 text-xl"></i>
          </div>
          <div class="ml-3">
            <h3 class="text-sm font-medium text-red-800">
              Setup Error
            </h3>
            <div class="mt-2 text-sm text-red-700">
              {{ error }}
            </div>
          </div>
        </div>
      </div>

      <!-- Action Buttons -->
      <div v-if="!isComplete && !isLoading" class="mt-6">
        <button
          @click="checkSetupStatus"
          class="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
        >
          Check Setup Status
        </button>
      </div>

      <div v-if="isComplete" class="mt-6">
        <router-link
          to="/login"
          class="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 text-center"
        >
          Go to Login
        </router-link>
      </div>
    </div>
    
    <!-- Version Footer -->
    <div class="fixed bottom-0 left-0 right-0 text-center py-4 text-sm text-gray-500">
      Version {{ APP_VERSION }} &bull; {{ BUILD_DATE }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { apiService } from '@/services/api';
import AppLogo from '@/components/AppLogo.vue';
import LogoUpload from '@/components/LogoUpload.vue';
import { APP_VERSION, BUILD_DATE } from '@/constants/version'
import { useBusinessSettingsStore } from '@/stores/businessSettings'

const router = useRouter();
const businessSettingsStore = useBusinessSettingsStore();

const isLoading = ref(false);
const isComplete = ref(false);
const error = ref('');

const form = ref({
  // Business fields
  businessName: '',
  businessAddress: '',
  businessLogoUrl: '',
  businessPhone: '',
  businessEmail: '',
  receiptFooter: 'Thank you for your business!',
  // Admin fields
  firstName: '',
  lastName: '',
  phone: '',
  username: '',
  email: '',
  password: ''
});

const checkSetupStatus = async () => {
  try {
    const response = await apiService.get<{ isSetupComplete: boolean }>('/setup/status');
    
    if (!response) {
      error.value = 'Unable to connect to backend. Please check your connection.';
      return;
    }
    
    if (response.isSetupComplete) {
      isComplete.value = true;
      // Redirect to login after a short delay
      setTimeout(() => {
        router.push('/login');
      }, 2000);
    }
  } catch (err: any) {
    console.error('Setup status check failed:', err);
    error.value = err.response?.data?.message || err.message || 'Failed to check setup status. Please ensure CORS is configured correctly.';
  }
};

const handleLogoError = (message: string) => {
  error.value = message;
};

const createAdmin = async () => {
  try {
    isLoading.value = true;
    error.value = '';
    
    console.log('Creating admin with data:', form.value);
    console.log('Calling endpoint: POST /setup/admin');
    
    const response = await apiService.post('/setup/admin', {
      // Admin fields
      username: form.value.username,
      email: form.value.email,
      password: form.value.password,
      firstName: form.value.firstName,
      lastName: form.value.lastName || undefined,
      phone: form.value.phone || null,
      // Business fields
      businessName: form.value.businessName,
      businessAddress: form.value.businessAddress || undefined,
      businessLogoUrl: form.value.businessLogoUrl || null,
      businessPhone: form.value.businessPhone || undefined,
      businessEmail: form.value.businessEmail || undefined,
      receiptFooter: form.value.receiptFooter || undefined,
    });
    
    console.log('Admin creation response:', response);
    
    if (response) {
      // Immediately update business settings store with new logo
      await businessSettingsStore.fetchBusinessSettings();
      
      isComplete.value = true;
      // Redirect to login after a short delay
      setTimeout(() => {
        router.push('/login');
      }, 3000);
    }
  } catch (err: any) {
    console.error('Admin creation failed:', err);
    console.error('Error response:', err.response);
    error.value = err.response?.data?.message || err.message || 'Failed to create admin account.';
  } finally {
    isLoading.value = false;
  }
};

onMounted(() => {
  checkSetupStatus();
});
</script>
