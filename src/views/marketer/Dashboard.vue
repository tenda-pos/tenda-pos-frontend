<template>
  <DashboardLayout>
    <template #header>
      <div
        class="flex flex-col md:flex-row md:items-center md:justify-between gap-4"
      >
        <div>
          <h1 class="text-2xl font-bold text-gray-900">Marketer Dashboard</h1>
          <p class="mt-1 text-sm text-gray-500">
            Welcome back, {{ user?.firstName || user?.username }}! Here's your
            sales summary.
          </p>
        </div>
        <div class="flex items-center gap-3">
          <router-link
            to="/marketer/pos"
            class="bg-primary-600 text-white hover:bg-primary-700 px-4 py-2 rounded-md text-sm font-medium transition-colors inline-flex items-center shadow-sm"
          >
            <i class="ti ti-calculator mr-2"></i> Open POS Register
          </router-link>
        </div>
      </div>
    </template>

    <div class="p-6">
      <!-- Performance Stats Grid -->
      <div class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        <div
          class="bg-white overflow-hidden shadow-sm border border-gray-100 rounded-xl"
        >
          <div class="p-5">
            <div class="flex items-center">
              <div class="flex-shrink-0 bg-emerald-50 rounded-lg p-3">
                <i class="ti ti-receipt text-emerald-600 text-2xl"></i>
              </div>
              <div class="ml-5 w-0 flex-1">
                <dl>
                  <dt class="text-sm font-medium text-gray-500 truncate">
                    Total Orders
                  </dt>
                  <dd class="flex items-baseline">
                    <div class="text-2xl font-bold text-gray-900">
                      {{ performance.totalOrders }}
                    </div>
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div
          class="bg-white overflow-hidden shadow-sm border border-gray-100 rounded-xl"
        >
          <div class="p-5">
            <div class="flex items-center">
              <div class="flex-shrink-0 bg-blue-50 rounded-lg p-3">
                <i class="ti ti-currency-dollar text-blue-600 text-2xl"></i>
              </div>
              <div class="ml-5 w-0 flex-1">
                <dl>
                  <dt class="text-sm font-medium text-gray-500 truncate">
                    Total Revenue
                  </dt>
                  <dd class="flex items-baseline">
                    <div class="text-2xl font-bold text-gray-900">
                      {{ formatCurrency(performance.totalRevenue) }}
                    </div>
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div
          class="bg-white overflow-hidden shadow-sm border border-gray-100 rounded-xl"
        >
          <div class="p-5">
            <div class="flex items-center">
              <div class="flex-shrink-0 bg-purple-50 rounded-lg p-3">
                <i class="ti ti-users text-purple-600 text-2xl"></i>
              </div>
              <div class="ml-5 w-0 flex-1">
                <dl>
                  <dt class="text-sm font-medium text-gray-500 truncate">
                    Customers
                  </dt>
                  <dd class="flex items-baseline">
                    <div class="text-2xl font-bold text-gray-900">
                      {{ performance.totalCustomers }}
                    </div>
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div
          class="bg-white overflow-hidden shadow-sm border border-gray-100 rounded-xl"
        >
          <div class="p-5">
            <div class="flex items-center">
              <div class="flex-shrink-0 bg-amber-50 rounded-lg p-3">
                <i class="ti ti-chart-bar text-amber-600 text-2xl"></i>
              </div>
              <div class="ml-5 w-0 flex-1">
                <dl>
                  <dt class="text-sm font-medium text-gray-500 truncate">
                    Commission Earned
                  </dt>
                  <dd class="flex items-baseline">
                    <div class="text-2xl font-bold text-gray-900">
                      {{ formatCurrency(performance.commissionEarned) }}
                    </div>
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Quick Actions and Recent Orders -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- Quick Actions -->
        <div class="lg:col-span-1">
          <h2 class="text-lg font-medium text-gray-900 mb-4">Quick Actions</h2>
          <div class="grid grid-cols-1 gap-4">
            <router-link
              to="/marketer/pos"
              class="group bg-white p-5 rounded-xl border border-gray-200 hover:border-primary-500 hover:shadow-md transition-all flex items-center gap-4 cursor-pointer"
            >
              <span
                class="rounded-lg inline-flex p-3 bg-primary-50 text-primary-700"
              >
                <i class="ti ti-calculator text-xl"></i>
              </span>
              <div>
                <h3
                  class="text-base font-medium text-gray-900 group-hover:text-primary-600 transition-colors"
                >
                  POS Register
                </h3>
                <p class="text-sm text-gray-500">Process sales for customers</p>
              </div>
              <i
                class="ti ti-chevron-right ml-auto text-gray-400 group-hover:text-primary-500"
              ></i>
            </router-link>

            <router-link
              to="/marketer/orders"
              class="group bg-white p-5 rounded-xl border border-gray-200 hover:border-primary-500 hover:shadow-md transition-all flex items-center gap-4 cursor-pointer"
            >
              <span
                class="rounded-lg inline-flex p-3 bg-emerald-50 text-emerald-700"
              >
                <i class="ti ti-receipt text-xl"></i>
              </span>
              <div>
                <h3
                  class="text-base font-medium text-gray-900 group-hover:text-primary-600 transition-colors"
                >
                  Order History
                </h3>
                <p class="text-sm text-gray-500">View your sales orders</p>
              </div>
              <i
                class="ti ti-chevron-right ml-auto text-gray-400 group-hover:text-primary-500"
              ></i>
            </router-link>

            <router-link
              to="/marketer/pos"
              class="group bg-white p-5 rounded-xl border border-gray-200 hover:border-amber-500 hover:shadow-md transition-all flex items-center gap-4 cursor-pointer"
            >
              <span
                class="rounded-lg inline-flex p-3 bg-amber-50 text-amber-700"
              >
                <i class="ti ti-shopping-cart text-xl"></i>
              </span>
              <div>
                <h3
                  class="text-base font-medium text-gray-900 group-hover:text-amber-600 transition-colors"
                >
                  Browse Products
                </h3>
                <p class="text-sm text-gray-500">
                  Open the register and browse products
                </p>
              </div>
              <i
                class="ti ti-chevron-right ml-auto text-gray-400 group-hover:text-amber-500"
              ></i>
            </router-link>
          </div>
        </div>

        <!-- Recent Orders -->
        <div class="lg:col-span-2">
          <div class="flex items-center justify-between mb-4">
            <h2 class="text-lg font-medium text-gray-900">
              Your Recent Orders
            </h2>
            <router-link
              to="/marketer/orders"
              class="text-sm font-medium text-primary-600 hover:text-primary-500"
            >
              View all
            </router-link>
          </div>
          <div
            class="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden"
          >
            <div v-if="loadingOrders" class="p-8 text-center">
              <i class="ti ti-loader animate-spin text-2xl text-gray-400"></i>
            </div>
            <div v-else-if="recentOrders.length === 0" class="p-8 text-center">
              <i class="ti ti-receipt text-4xl text-gray-300 mb-3"></i>
              <p class="text-sm text-gray-500">You have no orders yet.</p>
              <router-link
                to="/marketer/pos"
                class="mt-2 inline-block text-sm font-medium text-primary-600 hover:text-primary-500"
              >
                Start your first sale
              </router-link>
            </div>
            <div v-else class="overflow-x-auto">
              <table class="min-w-full divide-y divide-gray-200">
                <thead class="bg-gray-50">
                  <tr>
                    <th
                      scope="col"
                      class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Order ID
                    </th>
                    <th
                      scope="col"
                      class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Customer
                    </th>
                    <th
                      scope="col"
                      class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Time
                    </th>
                    <th
                      scope="col"
                      class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Total
                    </th>
                    <th
                      scope="col"
                      class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody class="bg-white divide-y divide-gray-200">
                  <tr
                    v-for="order in recentOrders"
                    :key="order.id"
                    class="hover:bg-gray-50 transition-colors"
                  >
                    <td
                      class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900"
                    >
                      #{{ order.id.slice(0, 8).toUpperCase() }}
                    </td>
                    <td
                      class="px-6 py-4 whitespace-nowrap text-sm text-gray-500"
                    >
                      {{ order.customerName || "Walk-in Customer" }}
                    </td>
                    <td
                      class="px-6 py-4 whitespace-nowrap text-sm text-gray-500"
                    >
                      {{ formatDate(order.createdAt) }}
                    </td>
                    <td
                      class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium"
                    >
                      {{ formatCurrency(order.totalAmount) }}
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap">
                      <span
                        :class="getStatusClasses(order.status)"
                        class="px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-full"
                      >
                        {{ order.status }}
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  </DashboardLayout>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import { useAuthStore } from "@/stores/auth";
import DashboardLayout from "@/layouts/DashboardLayout.vue";
import { ordersService, type Order, type OrderStatus } from "@/services/orders";
import { useCurrency } from "@/composables/useCurrency";

