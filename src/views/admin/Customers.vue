<template>
  <DashboardLayout>
    <template #header>
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold text-gray-900">Customers</h1>
          <p class="mt-1 text-sm text-gray-500">Register and manage shopper accounts.</p>
        </div>
        <button
          @click="showCreateModal = true"
          class="bg-primary-600 text-white hover:bg-primary-700 px-4 py-2 rounded-md text-sm font-medium transition-colors"
        >
          <i class="ti ti-user-plus mr-1"></i> Register Customer
        </button>
      </div>
    </template>

    <div class="p-6">
      <div class="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Created</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100">
            <tr v-if="loading">
              <td colspan="3" class="px-6 py-8 text-center text-sm text-gray-500">Loading customers...</td>
            </tr>
            <tr v-else-if="customers.length === 0">
              <td colspan="3" class="px-6 py-8 text-center text-sm text-gray-500">No customers found.</td>
            </tr>
            <tr v-for="customer in customers" :key="customer.id" class="hover:bg-gray-50">
              <td class="px-6 py-4">
                <p class="text-sm font-medium text-gray-900">{{ customer.username }}</p>
                <p class="text-sm text-gray-500">{{ customer.email }}</p>
              </td>
              <td class="px-6 py-4">
                <span
                  class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                  :class="customer.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'"
                >
                  {{ customer.isActive ? 'Active' : 'Inactive' }}
                </span>
              </td>
              <td class="px-6 py-4 text-sm text-gray-500">{{ formatDate(customer.createdAt) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div v-if="showCreateModal" class="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div class="bg-white w-full max-w-md rounded-xl border border-gray-200 p-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">Register Customer</h2>
        <form class="space-y-3" @submit.prevent="createCustomer">
          <div>
            <label for="customer-username" class="block text-sm text-gray-700 mb-1">Username</label>
            <input id="customer-username" v-model.trim="form.username" required class="w-full border-gray-300 rounded-md" />
          </div>
          <div>
            <label for="customer-email" class="block text-sm text-gray-700 mb-1">Email</label>
            <input id="customer-email" v-model.trim="form.email" type="email" required class="w-full border-gray-300 rounded-md" />
          </div>
          <p class="text-sm text-gray-500">An activation email will be sent to the customer to set their password.</p>
          <p v-if="errorMessage" class="text-sm text-red-600">{{ errorMessage }}</p>
          <div class="flex justify-end gap-2 pt-2">
            <button type="button" @click="closeModal" class="px-4 py-2 border border-gray-300 rounded-md text-sm">Cancel</button>
            <button type="submit" :disabled="submitting" class="px-4 py-2 bg-primary-600 text-white rounded-md text-sm disabled:opacity-60">
              {{ submitting ? 'Creating...' : 'Create Customer' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </DashboardLayout>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import DashboardLayout from '@/layouts/DashboardLayout.vue'
import { usersService } from '@/services/users'
import type { AuthUser } from '@/types/auth.types'

const loading = ref(true)
const submitting = ref(false)
const showCreateModal = ref(false)
const errorMessage = ref('')
const customers = ref<AuthUser[]>([])
const form = ref({ username: '', email: '' })

const loadCustomers = async (): Promise<void> => {
  loading.value = true
  try {
    const response = await usersService.getUsers({ role: 'SHOPPER', limit: 100, page: 1 })
    customers.value = response.data
  } finally {
    loading.value = false
  }
}

const closeModal = (): void => {
  showCreateModal.value = false
  errorMessage.value = ''
  form.value = { username: '', email: '' }
}

const createCustomer = async (): Promise<void> => {
  submitting.value = true
  errorMessage.value = ''
  try {
    await usersService.createCustomer({
      username: form.value.username,
      email: form.value.email,
    })
    closeModal()
    await loadCustomers()
  } catch (error: any) {
    errorMessage.value = error?.response?.data?.message ?? 'Failed to create customer'
  } finally {
    submitting.value = false
  }
}

const formatDate = (value?: string): string => {
  if (!value) return '-'
  return new Date(value).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

onMounted(async () => {
  await loadCustomers()
})
</script>
