<template>
  <DashboardLayout>
    <template #header>
      <div class="flex items-center gap-4">
        <router-link to="/admin/users" class="p-2 rounded-md hover:bg-gray-100 text-gray-500 hover:text-gray-900 transition-colors">
          <i class="ti ti-arrow-left text-xl"></i>
        </router-link>
        <div>
          <h1 class="text-2xl font-bold text-gray-900">{{ isEditing ? 'Edit User' : 'Create User' }}</h1>
          <p class="mt-1 text-sm text-gray-500">
            {{ isEditing ? 'Update existing user details and permissions.' : 'Add a new member to your team.' }}
          </p>
        </div>
      </div>
    </template>

    <div class="max-w-3xl mx-auto py-6">
      <form @submit.prevent="submitForm" class="bg-white shadow-sm border border-gray-200 rounded-xl overflow-hidden">
        <div class="p-6 space-y-6">
          <div v-if="error" class="bg-red-50 text-red-700 p-4 rounded-md text-sm border border-red-200 flex items-start gap-3">
            <i class="ti ti-alert-triangle text-xl"></i>
            <div>
              <h3 class="font-medium">Error saving user</h3>
              <p>{{ error }}</p>
            </div>
          </div>

          <!-- Basic Info -->
          <div>
            <h3 class="text-lg font-medium text-gray-900 border-b pb-2 mb-4">Basic Information</h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label for="firstName" class="block text-sm font-medium text-gray-700 mb-1">First Name *</label>
                <input
                  id="firstName"
                  v-model="form.firstName"
                  type="text"
                  required
                  :disabled="loading"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500 disabled:bg-gray-100 disabled:text-gray-500"
                  placeholder="e.g. John"
                >
              </div>

              <div>
                <label for="lastName" class="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
                <input
                  id="lastName"
                  v-model="form.lastName"
                  type="text"
                  :disabled="loading"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500 disabled:bg-gray-100 disabled:text-gray-500"
                  placeholder="e.g. Doe (optional)"
                >
              </div>

              <div>
                <label for="username" class="block text-sm font-medium text-gray-700 mb-1">Username *</label>
                <input
                  id="username"
                  v-model="form.username"
                  type="text"
                  required
                  :disabled="loading"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500 disabled:bg-gray-100 disabled:text-gray-500"
                  placeholder="e.g. jsmith"
                >
              </div>
              
              <div>
                <label for="email" class="block text-sm font-medium text-gray-700 mb-1">Email Address *</label>
                <input
                  id="email"
                  v-model="form.email"
                  type="email"
                  required
                  :disabled="loading"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500 disabled:bg-gray-100 disabled:text-gray-500"
                  placeholder="e.g. jsmith@example.com"
                >
              </div>

              <div>
                <label for="phone" class="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                <input
                  id="phone"
                  v-model="form.phone"
                  type="tel"
                  :disabled="loading"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500 disabled:bg-gray-100 disabled:text-gray-500"
                  placeholder="e.g. +250788123456 (optional)"
                >
              </div>
            </div>
          </div>

          <!-- Role & Permissions -->
          <div>
            <h3 class="text-lg font-medium text-gray-900 border-b pb-2 mb-4">Role & Access</h3>
            <div class="space-y-4">
              <div>
                <label for="role" class="block text-sm font-medium text-gray-700 mb-1">User Role *</label>
                <p v-if="isSoleAdminEditingSelf" class="text-xs text-amber-700 mb-2">
                  You are currently the only admin. Create another admin before changing your own role.
                </p>
                <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mt-2">
                  <label class="relative flex cursor-pointer rounded-lg border bg-white p-4 shadow-sm focus:outline-none" :class="form.role === 'CASHIER' ? 'border-primary-500 ring-1 ring-primary-500' : 'border-gray-300'">
                    <input type="radio" v-model="form.role" value="CASHIER" class="sr-only" :disabled="loading || isSoleAdminEditingSelf">
                    <span class="flex flex-1">
                      <span class="flex flex-col">
                        <span class="block text-sm font-medium text-gray-900">Cashier</span>
                        <span class="mt-1 flex items-center text-sm text-gray-500">Access to POS register and basic orders.</span>
                      </span>
                    </span>
                    <i class="ti ti-calculator text-2xl" :class="form.role === 'CASHIER' ? 'text-primary-600' : 'text-gray-400'"></i>
                  </label>

                  <label class="relative flex cursor-pointer rounded-lg border bg-white p-4 shadow-sm focus:outline-none" :class="form.role === 'ADMIN' ? 'border-purple-500 ring-1 ring-purple-500' : 'border-gray-300'">
                    <input type="radio" v-model="form.role" value="ADMIN" class="sr-only" :disabled="loading">
                    <span class="flex flex-1">
                      <span class="flex flex-col">
                        <span class="block text-sm font-medium text-gray-900">Admin</span>
                        <span class="mt-1 flex items-center text-sm text-gray-500">Full system access and management.</span>
                      </span>
                    </span>
                    <i class="ti ti-shield-check text-2xl" :class="form.role === 'ADMIN' ? 'text-purple-600' : 'text-gray-400'"></i>
                  </label>

                  <label class="relative flex cursor-pointer rounded-lg border bg-white p-4 shadow-sm focus:outline-none" :class="form.role === 'SHOPPER' ? 'border-emerald-500 ring-1 ring-emerald-500' : 'border-gray-300'">
                    <input type="radio" v-model="form.role" value="SHOPPER" class="sr-only" :disabled="loading || isSoleAdminEditingSelf">
                    <span class="flex flex-1">
                      <span class="flex flex-col">
                        <span class="block text-sm font-medium text-gray-900">Shopper</span>
                        <span class="mt-1 flex items-center text-sm text-gray-500">Customer account for self-service.</span>
                      </span>
                    </span>
                    <i class="ti ti-shopping-cart text-2xl" :class="form.role === 'SHOPPER' ? 'text-emerald-600' : 'text-gray-400'"></i>
                  </label>
                </div>
              </div>
            </div>
          </div>

          <!-- Security (Create Only) -->
          <div v-if="!isEditing">
            <h3 class="text-lg font-medium text-gray-900 border-b pb-2 mb-4">Security</h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label for="password" class="block text-sm font-medium text-gray-700 mb-1">Temporary Password *</label>
                <div class="relative">
                  <input
                    id="password"
                    v-model="form.password"
                    :type="showPassword ? 'text' : 'password'"
                    required
                    :disabled="loading"
                    class="w-full pl-3 pr-10 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500 disabled:bg-gray-100 disabled:text-gray-500"
                  >
                  <button type="button" @click="showPassword = !showPassword" class="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600">
                    <i :class="showPassword ? 'ti ti-eye-off' : 'ti ti-eye'"></i>
                  </button>
                </div>
                <p class="mt-1 text-xs text-gray-500">Min 8 chars, 1 uppercase, 1 number.</p>
              </div>
            </div>
          </div>
        </div>

        <div class="px-6 py-4 bg-gray-50 border-t border-gray-200 flex items-center justify-end gap-3">
          <router-link to="/admin/users" class="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-md transition-colors">
            Cancel
          </router-link>
          <button type="submit" :disabled="loading" class="bg-primary-600 text-white hover:bg-primary-700 px-6 py-2 rounded-md text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center">
            <i v-if="loading" class="ti ti-loader animate-spin mr-2"></i>
            {{ isEditing ? 'Save Changes' : 'Create User' }}
          </button>
        </div>
      </form>
    </div>
  </DashboardLayout>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import DashboardLayout from '@/layouts/DashboardLayout.vue'
