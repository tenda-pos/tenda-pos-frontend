<template>
  <div class="min-h-screen bg-gray-50 py-8">
    <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-gray-900">My Profile</h1>
        <p class="mt-2 text-gray-600">Manage your account and marketer application</p>
      </div>

      <!-- Profile Information Card -->
      <div class="bg-white rounded-lg shadow-sm p-6 mb-6">
        <h2 class="text-xl font-semibold mb-4">Profile Information</h2>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">First Name</label>
            <p class="text-gray-900">{{ user?.firstName || 'N/A' }}</p>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
            <p class="text-gray-900">{{ user?.lastName || 'N/A' }}</p>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <p class="text-gray-900">{{ user?.email || 'N/A' }}</p>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Phone</label>
            <p class="text-gray-900">{{ user?.phone || 'N/A' }}</p>
          </div>
        </div>
      </div>

      <!-- Marketer Status Card -->
      <div class="bg-white rounded-lg shadow-sm p-6 mb-6">
        <h2 class="text-xl font-semibold mb-4">Marketer Status</h2>

        <!-- Not Applied -->
        <div v-if="!user?.marketerStatus || user.marketerStatus === 'NONE'" class="text-center py-8">
          <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
          <h3 class="mt-4 text-lg font-medium text-gray-900">Become a Marketer</h3>
          <p class="mt-2 text-gray-600 max-w-md mx-auto">
            Apply to become a marketer and start earning by helping customers shop and managing their orders.
          </p>
          <button
            @click="showApplicationForm = true"
            class="mt-6 px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 font-medium"
          >
            Apply Now
          </button>
        </div>

        <!-- Pending -->
        <div v-else-if="user.marketerStatus === 'PENDING'" class="text-center py-8">
          <div class="inline-flex items-center justify-center w-16 h-16 bg-yellow-100 rounded-full mb-4">
            <svg class="h-8 w-8 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 class="text-lg font-medium text-gray-900">Application Pending</h3>
          <p class="mt-2 text-gray-600">
            Your marketer application is under review. We'll notify you once it's processed.
          </p>
          <div class="mt-4 inline-flex items-center px-4 py-2 bg-yellow-50 border border-yellow-200 rounded-lg">
            <span class="text-sm text-yellow-800">Status: Pending Review</span>
          </div>
        </div>

        <!-- Approved -->
        <div v-else-if="user.marketerStatus === 'APPROVED'" class="text-center py-8">
          <div class="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
            <svg class="h-8 w-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 class="text-lg font-medium text-gray-900">Active Marketer</h3>
          <p class="mt-2 text-gray-600">
            You're an approved marketer! You can now shop for customers and manage their orders.
          </p>
          <div class="mt-6 grid grid-cols-3 gap-4 max-w-2xl mx-auto">
            <div class="bg-gray-50 rounded-lg p-4">
              <div class="text-2xl font-bold text-primary-600">{{ stats.assignedCustomers }}</div>
              <div class="text-sm text-gray-600">Assigned Customers</div>
            </div>
            <div class="bg-gray-50 rounded-lg p-4">
              <div class="text-2xl font-bold text-primary-600">{{ stats.totalOrders }}</div>
              <div class="text-sm text-gray-600">Total Orders</div>
            </div>
            <div class="bg-gray-50 rounded-lg p-4">
              <div class="text-2xl font-bold text-primary-600">{{ formatCurrency(stats.totalSales) }}</div>
              <div class="text-sm text-gray-600">Total Sales</div>
            </div>
          </div>
        </div>

        <!-- Rejected -->
        <div v-else-if="user.marketerStatus === 'REJECTED'" class="text-center py-8">
          <div class="inline-flex items-center justify-center w-16 h-16 bg-red-100 rounded-full mb-4">
            <svg class="h-8 w-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          <h3 class="text-lg font-medium text-gray-900">Application Rejected</h3>
          <p class="mt-2 text-gray-600">
            Unfortunately, your marketer application was not approved at this time.
          </p>
          <button
            @click="showApplicationForm = true"
            class="mt-6 px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 font-medium"
          >
            Reapply
          </button>
        </div>
      </div>

      <!-- My Orders -->
      <div class="bg-white rounded-lg shadow-sm p-6">
        <h2 class="text-xl font-semibold mb-4">My Orders</h2>
        <div v-if="orders.length === 0" class="text-center py-8 text-gray-500">
          <p>No orders yet</p>
        </div>
        <div v-else class="space-y-4">
          <div
            v-for="order in orders"
            :key="order.id"
            class="border rounded-lg p-4 hover:border-primary-300 transition-colors"
          >
            <div class="flex justify-between items-start mb-2">
              <div>
                <h3 class="font-medium">Order #{{ order.id.substring(0, 8).toUpperCase() }}</h3>
                <p class="text-sm text-gray-600">{{ formatDate(order.createdAt) }}</p>
              </div>
              <span
                :class="[
                  'px-3 py-1 rounded-full text-xs font-medium',
                  order.status === 'COMPLETED' ? 'bg-green-100 text-green-800' :
                  order.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-gray-100 text-gray-800'
                ]"
              >
                {{ order.status }}
              </span>
            </div>
            <div class="flex justify-between items-center">
              <p class="text-sm text-gray-600">{{ order.items?.length || 0 }} items</p>
              <p class="font-semibold">{{ formatCurrency(order.totalAmount) }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Marketer Application Modal -->
    <TransitionRoot appear :show="showApplicationForm" as="template">
      <Dialog as="div" @close="showApplicationForm = false" class="relative z-50">
        <TransitionChild
          as="template"
          enter="duration-300 ease-out"
          enter-from="opacity-0"
          enter-to="opacity-100"
          leave="duration-200 ease-in"
          leave-from="opacity-100"
          leave-to="opacity-0"
        >
          <div class="fixed inset-0 bg-black bg-opacity-25" />
        </TransitionChild>

        <div class="fixed inset-0 overflow-y-auto">
          <div class="flex min-h-full items-center justify-center p-4">
            <TransitionChild
              as="template"
              enter="duration-300 ease-out"
              enter-from="opacity-0 scale-95"
              enter-to="opacity-100 scale-100"
              leave="duration-200 ease-in"
              leave-from="opacity-100 scale-100"
              leave-to="opacity-0 scale-95"
            >
              <DialogPanel class="w-full max-w-md transform overflow-hidden rounded-2xl bg-white p-6 text-left align-middle shadow-xl transition-all">
                <DialogTitle as="h3" class="text-lg font-medium leading-6 text-gray-900 mb-4">
                  Apply to Become a Marketer
                </DialogTitle>

                <form @submit.prevent="submitApplication" class="space-y-4">
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">
                      Why do you want to become a marketer?
                    </label>
                    <textarea
                      v-model="applicationForm.reason"
                      required
                      rows="4"
                      class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      placeholder="Tell us about your motivation and experience..."
                    ></textarea>
                  </div>

                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">
                      Do you have sales or customer service experience?
                    </label>
                    <select
                      v-model="applicationForm.hasExperience"
                      required
                      class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    >
                      <option value="">Select an option</option>
                      <option value="yes">Yes</option>
                      <option value="no">No</option>
                    </select>
                  </div>

                  <div v-if="applicationForm.hasExperience === 'yes'">
                    <label class="block text-sm font-medium text-gray-700 mb-1">
                      Please describe your experience
                    </label>
                    <textarea
                      v-model="applicationForm.experienceDetails"
                      rows="3"
                      class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      placeholder="Describe your relevant experience..."
                    ></textarea>
                  </div>

                  <div v-if="errorMessage" class="p-3 bg-red-50 border border-red-200 rounded-lg">
                    <p class="text-sm text-red-600">{{ errorMessage }}</p>
                  </div>

                  <div class="flex gap-3 mt-6">
                    <button
                      type="button"
                      @click="showApplicationForm = false"
                      class="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                      :disabled="submitting"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      class="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50"
                      :disabled="submitting"
                    >
                      {{ submitting ? 'Submitting...' : 'Submit Application' }}
                    </button>
                  </div>
                </form>
              </DialogPanel>
            </TransitionChild>
          </div>
        </div>
      </Dialog>
    </TransitionRoot>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { TransitionRoot, TransitionChild, Dialog, DialogPanel, DialogTitle } from '@headlessui/vue'
import { useAuthStore } from '@/stores/auth'
import apiService from '@/services/apiService'

const authStore = useAuthStore()
const user = ref<any>(null)
const orders = ref<any[]>([])
const stats = ref({
  assignedCustomers: 0,
  totalOrders: 0,
  totalSales: 0
})

const showApplicationForm = ref(false)
const applicationForm = ref({
  reason: '',
  hasExperience: '',
  experienceDetails: ''
})

const submitting = ref(false)
const errorMessage = ref('')

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(amount)
}

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

