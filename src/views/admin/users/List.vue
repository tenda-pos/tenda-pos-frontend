<template>
  <DashboardLayout>
    <template #header>
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold text-gray-900">User Management</h1>
          <p class="mt-1 text-sm text-gray-500">
            Manage your staff and customer accounts.
          </p>
        </div>
        <div class="flex items-center gap-3">
          <router-link to="/admin/users/new" class="bg-primary-600 text-white hover:bg-primary-700 px-4 py-2 rounded-md text-sm font-medium transition-colors inline-flex items-center shadow-sm">
            <i class="ti ti-plus mr-2"></i> Add User
          </router-link>
        </div>
      </div>
    </template>

    <div class="p-6">
      <!-- Stats Grid -->
      <div v-if="stats" class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
        <div class="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center gap-4">
          <div class="p-3 bg-gray-50 rounded-lg text-gray-600">
            <i class="ti ti-users text-xl"></i>
          </div>
          <div>
            <p class="text-sm font-medium text-gray-500">Total Users</p>
            <p class="text-2xl font-bold text-gray-900">{{ stats.total }}</p>
          </div>
        </div>
        <div class="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center gap-4">
          <div class="p-3 bg-emerald-50 rounded-lg text-emerald-600">
            <i class="ti ti-user-check text-xl"></i>
          </div>
          <div>
            <p class="text-sm font-medium text-gray-500">Active</p>
            <p class="text-2xl font-bold text-gray-900">{{ stats.active }}</p>
          </div>
        </div>
        <div class="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center gap-4">
          <div class="p-3 bg-purple-50 rounded-lg text-purple-600">
            <i class="ti ti-shield-check text-xl"></i>
          </div>
          <div>
            <p class="text-sm font-medium text-gray-500">Admins</p>
            <p class="text-2xl font-bold text-gray-900">{{ stats.byRole?.ADMIN || 0 }}</p>
          </div>
        </div>
        <div class="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center gap-4">
          <div class="p-3 bg-red-50 rounded-lg text-red-600">
            <i class="ti ti-lock text-xl"></i>
          </div>
          <div>
            <p class="text-sm font-medium text-gray-500">Locked</p>
            <p class="text-2xl font-bold text-gray-900">{{ stats.locked }}</p>
          </div>
        </div>
      </div>

      <!-- Filters & Search -->
      <div class="bg-white p-4 rounded-t-xl border border-gray-200 border-b-0 flex flex-col sm:flex-row gap-4 justify-between items-center">
        <div class="relative w-full sm:max-w-xs">
          <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <i class="ti ti-search text-gray-400"></i>
          </div>
          <input
            v-model="searchQuery"
            type="text"
            class="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
            placeholder="Search users..."
            @input="debounceSearch"
          >
        </div>
        <div class="flex items-center gap-2 w-full sm:w-auto">
          <select v-model="roleFilter" @change="fetchUsers" class="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md">
            <option value="">All Roles</option>
            <option value="ADMIN">Admin</option>
            <option value="CASHIER">Cashier</option>
            <option value="SHOPPER">Shopper</option>
          </select>
          <select v-model="statusFilter" @change="fetchUsers" class="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md">
            <option value="">All Status</option>
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </select>
        </div>
      </div>

      <!-- Users Table -->
      <div class="bg-white border border-gray-200 rounded-b-xl shadow-sm overflow-hidden">
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  User
                </th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Role
                </th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Joined
                </th>
                <th scope="col" class="relative px-6 py-3 text-right">
                  <span class="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr v-if="loading" class="animate-pulse">
                <td colspan="5" class="px-6 py-4 text-center text-sm text-gray-500">
                  Loading users...
                </td>
              </tr>
              <tr v-else-if="users.length === 0">
                <td colspan="5" class="px-6 py-12 text-center">
                  <i class="ti ti-users text-4xl text-gray-300 mb-3"></i>
                  <p class="text-sm font-medium text-gray-900">No users found</p>
                  <p class="text-sm text-gray-500">Try adjusting your search or filters.</p>
                </td>
              </tr>
              <tr v-for="user in users" :key="user.id" class="hover:bg-gray-50 transition-colors">
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="flex items-center">
                    <div class="flex-shrink-0 h-10 w-10 bg-primary-100 rounded-full flex items-center justify-center text-primary-700 font-bold">
                      {{ user.username.substring(0, 2).toUpperCase() }}
                    </div>
                    <div class="ml-4">
                      <div class="text-sm font-medium text-gray-900">
                        {{ user.username }}
                      </div>
                      <div class="text-sm text-gray-500">
                        {{ user.email }}
                      </div>
                    </div>
                  </div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border"
                    :class="{
                      'bg-purple-50 text-purple-700 border-purple-200': user.role === 'ADMIN',
                      'bg-blue-50 text-blue-700 border-blue-200': user.role === 'CASHIER',
                      'bg-emerald-50 text-emerald-700 border-emerald-200': user.role === 'SHOPPER'
                    }">
                    {{ user.role }}
                  </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span v-if="user.isActive" class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    Active
                  </span>
                  <span v-else class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                    Inactive
                  </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {{ formatDate(user.createdAt) }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <div class="flex justify-end gap-2">
                    <router-link :to="`/admin/users/${user.id}/edit`" class="text-primary-600 hover:text-primary-900 p-1">
                      <i class="ti ti-edit text-lg"></i>
                    </router-link>
                    <button @click="toggleUserStatus(user)" class="text-gray-400 hover:text-gray-900 p-1" :title="user.isActive ? 'Deactivate' : 'Activate'">
                      <i :class="user.isActive ? 'ti ti-power' : 'ti ti-power text-green-600'" class="text-lg"></i>
                    </button>
                    <button @click="confirmDelete(user)" class="text-red-400 hover:text-red-600 p-1" title="Delete">
                      <i class="ti ti-trash text-lg"></i>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        
        <!-- Pagination -->
        <div v-if="totalPages > 1" class="bg-white px-4 py-3 border-t border-gray-200 flex items-center justify-between sm:px-6">
          <div class="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
            <div>
              <p class="text-sm text-gray-700">
                Showing <span class="font-medium">{{ (currentPage - 1) * limit + 1 }}</span> to <span class="font-medium">{{ Math.min(currentPage * limit, totalUsers) }}</span> of <span class="font-medium">{{ totalUsers }}</span> results
              </p>
            </div>
            <div>
              <nav class="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                <button
                  @click="changePage(currentPage - 1)"
                  :disabled="currentPage === 1"
                  class="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50"
                  :class="{ 'opacity-50 cursor-not-allowed': currentPage === 1 }"
                >
                  <span class="sr-only">Previous</span>
                  <i class="ti ti-chevron-left text-lg"></i>
                </button>
                <button
                  v-for="page in totalPages"
                  :key="page"
                  @click="changePage(page)"
                  class="relative inline-flex items-center px-4 py-2 border text-sm font-medium"
                  :class="[
                    currentPage === page
                      ? 'z-10 bg-primary-50 border-primary-500 text-primary-600'
                      : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                  ]"
                >
                  {{ page }}
                </button>
                <button
                  @click="changePage(currentPage + 1)"
                  :disabled="currentPage === totalPages"
                  class="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50"
                  :class="{ 'opacity-50 cursor-not-allowed': currentPage === totalPages }"
                >
                  <span class="sr-only">Next</span>
                  <i class="ti ti-chevron-right text-lg"></i>
                </button>
              </nav>
            </div>
          </div>
        </div>
      </div>
    </div>
  </DashboardLayout>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import DashboardLayout from '@/layouts/DashboardLayout.vue'
