<template>
  <div class="inventory-reports">
    <div class="page-header">
      <h1 class="text-2xl font-bold text-gray-900">Inventory Reports</h1>
      <p class="text-sm text-gray-600 mt-1">
        Comprehensive inventory analytics and stock management reports
      </p>
    </div>

    <!-- Date Range Picker -->
    <div class="bg-white rounded-lg shadow p-4 mb-6">
      <div class="flex flex-wrap items-center gap-4">
        <div class="flex-1 min-w-[200px]">
          <label
            for="date-start"
            class="block text-sm font-medium text-gray-700 mb-2"
            >Date Range</label
          >
          <div class="flex gap-2">
            <input
              id="date-start"
              v-model="dateRange.start"
              type="date"
              class="flex-1 rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            />
            <span class="flex items-center text-gray-500">to</span>
            <input
              id="date-end"
              v-model="dateRange.end"
              type="date"
              class="flex-1 rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            />
          </div>
        </div>

        <div class="flex gap-2">
          <button
            v-for="preset in datePresets"
            :key="preset.value"
            @click="applyDatePreset(preset.value)"
            class="px-3 py-2 text-sm font-medium rounded-md border border-gray-300 hover:bg-gray-50"
          >
            {{ preset.label }}
          </button>
        </div>

        <button
          @click="applyFilters"
          class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 font-medium"
        >
          Apply
        </button>
      </div>
    </div>

    <!-- Report Tabs -->
    <div class="bg-white rounded-lg shadow">
      <div class="border-b border-gray-200">
        <nav class="flex -mb-px overflow-x-auto">
          <button
            v-for="tab in tabs"
            :key="tab.id"
            @click="activeTab = tab.id"
            :class="[
              'px-6 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-colors',
              activeTab === tab.id
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300',
            ]"
          >
            {{ tab.label }}
          </button>
        </nav>
      </div>

      <div class="p-6">
        <!-- Stock Levels Report -->
        <div v-if="activeTab === 'stock-levels'" class="space-y-4">
          <div class="flex justify-between items-center mb-4">
            <h2 class="text-lg font-semibold">Current Stock Levels</h2>
            <button
              @click="exportReport('stock-levels')"
              class="px-4 py-2 text-sm bg-gray-100 hover:bg-gray-200 rounded-md font-medium"
            >
              Export CSV
            </button>
          </div>

          <div v-if="loading" class="text-center py-12">
            <div
              class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"
            ></div>
            <p class="mt-2 text-gray-600">Loading stock levels...</p>
          </div>

          <div
            v-else-if="stockLevels.length === 0"
            class="text-center py-12 text-gray-500"
          >
            No stock data available
          </div>

          <div v-else class="overflow-x-auto">
            <table class="min-w-full divide-y divide-gray-200">
              <thead class="bg-gray-50">
                <tr>
                  <th
                    class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Product
                  </th>
                  <th
                    class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    SKU
                  </th>
                  <th
                    class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Category
                  </th>
                  <th
                    class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Current Stock
                  </th>
                  <th
                    class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Status
                  </th>
                </tr>
              </thead>
              <tbody class="bg-white divide-y divide-gray-200">
                <tr v-for="item in stockLevels" :key="item.id">
                  <td
                    class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900"
                  >
                    {{ item.name }}
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {{ item.sku || "-" }}
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {{ item.category || "-" }}
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {{ item.stock }}
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <span
                      :class="[
                        'px-2 py-1 text-xs font-medium rounded-full',
                        getStockStatusClass(item.stock, item.lowStockThreshold),
                      ]"
                    >
                      {{ getStockStatus(item.stock, item.lowStockThreshold) }}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Placeholder for other tabs -->
        <div v-else class="text-center py-12 text-gray-500">
          <p class="text-lg font-medium">
            {{ tabs.find((t) => t.id === activeTab)?.label }}
          </p>
          <p class="mt-2">Report implementation in progress...</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { apiService } from "@/services/api";

interface StockLevel {
  id: string;
  name: string;
  sku: string | null;
  category: string | null;
  stock: number;
  lowStockThreshold: number;
}

interface DateRange {
  start: string;
  end: string;
}

const activeTab = ref("stock-levels");
const loading = ref(false);
const stockLevels = ref<StockLevel[]>([]);

const dateRange = ref<DateRange>({
  start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
    .toISOString()
    .split("T")[0],
  end: new Date().toISOString().split("T")[0],
});

const tabs = [
  { id: "stock-levels", label: "Stock Levels" },
  { id: "movements", label: "Stock Movements" },
  { id: "low-stock", label: "Low Stock" },
  { id: "value", label: "Stock Value" },
  { id: "performance", label: "Product Performance" },
];

const datePresets = [
  { label: "Today", value: "today" },
  { label: "Week", value: "week" },
  { label: "Month", value: "month" },
  { label: "Quarter", value: "quarter" },
  { label: "Year", value: "year" },
];

const applyDatePreset = (preset: string) => {
  const now = new Date();
  const end = now.toISOString().split("T")[0];
  let start = "";

  switch (preset) {
    case "today":
      start = end;
      break;
    case "week":
      start = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
        .toISOString()
        .split("T")[0];
      break;
    case "month":
      start = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
        .toISOString()
        .split("T")[0];
      break;
    case "quarter":
      start = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000)
        .toISOString()
        .split("T")[0];
      break;
    case "year":
      start = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000)
        .toISOString()
        .split("T")[0];
      break;
  }

  dateRange.value = { start, end };
  applyFilters();
};

const applyFilters = async () => {
  if (activeTab.value === "stock-levels") {
    await fetchStockLevels();
  }
};

const fetchStockLevels = async () => {
  loading.value = true;
  try {
    const response = await apiService.get<{ data: StockLevel[] }>(
      "/reports/inventory/stock-levels",
      {
        params: {
          startDate: dateRange.value.start,
          endDate: dateRange.value.end,
        },
      },
    );
    stockLevels.value = response.data || [];
  } catch (error) {
    console.error("Failed to fetch stock levels:", error);
    stockLevels.value = [];
  } finally {
    loading.value = false;
  }
};

const getStockStatus = (stock: number, threshold: number): string => {
  if (stock === 0) return "Out of Stock";
  if (stock <= threshold) return "Low Stock";
  return "In Stock";
};

const getStockStatusClass = (stock: number, threshold: number): string => {
  if (stock === 0) return "bg-red-100 text-red-800";
  if (stock <= threshold) return "bg-yellow-100 text-yellow-800";
  return "bg-green-100 text-green-800";
};

const exportReport = (reportType: string) => {
  console.log("Exporting report:", reportType);
  // CSV export will be implemented in TASK-207
};

onMounted(() => {
  fetchStockLevels();
});
</script>

<style scoped>
.inventory-reports {
  padding: 1.5rem;
}

.page-header {
  margin-bottom: 1.5rem;
}
</style>
