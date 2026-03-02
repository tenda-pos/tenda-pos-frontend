<template>
  <DashboardLayout>
    <template #header>
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold text-gray-900">Categories</h1>
          <p class="mt-1 text-sm text-gray-500">
            Manage product categories to organize your store inventory.
          </p>
        </div>
        <div class="flex items-center gap-3">
          <router-link to="/admin/products" class="bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 px-4 py-2 rounded-md text-sm font-medium transition-colors inline-flex items-center shadow-sm">
            <i class="ti ti-package mr-2"></i> View Products
          </router-link>
          <button @click="openModal()" class="bg-primary-600 text-white hover:bg-primary-700 px-4 py-2 rounded-md text-sm font-medium transition-colors inline-flex items-center shadow-sm">
            <i class="ti ti-plus mr-2"></i> Add Category
          </button>
        </div>
      </div>
    </template>

    <div class="p-6">
      <div v-if="error" class="bg-red-50 text-red-700 p-4 rounded-md text-sm border border-red-200 flex items-start gap-3 mb-6">
        <i class="ti ti-alert-triangle text-xl"></i>
        <div>
          <h3 class="font-medium">Error loading categories</h3>
          <p>{{ error }}</p>
        </div>
      </div>

      <div class="bg-white shadow-sm border border-gray-200 rounded-xl overflow-hidden">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Category Name
              </th>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Description
              </th>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Created At
              </th>
              <th scope="col" class="relative px-6 py-3 text-right">
                <span class="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr v-if="loading" class="animate-pulse">
              <td colspan="4" class="px-6 py-4 text-center text-sm text-gray-500">
                Loading categories...
              </td>
            </tr>
            <tr v-else-if="categories.length === 0">
              <td colspan="4" class="px-6 py-12 text-center">
                <i class="ti ti-folder text-4xl text-gray-300 mb-3"></i>
                <p class="text-sm font-medium text-gray-900">No categories found</p>
                <p class="text-sm text-gray-500">Get started by creating a new product category.</p>
              </td>
            </tr>
            <tr v-for="category in categories" :key="category.id" class="hover:bg-gray-50 transition-colors">
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="flex items-center">
                  <div class="flex-shrink-0 h-10 w-10 bg-primary-50 rounded-lg flex items-center justify-center text-primary-600">
                    <i class="ti ti-folder text-xl"></i>
                  </div>
                  <div class="ml-4">
                    <div class="text-sm font-medium text-gray-900">
                      {{ category.name }}
                    </div>
                  </div>
                </div>
              </td>
              <td class="px-6 py-4">
                <div class="text-sm text-gray-500 line-clamp-2 max-w-md">
                  {{ category.description || 'No description provided' }}
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {{ formatDate(category.createdAt) }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                <div class="flex justify-end gap-2">
                  <button @click="openModal(category)" class="text-primary-600 hover:text-primary-900 p-1" title="Edit">
                    <i class="ti ti-edit text-lg"></i>
                  </button>
                  <button @click="confirmDelete(category)" class="text-red-400 hover:text-red-600 p-1" title="Delete">
                    <i class="ti ti-trash text-lg"></i>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </DashboardLayout>

  <!-- Add/Edit Category Modal -->
  <div v-if="showModal" class="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50 p-4">
    <div class="bg-white rounded-xl shadow-xl max-w-md w-full overflow-hidden flex flex-col max-h-[90vh]">
      <div class="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
        <h3 class="text-lg font-medium text-gray-900">
          {{ isEditing ? 'Edit Category' : 'Add Category' }}
        </h3>
        <button @click="closeModal" class="text-gray-400 hover:text-gray-500">
          <i class="ti ti-x text-xl"></i>
        </button>
      </div>
      
      <div class="p-6 overflow-y-auto flex-1">
        <div v-if="modalError" class="mb-4 bg-red-50 text-red-700 p-3 rounded border border-red-200 text-sm">
          {{ modalError }}
        </div>
        
        <div class="space-y-4">
          <div>
            <label for="name" class="block text-sm font-medium text-gray-700 mb-1">Name *</label>
            <input 
              id="name" 
              v-model="form.name" 
              type="text" 
              required
              class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
              placeholder="e.g. Beverages"
            >
          </div>
          
          <div>
            <label for="description" class="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea 
              id="description" 
              v-model="form.description" 
              rows="3"
              class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
              placeholder="Category details..."
            ></textarea>
          </div>
        </div>
      </div>
      
      <div class="px-6 py-4 bg-gray-50 border-t border-gray-200 flex justify-end gap-3">
        <button 
          @click="closeModal" 
          type="button" 
          class="px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
        >
          Cancel
        </button>
        <button 
          @click="submitForm" 
          type="button" 
          :disabled="saving || !form.name"
          class="inline-flex justify-center items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 disabled:opacity-50"
        >
          <i v-if="saving" class="ti ti-loader animate-spin mr-2"></i>
          {{ isEditing ? 'Save Changes' : 'Create Category' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import DashboardLayout from '@/layouts/DashboardLayout.vue'
import { productsService, type Category } from '@/services/products'

const categories = ref<Category[]>([])
const loading = ref(true)
const error = ref('')

// Modal state
const showModal = ref(false)
const isEditing = ref(false)
const saving = ref(false)
const modalError = ref('')
const selectedCategoryId = ref<string | null>(null)

const form = ref({
  name: '',
  description: ''
})

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

const fetchCategories = async () => {
  try {
    loading.value = true
    error.value = ''
    categories.value = await productsService.getCategories()
  } catch (err: any) {
    console.error('Failed to fetch categories:', err)
    error.value = 'Failed to load categories. Please try again.'
  } finally {
    loading.value = false
  }
}

const openModal = (category?: Category) => {
  modalError.value = ''
  if (category) {
    isEditing.value = true
    selectedCategoryId.value = category.id
    form.value = {
      name: category.name,
      description: category.description || ''
    }
  } else {
    isEditing.value = false
    selectedCategoryId.value = null
    form.value = {
      name: '',
      description: ''
    }
  }
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
}

const submitForm = async () => {
  if (!form.value.name) return
  
  try {
    saving.value = true
    modalError.value = ''
    
    if (isEditing.value && selectedCategoryId.value) {
      await productsService.updateCategory(selectedCategoryId.value, form.value)
    } else {
      await productsService.createCategory(form.value)
    }
    
    closeModal()
    await fetchCategories()
  } catch (err: any) {
    console.error('Failed to save category:', err)
    modalError.value = err.response?.data?.message || 'Failed to save category.'
  } finally {
    saving.value = false
  }
}

const confirmDelete = async (category: Category) => {
  if (confirm(`Are you sure you want to delete "${category.name}"? Products in this category will not be deleted but will lose their category association.`)) {
    try {
      await productsService.deleteCategory(category.id)
      await fetchCategories()
    } catch (err: any) {
      console.error('Failed to delete category:', err)
      alert(err.response?.data?.message || 'Failed to delete category.')
    }
  }
}

onMounted(() => {
  fetchCategories()
})
</script>
