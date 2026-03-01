<template>
  <DashboardLayout>
    <template #header>
      <div class="flex items-center gap-4">
        <router-link to="/admin/categories" class="p-2 rounded-md hover:bg-gray-100 text-gray-500 hover:text-gray-900 transition-colors">
          <i class="ti ti-arrow-left text-xl"></i>
        </router-link>
        <div>
          <h1 class="text-2xl font-bold text-gray-900">{{ isEditing ? 'Edit Category' : 'Add New Category' }}</h1>
        </div>
      </div>
    </template>
    
    <div class="max-w-2xl mx-auto py-6">
      <form @submit.prevent="submitForm" class="bg-white shadow-sm border border-gray-200 rounded-xl overflow-hidden">
        <div class="p-6 space-y-6">
          <div v-if="error" class="bg-red-50 text-red-700 p-4 rounded-md text-sm border border-red-200">
            {{ error }}
          </div>
          
          <div>
            <label for="name" class="block text-sm font-medium text-gray-700 mb-1">Name *</label>
            <input 
              id="name" 
              v-model="form.name" 
              type="text" 
              required
              :disabled="loading"
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
            >
          </div>
          
          <div>
            <label for="description" class="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea 
              id="description" 
              v-model="form.description" 
              rows="4"
              :disabled="loading"
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
            ></textarea>
          </div>
        </div>
        
        <div class="px-6 py-4 bg-gray-50 border-t border-gray-200 flex justify-end gap-3">
          <router-link to="/admin/categories" class="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-md transition-colors">
            Cancel
          </router-link>
          <button type="submit" :disabled="loading" class="bg-primary-600 text-white hover:bg-primary-700 px-6 py-2 rounded-md text-sm font-medium transition-colors disabled:opacity-50">
            {{ isEditing ? 'Save Changes' : 'Create Category' }}
          </button>
        </div>
      </form>
    </div>
  </DashboardLayout>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import DashboardLayout from '@/layouts/DashboardLayout.vue'
import { productsService } from '@/services/products'

const router = useRouter()
const route = useRoute()
const isEditing = ref(route.params.id !== 'new')
const loading = ref(false)
const error = ref('')

const form = ref({
  name: '',
  description: ''
})

onMounted(async () => {
  if (isEditing.value) {
    try {
      loading.value = true
      const category = await productsService.getCategory(route.params.id as string)
      form.value = {
        name: category.name,
        description: category.description || ''
      }
    } catch (err: any) {
      console.error(err)
      error.value = 'Failed to load category details.'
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
      await productsService.updateCategory(route.params.id as string, form.value)
    } else {
      await productsService.createCategory(form.value)
    }
    
    router.push('/admin/categories')
  } catch (err: any) {
    error.value = err.response?.data?.message || 'Failed to save category.'
  } finally {
    loading.value = false
  }
}
</script>