import { usersService, type UserStats } from '@/services/users'
import type { AuthUser } from '@/types/auth.types'

const users = ref<AuthUser[]>([])
const stats = ref<UserStats | null>(null)
const loading = ref(true)

// Pagination & Filters
const currentPage = ref(1)
const limit = ref(10)
const totalPages = ref(1)
const totalUsers = ref(0)
const searchQuery = ref('')
const roleFilter = ref('')
const statusFilter = ref('')

let searchTimeout: any

const debounceSearch = () => {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => {
    currentPage.value = 1
    fetchUsers()
  }, 300)
}

const changePage = (page: number) => {
  if (page >= 1 && page <= totalPages.value) {
    currentPage.value = page
    fetchUsers()
  }
}

const formatDate = (dateString?: string) => {
  if (!dateString) return 'N/A'
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

const fetchUsers = async () => {
  try {
    loading.value = true
    const query: any = {
      page: currentPage.value,
      limit: limit.value
    }
    
    if (searchQuery.value) query.search = searchQuery.value
    if (roleFilter.value) query.role = roleFilter.value
    if (statusFilter.value !== '') query.isActive = statusFilter.value

    const response = await usersService.getUsers(query)
    users.value = response.data
    totalPages.value = response.meta.totalPages
    totalUsers.value = response.meta.total
  } catch (error) {
    console.error('Failed to fetch users:', error)
  } finally {
    loading.value = false
  }
}

const fetchStats = async () => {
  try {
    stats.value = await usersService.getUserStats()
  } catch (error) {
    console.error('Failed to fetch stats:', error)
  }
}

const toggleUserStatus = async (user: AuthUser) => {
  try {
    if (user.isActive) {
      if (confirm(`Are you sure you want to deactivate ${user.username}?`)) {
        await usersService.deactivateUser(user.id)
      } else return
    } else {
      await usersService.activateUser(user.id)
    }
    await fetchUsers()
    await fetchStats()
  } catch (error) {
    console.error('Failed to toggle status:', error)
  }
}

const confirmDelete = async (user: AuthUser) => {
  if (confirm(`CRITICAL: Are you sure you want to permanently delete ${user.username}? This action cannot be undone.`)) {
    try {
      await usersService.deleteUser(user.id)
      await fetchUsers()
      await fetchStats()
    } catch (error) {
      console.error('Failed to delete user:', error)
    }
  }
}

onMounted(() => {
  fetchUsers()
  fetchStats()
})
</script>