const fetchProfile = async () => {
  try {
    const response = await apiService.get('/users/profile')
    user.value = response
  } catch (error) {
    console.error('Error fetching profile:', error)
  }
}

const fetchOrders = async () => {
  try {
    const response = await apiService.get('/orders/my-orders')
    orders.value = response
  } catch (error) {
    console.error('Error fetching orders:', error)
  }
}

const fetchMarketerStats = async () => {
  if (user.value?.marketerStatus === 'APPROVED') {
    try {
      const response = await apiService.get('/marketers/stats')
      stats.value = response
    } catch (error) {
      console.error('Error fetching marketer stats:', error)
    }
  }
}

const submitApplication = async () => {
  submitting.value = true
  errorMessage.value = ''

  try {
    await apiService.post('/marketers/apply', {
      reason: applicationForm.value.reason,
      hasExperience: applicationForm.value.hasExperience === 'yes',
      experienceDetails: applicationForm.value.experienceDetails
    })

    showApplicationForm.value = false
    applicationForm.value = {
      reason: '',
      hasExperience: '',
      experienceDetails: ''
    }

    // Refresh profile to show updated status
    await fetchProfile()
  } catch (error: any) {
    errorMessage.value = error.response?.data?.message || 'Failed to submit application'
  } finally {
    submitting.value = false
  }
}

onMounted(async () => {
  await fetchProfile()
  await fetchOrders()
  await fetchMarketerStats()
})
</script>