const { formatCurrency } = useCurrency();
const authStore = useAuthStore();
const user = computed(() => authStore.user);

// Performance stats
const performance = ref({
  totalOrders: 0,
  totalRevenue: 0,
  totalCustomers: 0,
  commissionEarned: 0,
});

// Recent orders
const recentOrders = ref<Order[]>([]);
const loadingOrders = ref(true);

const fetchPerformance = async () => {
  try {
    // Marketer performance is fetched via the marketer service
    const { marketerService } = await import("@/services/marketers");
    const response = await marketerService.getPerformance();
    performance.value = {
      totalOrders: response.totalOrders || 0,
      totalRevenue: response.totalRevenue || 0,
      totalCustomers: response.assignedCustomers || 0,
      commissionEarned: response.totalCommissionEarned || 0,
    };
  } catch (error) {
    console.error("Failed to fetch marketer performance:", error);
  }
};

const fetchRecentOrders = async () => {
  try {
    loadingOrders.value = true;
    const response = await ordersService.getOrders({
      page: 1,
      limit: 5,
      sortBy: "createdAt",
      sortOrder: "desc",
    });
    recentOrders.value = response.data;
  } catch (error) {
    console.error("Failed to fetch recent orders:", error);
  } finally {
    loadingOrders.value = false;
  }
};

const formatDate = (dateStr: string) => {
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const getStatusClasses = (status: OrderStatus) => {
  const classes: Record<OrderStatus, string> = {
    PENDING: "bg-yellow-100 text-yellow-800",
    CONFIRMED: "bg-blue-100 text-blue-800",
    COMPLETED: "bg-green-100 text-green-800",
    CANCELLED: "bg-gray-100 text-gray-800",
    REFUNDED: "bg-red-100 text-red-800",
  };
  return classes[status] || "bg-gray-100 text-gray-800";
};

onMounted(() => {
  fetchPerformance();
  fetchRecentOrders();
});
</script>
