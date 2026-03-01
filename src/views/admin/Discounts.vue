<template>
  <DashboardLayout>
    <template #header>
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold text-gray-900">Discounts</h1>
          <p class="mt-1 text-sm text-gray-500">Create and manage promo discounts for checkout.</p>
        </div>
        <div class="flex gap-2">
          <button
            @click="showCleanupModal = true"
            class="bg-amber-600 text-white hover:bg-amber-700 px-4 py-2 rounded-md text-sm font-medium"
          >
            <i class="ti ti-trash mr-1"></i> Cleanup Expired
          </button>
          <button @click="showCreateModal = true" class="bg-primary-600 text-white hover:bg-primary-700 px-4 py-2 rounded-md text-sm font-medium">
            <i class="ti ti-plus mr-1"></i> New Discount
          </button>
        </div>
      </div>
    </template>

    <div class="p-6">
      <div class="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Code</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Value</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Period</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100">
            <tr v-if="loading">
              <td colspan="7" class="px-6 py-8 text-center text-sm text-gray-500">Loading discounts...</td>
            </tr>
            <tr v-else-if="discounts.length === 0">
              <td colspan="7" class="px-6 py-8 text-center text-sm text-gray-500">No discounts yet.</td>
            </tr>
            <tr v-for="discount in discounts" :key="discount.id" class="hover:bg-gray-50">
              <td class="px-6 py-4 text-sm font-medium text-gray-900">{{ discount.name }}</td>
              <td class="px-6 py-4 text-sm text-gray-700 font-mono">{{ discount.code }}</td>
              <td class="px-6 py-4 text-sm text-gray-700">{{ discount.type }}</td>
              <td class="px-6 py-4 text-sm text-gray-700">{{ discount.type === 'PERCENTAGE' ? `${discount.value}%` : formatCurrency(discount.value) }}</td>
              <td class="px-6 py-4 text-sm text-gray-700">
                <div v-if="discount.startsAt || discount.endsAt">
                  <div v-if="discount.startsAt">From: {{ formatDateTime(discount.startsAt) }}</div>
                  <div v-if="discount.endsAt">Until: {{ formatDateTime(discount.endsAt) }}</div>
                </div>
                <span v-else class="text-gray-400">No expiry</span>
              </td>
              <td class="px-6 py-4">
                <span
                  class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                  :class="getStatusClass(discount)"
                >
                  {{ getStatusLabel(discount) }}
                </span>
              </td>
              <td class="px-6 py-4 text-right">
                <button
                  @click="editDiscount(discount)"
                  class="text-sm text-primary-600 hover:text-primary-700 mr-3"
                >
                  Edit
                </button>
                <button @click="remove(discount.id)" class="text-sm text-red-600 hover:text-red-700">Delete</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div v-if="showCreateModal" class="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div class="bg-white w-full max-w-md rounded-xl border border-gray-200 p-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">Create Discount</h2>
        <form class="space-y-3" @submit.prevent="createDiscount">
          <div>
            <label for="discount-name" class="block text-sm text-gray-700 mb-1">Name</label>
            <input id="discount-name" v-model.trim="form.name" required class="w-full border-gray-300 rounded-md" />
          </div>
          <div>
            <label for="discount-code" class="block text-sm text-gray-700 mb-1">Code</label>
            <input id="discount-code" v-model.trim="form.code" required class="w-full border-gray-300 rounded-md uppercase" />
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label for="discount-type" class="block text-sm text-gray-700 mb-1">Type</label>
              <select id="discount-type" v-model="form.type" class="w-full border-gray-300 rounded-md">
                <option value="PERCENTAGE">Percentage</option>
                <option value="FIXED">Fixed</option>
              </select>
            </div>
            <div>
              <label for="discount-value" class="block text-sm text-gray-700 mb-1">Value</label>
              <input id="discount-value" v-model.number="form.value" type="number" min="0.01" step="0.01" required class="w-full border-gray-300 rounded-md" />
            </div>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label for="discount-starts" class="block text-sm text-gray-700 mb-1">Start Date (Optional)</label>
              <input
                id="discount-starts"
                v-model="form.startsAt"
                type="datetime-local"
                class="w-full border-gray-300 rounded-md"
              />
            </div>
            <div>
              <label for="discount-ends" class="block text-sm text-gray-700 mb-1">Expiry Date (Optional)</label>
              <input
                id="discount-ends"
                v-model="form.endsAt"
                type="datetime-local"
                class="w-full border-gray-300 rounded-md"
              />
            </div>
          </div>
          <p v-if="errorMessage" class="text-sm text-red-600">{{ errorMessage }}</p>
          <div class="flex justify-end gap-2 pt-2">
            <button type="button" @click="closeModal" class="px-4 py-2 border border-gray-300 rounded-md text-sm">Cancel</button>
            <button type="submit" :disabled="submitting" class="px-4 py-2 bg-primary-600 text-white rounded-md text-sm disabled:opacity-60">
              {{ submitting ? 'Creating...' : 'Create' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Edit Modal -->
    <div v-if="showEditModal" class="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div class="bg-white w-full max-w-md rounded-xl border border-gray-200 p-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">Edit Discount</h2>
        <form class="space-y-3" @submit.prevent="updateDiscount">
          <div>
            <label for="edit-name" class="block text-sm text-gray-700 mb-1">Name</label>
            <input id="edit-name" v-model.trim="editForm.name" required class="w-full border-gray-300 rounded-md" />
          </div>
          <div>
            <label for="edit-code" class="block text-sm text-gray-700 mb-1">Code</label>
            <input id="edit-code" v-model.trim="editForm.code" required class="w-full border-gray-300 rounded-md uppercase" />
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label for="edit-type" class="block text-sm text-gray-700 mb-1">Type</label>
              <select id="edit-type" v-model="editForm.type" class="w-full border-gray-300 rounded-md">
                <option value="PERCENTAGE">Percentage</option>
                <option value="FIXED">Fixed</option>
              </select>
            </div>
            <div>
              <label for="edit-value" class="block text-sm text-gray-700 mb-1">Value</label>
              <input id="edit-value" v-model.number="editForm.value" type="number" min="0.01" step="0.01" required class="w-full border-gray-300 rounded-md" />
            </div>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label for="edit-starts" class="block text-sm text-gray-700 mb-1">Start Date</label>
              <input
                id="edit-starts"
                v-model="editForm.startsAt"
                type="datetime-local"
                class="w-full border-gray-300 rounded-md"
              />
            </div>
            <div>
              <label for="edit-ends" class="block text-sm text-gray-700 mb-1">Expiry Date</label>
              <input
                id="edit-ends"
                v-model="editForm.endsAt"
                type="datetime-local"
                class="w-full border-gray-300 rounded-md"
              />
            </div>
          </div>
          <div class="flex items-center gap-2">
            <input id="edit-active" v-model="editForm.active" type="checkbox" class="rounded border-gray-300" />
            <label for="edit-active" class="text-sm text-gray-700">Active</label>
          </div>
          <p v-if="editErrorMessage" class="text-sm text-red-600">{{ editErrorMessage }}</p>
          <div class="flex justify-end gap-2 pt-2">
            <button type="button" @click="closeEditModal" class="px-4 py-2 border border-gray-300 rounded-md text-sm">Cancel</button>
            <button type="submit" :disabled="editSubmitting" class="px-4 py-2 bg-primary-600 text-white rounded-md text-sm disabled:opacity-60">
              {{ editSubmitting ? 'Saving...' : 'Save Changes' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Cleanup Confirmation Modal -->
    <div v-if="showCleanupModal" class="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div class="bg-white w-full max-w-md rounded-xl border border-gray-200 p-6">
        <div class="flex items-center gap-3 mb-4">
          <div class="p-2 bg-amber-100 rounded-full">
            <i class="ti ti-alert-triangle text-amber-600 text-xl"></i>
          </div>
          <h2 class="text-lg font-semibold text-gray-900">Cleanup Expired Discounts</h2>
        </div>
        <p class="text-gray-600 mb-6">
          This will permanently delete all expired discounts. This action cannot be undone.
        </p>
        <div class="flex justify-end gap-3">
          <button @click="showCleanupModal = false" class="px-4 py-2 border border-gray-300 rounded-md text-sm">Cancel</button>
          <button
            @click="confirmCleanup"
            :disabled="cleanupSubmitting"
            class="px-4 py-2 bg-red-600 text-white rounded-md text-sm hover:bg-red-700 disabled:opacity-60"
          >
            {{ cleanupSubmitting ? 'Cleaning up...' : 'Delete Expired' }}
          </button>
        </div>
      </div>
    </div>

    <ToastContainer />
  </DashboardLayout>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import DashboardLayout from '@/layouts/DashboardLayout.vue'
import ToastContainer from '@/components/ToastContainer.vue'
import { discountsService, type Discount } from '@/services/discounts'
import { useCurrency } from '@/composables/useCurrency'
import { useToast } from '@/composables/useToast'

const { formatCurrency } = useCurrency()
const { success, error: showError, warning, info } = useToast()

const loading = ref(true)
const submitting = ref(false)
const editSubmitting = ref(false)
const showCreateModal = ref(false)
const showEditModal = ref(false)
const showCleanupModal = ref(false)
const cleanupSubmitting = ref(false)
const errorMessage = ref('')
const editErrorMessage = ref('')
const discounts = ref<Discount[]>([])
const selectedDiscount = ref<Discount | null>(null)

const form = ref({
  name: '',
  code: '',
  type: 'PERCENTAGE' as 'PERCENTAGE' | 'FIXED',
  value: 0,
  startsAt: '',
  endsAt: '',
})

const editForm = ref({
  name: '',
  code: '',
  type: 'PERCENTAGE' as 'PERCENTAGE' | 'FIXED',
  value: 0,
  active: true,
  startsAt: '',
  endsAt: '',
})

const loadDiscounts = async (): Promise<void> => {
  loading.value = true
  try {
    discounts.value = await discountsService.getDiscounts()
  } finally {
    loading.value = false
  }
}

const closeModal = (): void => {
  showCreateModal.value = false
  errorMessage.value = ''
  form.value = { name: '', code: '', type: 'PERCENTAGE', value: 0, startsAt: '', endsAt: '' }
}

const closeEditModal = (): void => {
  showEditModal.value = false
  editErrorMessage.value = ''
  selectedDiscount.value = null
  editForm.value = { name: '', code: '', type: 'PERCENTAGE', value: 0, active: true, startsAt: '', endsAt: '' }
}

const createDiscount = async (): Promise<void> => {
  const dateError = validateDates(form.value.startsAt, form.value.endsAt)
  if (dateError) {
    errorMessage.value = dateError
    return
  }

  submitting.value = true
  errorMessage.value = ''
  try {
    await discountsService.createDiscount({
      name: form.value.name,
      code: form.value.code,
      type: form.value.type,
      value: form.value.value,
      startsAt: form.value.startsAt || undefined,
      endsAt: form.value.endsAt || undefined,
    })
    success('Discount created successfully')
    closeModal()
    await loadDiscounts()
  } catch (err: any) {
    errorMessage.value = err?.response?.data?.message ?? 'Failed to create discount'
  } finally {
    submitting.value = false
  }
}

const editDiscount = (discount: Discount): void => {
  selectedDiscount.value = discount
  editForm.value = {
    name: discount.name,
    code: discount.code,
    type: discount.type,
    value: discount.value,
    active: discount.active,
    startsAt: discount.startsAt ? discount.startsAt.slice(0, 16) : '',
    endsAt: discount.endsAt ? discount.endsAt.slice(0, 16) : '',
  }
  showEditModal.value = true
}

const updateDiscount = async (): Promise<void> => {
  if (!selectedDiscount.value) return

  const dateError = validateDates(editForm.value.startsAt, editForm.value.endsAt)
  if (dateError) {
    editErrorMessage.value = dateError
    return
  }

  editSubmitting.value = true
  editErrorMessage.value = ''
  try {
    await discountsService.updateDiscount(selectedDiscount.value.id, {
      name: editForm.value.name,
      code: editForm.value.code,
      type: editForm.value.type,
      value: editForm.value.value,
      active: editForm.value.active,
      startsAt: editForm.value.startsAt || undefined,
      endsAt: editForm.value.endsAt || undefined,
    })
    success('Discount updated successfully')
    closeEditModal()
    await loadDiscounts()
  } catch (err: any) {
    editErrorMessage.value = err?.response?.data?.message ?? 'Failed to update discount'
  } finally {
    editSubmitting.value = false
  }
}

const remove = async (id: string): Promise<void> => {
  warning('Deleting discount...')
  try {
    await discountsService.deleteDiscount(id)
    success('Discount deleted successfully')
    await loadDiscounts()
  } catch (err: any) {
    showError(err?.response?.data?.message ?? 'Failed to delete discount')
  }
}

const confirmCleanup = async (): Promise<void> => {
  cleanupSubmitting.value = true
  try {
    const result = await discountsService.cleanupExpired()
    if (result.deleted > 0) {
      success(`Removed ${result.deleted} expired discount(s)`)
    } else {
      info('No expired discounts to clean up')
    }
    showCleanupModal.value = false
    await loadDiscounts()
  } catch (err: any) {
    showError(err?.response?.data?.message ?? 'Failed to cleanup expired discounts')
  } finally {
    cleanupSubmitting.value = false
  }
}

const validateDates = (startsAt: string, endsAt: string): string | null => {
  if (!startsAt && !endsAt) return null

  if (startsAt && endsAt) {
    const start = new Date(startsAt)
    const end = new Date(endsAt)

    if (Number.isNaN(start.getTime())) {
      return 'Invalid start date'
    }
    if (Number.isNaN(end.getTime())) {
      return 'Invalid end date'
    }
    if (start > end) {
      return 'Start date cannot be after end date'
    }
  }

  return null
}

const formatDateTime = (value: string): string => {
  return new Date(value).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const getStatusLabel = (discount: Discount): string => {
  const now = new Date()

  if (discount.startsAt) {
    const startDate = new Date(discount.startsAt)
    if (now < startDate) {
      return 'Scheduled'
    }
  }

  if (discount.endsAt) {
    const endDate = new Date(discount.endsAt)
    if (now > endDate) {
      return 'Expired'
    }
  }

  return discount.active ? 'Active' : 'Inactive'
}

const getStatusClass = (discount: Discount): string => {
  const now = new Date()

  if (discount.endsAt) {
    const endDate = new Date(discount.endsAt)
    if (now > endDate) {
      return 'bg-red-100 text-red-800'
    }
  }

  if (discount.startsAt) {
    const startDate = new Date(discount.startsAt)
    if (now < startDate) {
      return 'bg-amber-100 text-amber-800'
    }
  }

  return discount.active ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-gray-700'
}

onMounted(async () => {
  await loadDiscounts()
})
</script>
