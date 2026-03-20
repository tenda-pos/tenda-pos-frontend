<template>
  <DashboardLayout>
    <template #header>
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold text-gray-900">Low Stock Alerts</h1>
          <p class="mt-1 text-sm text-gray-500">Products at or below their configured low-stock threshold.</p>
        </div>
        <button @click="fetchLowStock" :disabled="loading" class="bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 px-4 py-2 rounded-md text-sm font-medium">
          <i class="ti ti-refresh mr-1"></i> Refresh
        </button>
      </div>
    </template>

    <div class="p-6">
      <div class="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Stock</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Threshold</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100">
            <tr v-if="loading">
              <td colspan="4" class="px-6 py-8 text-center text-sm text-gray-500">Loading low stock products...</td>
            </tr>
            <tr v-else-if="items.length === 0">
              <td colspan="4" class="px-6 py-8 text-center text-sm text-gray-500">No low stock alerts right now.</td>
            </tr>
            <tr v-for="item in items" :key="item.id" class="hover:bg-gray-50">
              <td class="px-6 py-4">
                <p class="text-sm font-medium text-gray-900">{{ item.name }}</p>
                <p class="text-xs text-gray-500">{{ item.sku }}</p>
              </td>
              <td class="px-6 py-4 text-sm text-gray-600">{{ item.category?.name ?? '-' }}</td>
              <td class="px-6 py-4">
                <div class="flex flex-col gap-1">
                  <template v-if="item.stockTypes">
                    <!-- Show both stock types -->
                    <div class="flex items-center gap-2 flex-wrap">
                      <span
                        v-if="item.stockTypes.unit"
                        :class="[
                          'inline-flex px-2 py-1 rounded text-xs font-semibold',
                          item.unitStock === 0 ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                        ]"
                      >
                        <span class="mr-1 text-blue-600">UNIT:</span> {{ item.unitStock }}
                      </span>
                      <span
                        v-if="item.stockTypes.box"
                        :class="[
                          'inline-flex px-2 py-1 rounded text-xs font-semibold',
                          item.boxStock === 0 ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                        ]"
                      >
                        <span class="mr-1 text-purple-600">BOX:</span> {{ item.boxStock }}
                      </span>
                    </div>
                  </template>
                  <template v-else>
                    <!-- Fallback for old format -->
                    <span
                      :class="[
                        'inline-flex px-2 py-1 rounded text-xs font-semibold',
                        item.stockQuantity === 0 ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                      ]"
                    >
                      {{ item.stockQuantity }}
                    </span>
                  </template>
                </div>
              </td>
              <td class="px-6 py-4 text-sm text-gray-700">{{ item.lowStockThreshold }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </DashboardLayout>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import DashboardLayout from '@/layouts/DashboardLayout.vue'
import { productsService } from '@/services/products'

interface LowStockProduct {
  id: string
  name: string
  sku: string
  stockQuantity: number
  unitStock?: number
  boxStock?: number
  stockTypes?: { unit: boolean; box: boolean }
  lowStockThreshold: number
  category?: { name?: string }
}

const loading = ref(true)
const items = ref<LowStockProduct[]>([])

const fetchLowStock = async (): Promise<void> => {
  loading.value = true
  try {
    const data = await productsService.getLowStock(100)
    items.value = data as unknown as LowStockProduct[]
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  await fetchLowStock()
})
</script>