import { usersService } from '@/services/users'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()
const isEditing = computed(() => route.name === 'admin-users-edit')
const loading = ref(false)
const error = ref('')
const showPassword = ref(false)
const adminCount = ref(0)

const form = ref({
  firstName: '',
  lastName: '',
  phone: '',
  username: '',
  email: '',
  role: 'CASHIER' as 'ADMIN' | 'CASHIER' | 'SHOPPER',
  password: '',
})

const isEditingOwnAccount = computed(() => {
  return isEditing.value && authStore.user?.id === (route.params.id as string)
})

const isSoleAdminEditingSelf = computed(() => {
  return isEditingOwnAccount.value && form.value.role === 'ADMIN' && adminCount.value <= 1
})

onMounted(async () => {
  try {
    const stats = await usersService.getUserStats()
    adminCount.value = stats.byRole.ADMIN || 0
  } catch {
    adminCount.value = 0
  }

  if (isEditing.value) {
    try {
      loading.value = true
      const id = route.params.id as string
      const user = await usersService.getUser(id)
      form.value = {
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        phone: user.phone || '',
        username: user.username,
        email: user.email,
        role: user.role,
        password: '' // Password intentionally left blank for edit
      }
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Failed to load user details'
    } finally {
      loading.value = false
    }
  }
})

const submitForm = async () => {
  try {
    loading.value = true
    error.value = ''
    
    if (isEditing.value) {
      const id = route.params.id as string
      const updateData = {
        firstName: form.value.firstName,
        lastName: form.value.lastName || null,
        phone: form.value.phone || null,
        username: form.value.username,
        email: form.value.email,
        role: form.value.role
      }
      await usersService.updateUser(id, updateData)
    } else {
      await usersService.createUser({
        firstName: form.value.firstName,
        lastName: form.value.lastName || undefined,
        phone: form.value.phone || null,
        username: form.value.username,
        email: form.value.email,
        role: form.value.role,
        password: form.value.password
      })
    }
    
    router.push('/admin/users')
  } catch (err: any) {
    error.value = err.response?.data?.message || 'An unexpected error occurred'
  } finally {
    loading.value = false
  }
}
</script>
