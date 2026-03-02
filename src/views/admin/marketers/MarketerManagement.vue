<template>
  <div class="p-6">
    <div class="mb-6">
      <h1 class="text-2xl font-bold text-gray-900">Marketer Management</h1>
      <p class="mt-1 text-sm text-gray-600">Manage marketer applications and customer assignments</p>
    </div>

    <!-- Tabs -->
    <div class="border-b border-gray-200 mb-6">
      <nav class="-mb-px flex space-x-8">
        <button
          @click="activeTab = 'applications'"
          :class="[
            'py-4 px-1 border-b-2 font-medium text-sm',
            activeTab === 'applications'
              ? 'border-primary-500 text-primary-600'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
          ]"
        >
          Applications
          <span v-if="pendingCount > 0" class="ml-2 bg-yellow-100 text-yellow-800 py-0.5 px-2 rounded-full text-xs">
            {{ pendingCount }}
          </span>
        </button>
        <button
          @click="activeTab = 'active'"
          :class="[
            'py-4 px-1 border-b-2 font-medium text-sm',
            activeTab === 'active'
              ? 'border-primary-500 text-primary-600'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
          ]"
        >
          Active Marketers
        </button>
        <button
          @click="activeTab = 'assignments'"
          :class="[
            'py-4 px-1 border-b-2 font-medium text-sm',
            activeTab === 'assignments'
              ? 'border-primary-500 text-primary-600'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
          ]"
        >
          Customer Assignments
        </button>
      </nav>
    </div>

    <!-- Applications Tab -->
    <div v-if="activeTab === 'applications'">
      <div v-if="loading" class="text-center py-12">
        <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>

      <div v-else-if="applications.length === 0" class="text-center py-12 bg-white rounded-lg">
        <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        <p class="mt-2 text-gray-500">No pending applications</p>
      </div>

      <div v-else class="space-y-4">
        <div
          v-for="application in applications"
          :key="application.id"
          class="bg-white rounded-lg shadow-sm p-6"
        >
          <div class="flex justify-between items-start mb-4">
            <div>
              <h3 class="text-lg font-medium text-gray-900">
                {{ application.firstName }} {{ application.lastName }}
              </h3>
              <p class="text-sm text-gray-600">{{ application.email }}</p>
              <p class="text-sm text-gray-600">{{ application.phone }}</p>
            </div>
            <span
              :class="[
                'px-3 py-1 rounded-full text-xs font-medium',
                application.marketerStatus === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                application.marketerStatus === 'APPROVED' ? 'bg-green-100 text-green-800' :
                'bg-red-100 text-red-800'
              ]"
            >
              {{ application.marketerStatus }}
            </span>
          </div>

          <div class="mb-4">
            <h4 class="text-sm font-medium text-gray-700 mb-2">Application Details</h4>
            <div class="bg-gray-50 rounded-lg p-4">
              <p class="text-sm text-gray-700 whitespace-pre-wrap">{{ application.marketerApplicationReason || 'No reason provided' }}</p>
            </div>
          </div>

          <div class="flex gap-3">
            <button
              @click="approveApplication(application.id)"
              :disabled="processing"
              class="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
            >
              Approve
            </button>
            <button
              @click="rejectApplication(application.id)"
              :disabled="processing"
              class="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
            >
              Reject
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Active Marketers Tab -->
    <div v-if="activeTab === 'active'">
      <div v-if="loading" class="text-center py-12">
        <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>

      <div v-else-if="activeMarketers.length === 0" class="text-center py-12 bg-white rounded-lg">
        <p class="text-gray-500">No active marketers</p>
      </div>

      <div v-else class="bg-white rounded-lg shadow-sm overflow-hidden">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Marketer
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Contact
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Assigned Customers
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Total Orders
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr v-for="marketer in activeMarketers" :key="marketer.id">
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm font-medium text-gray-900">
                  {{ marketer.firstName }} {{ marketer.lastName }}
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm text-gray-600">{{ marketer.email }}</div>
                <div class="text-sm text-gray-600">{{ marketer.phone }}</div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                {{ marketer._count?.assignedCustomers || 0 }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                {{ marketer._count?.marketerOrders || 0 }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm">
                <button
                  @click="deactivateMarketer(marketer.id)"
                  class="text-red-600 hover:text-red-900"
                >
                  Deactivate
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Assignments Tab -->
    <div v-if="activeTab === 'assignments'">
      <div class="mb-4">
        <button
          @click="showAssignmentModal = true"
          class="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
        >
          New Assignment
        </button>
      </div>

      <div v-if="loading" class="text-center py-12">
        <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>

      <div v-else-if="assignments.length === 0" class="text-center py-12 bg-white rounded-lg">
        <p class="text-gray-500">No customer assignments</p>
      </div>

      <div v-else class="bg-white rounded-lg shadow-sm overflow-hidden">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Customer
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Marketer
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Assigned Date
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr v-for="assignment in assignments" :key="assignment.id">
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm font-medium text-gray-900">
                  {{ assignment.customer?.firstName }} {{ assignment.customer?.lastName }}
                </div>
                <div class="text-sm text-gray-600">{{ assignment.customer?.email }}</div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm text-gray-900">
                  {{ assignment.marketer?.firstName }} {{ assignment.marketer?.lastName }}
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                {{ formatDate(assignment.createdAt) }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm">
                <button
                  @click="removeAssignment(assignment.id)"
                  class="text-red-600 hover:text-red-900"
                >
                  Remove
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Assignment Modal -->
    <TransitionRoot appear :show="showAssignmentModal" as="template">
      <Dialog as="div" @close="showAssignmentModal = false" class="relative z-50">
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
                  Assign Customer to Marketer
                </DialogTitle>

                <form @submit.prevent="createAssignment" class="space-y-4">
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">Customer</label>
                    <select
                      v-model="assignmentForm.customerId"
                      required
                      class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    >
                      <option value="">Select customer</option>
                      <option v-for="customer in customers" :key="customer.id" :value="customer.id">
                        {{ customer.firstName }} {{ customer.lastName }} ({{ customer.email }})
                      </option>
                    </select>
                  </div>

                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">Marketer</label>
                    <select
                      v-model="assignmentForm.marketerId"
                      required
                      class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    >
                      <option value="">Select marketer</option>
                      <option v-for="marketer in activeMarketers" :key="marketer.id" :value="marketer.id">
                        {{ marketer.firstName }} {{ marketer.lastName }}
                      </option>
                    </select>
                  </div>

                  <div class="flex gap-3 mt-6">
                    <button
                      type="button"
                      @click="showAssignmentModal = false"
                      class="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      class="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
                      :disabled="processing"
                    >
                      Assign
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
import { ref, onMounted, computed } from 'vue'
import { TransitionRoot, TransitionChild, Dialog, DialogPanel, DialogTitle } from '@headlessui/vue'
import apiService from '@/services/apiService'

const activeTab = ref<'applications' | 'active' | 'assignments'>('applications')
const loading = ref(false)
const processing = ref(false)

const applications = ref<any[]>([])
const activeMarketers = ref<any[]>([])
const assignments = ref<any[]>([])
const customers = ref<any[]>([])

const showAssignmentModal = ref(false)
const assignmentForm = ref({
  customerId: '',
  marketerId: ''
})

const pendingCount = computed(() => {
  return applications.value.filter(app => app.marketerStatus === 'PENDING').length
})

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

const fetchApplications = async () => {
  loading.value = true
  try {
    const response = await apiService.get('/marketers/applications')
    applications.value = response
  } catch (error) {
    console.error('Error fetching applications:', error)
  } finally {
    loading.value = false
  }
}

const fetchActiveMarketers = async () => {
  loading.value = true
  try {
    const response = await apiService.get('/marketers/active')
    activeMarketers.value = response
  } catch (error) {
    console.error('Error fetching active marketers:', error)
  } finally {
    loading.value = false
  }
}

const fetchAssignments = async () => {
  loading.value = true
  try {
    const response = await apiService.get('/marketers/assignments')
    assignments.value = response
  } catch (error) {
    console.error('Error fetching assignments:', error)
  } finally {
    loading.value = false
  }
}

const fetchCustomers = async () => {
  try {
    const response = await apiService.get('/users?role=SHOPPER')
    customers.value = response
  } catch (error) {
    console.error('Error fetching customers:', error)
  }
}

const approveApplication = async (userId: string) => {
  processing.value = true
  try {
    await apiService.post(`/marketers/${userId}/approve`)
    await fetchApplications()
  } catch (error) {
    console.error('Error approving application:', error)
  } finally {
    processing.value = false
  }
}

const rejectApplication = async (userId: string) => {
  processing.value = true
  try {
    await apiService.post(`/marketers/${userId}/reject`)
    await fetchApplications()
  } catch (error) {
    console.error('Error rejecting application:', error)
  } finally {
    processing.value = false
  }
}

const deactivateMarketer = async (userId: string) => {
  if (!confirm('Are you sure you want to deactivate this marketer?')) return

  processing.value = true
  try {
    await apiService.post(`/marketers/${userId}/deactivate`)
    await fetchActiveMarketers()
  } catch (error) {
    console.error('Error deactivating marketer:', error)
  } finally {
    processing.value = false
  }
}

const createAssignment = async () => {
  processing.value = true
  try {
    await apiService.post('/marketers/assignments', assignmentForm.value)
    showAssignmentModal.value = false
    assignmentForm.value = { customerId: '', marketerId: '' }
    await fetchAssignments()
  } catch (error) {
    console.error('Error creating assignment:', error)
  } finally {
    processing.value = false
  }
}

const removeAssignment = async (assignmentId: string) => {
  if (!confirm('Are you sure you want to remove this assignment?')) return

  processing.value = true
  try {
    await apiService.delete(`/marketers/assignments/${assignmentId}`)
    await fetchAssignments()
  } catch (error) {
    console.error('Error removing assignment:', error)
  } finally {
    processing.value = false
  }
}

onMounted(async () => {
  await fetchApplications()
  await fetchActiveMarketers()
  await fetchCustomers()
})
</script>
