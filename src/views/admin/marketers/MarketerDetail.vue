<template>
  <DashboardLayout>
    <template #header>
      <div
        class="flex flex-col md:flex-row md:items-center md:justify-between gap-4"
      >
        <div>
          <div class="flex items-center gap-2 text-sm text-gray-500 mb-1">
            <router-link to="/admin/marketers" class="hover:text-primary-600">
              Marketers
            </router-link>
            <span>/</span>
            <span>Details</span>
          </div>
          <h1 class="text-2xl font-bold text-gray-900">{{ marketerName }}</h1>
          <p class="mt-1 text-sm text-gray-500">
            Full marketer profile, performance, commission and assignment
            insights.
          </p>
        </div>
      </div>
    </template>

    <div class="p-6 space-y-6">
      <div v-if="loading" class="text-center py-12">
        <div
          class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"
        ></div>
      </div>

      <div
        v-else-if="errorMessage"
        class="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700"
      >
        {{ errorMessage }}
      </div>

      <template v-else-if="marketer">
        <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-2">
          <nav class="flex flex-wrap gap-2" aria-label="Marketer detail tabs">
            <button
              v-for="tab in detailTabs"
              :key="tab.key"
              @click="activeTab = tab.key"
              :class="[
                'px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                activeTab === tab.key
                  ? 'bg-primary-100 text-primary-700'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900',
              ]"
            >
              {{ tab.label }}
            </button>
          </nav>
        </div>

        <div
          v-if="activeTab === 'overview'"
          class="grid grid-cols-1 lg:grid-cols-3 gap-6"
        >
          <div
            class="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200 p-5"
          >
            <h2 class="text-lg font-semibold text-gray-900 mb-4">
              Marketer Profile
            </h2>
            <dl class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <dt class="text-gray-500">Name</dt>
                <dd class="text-gray-900 font-medium">{{ marketerName }}</dd>
              </div>
              <div>
                <dt class="text-gray-500">Username</dt>
                <dd class="text-gray-900 font-medium">
                  {{ marketer.username }}
                </dd>
              </div>
              <div>
                <dt class="text-gray-500">Email</dt>
                <dd class="text-gray-900 font-medium">{{ marketer.email }}</dd>
              </div>
              <div>
                <dt class="text-gray-500">Phone</dt>
                <dd class="text-gray-900 font-medium">
                  {{ marketer.phone || "—" }}
                </dd>
              </div>
              <div>
                <dt class="text-gray-500">Registered On</dt>
                <dd class="text-gray-900 font-medium">
                  {{ formatDate(marketer.createdAt) }}
                </dd>
              </div>
              <div>
                <dt class="text-gray-500">Application Status</dt>
                <dd class="text-gray-900 font-medium">
                  {{ marketer.marketerStatus }}
                </dd>
              </div>
              <div>
                <dt class="text-gray-500">Account Status</dt>
                <dd>
                  <span
                    :class="
                      marketer.isActive
                        ? 'bg-green-100 text-green-800'
                        : 'bg-gray-100 text-gray-700'
                    "
                    class="px-2 py-0.5 rounded text-xs font-medium"
                  >
                    {{ marketer.isActive ? "Active" : "Inactive" }}
                  </span>
                </dd>
              </div>
              <div>
                <dt class="text-gray-500">Email Verification</dt>
                <dd>
                  <span
                    :class="
                      marketer.emailVerified
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-yellow-100 text-yellow-800'
                    "
                    class="px-2 py-0.5 rounded text-xs font-medium"
                  >
                    {{ marketer.emailVerified ? "Verified" : "Pending" }}
                  </span>
                </dd>
              </div>
            </dl>
          </div>

          <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
            <h2 class="text-lg font-semibold text-gray-900 mb-4">
              Performance Snapshot
            </h2>
            <div class="space-y-3 text-sm">
              <div class="flex justify-between">
                <span class="text-gray-500">Orders</span>
                <span class="font-semibold text-gray-900">{{
                  performance.totalOrders
                }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-500">Revenue</span>
                <span class="font-semibold text-gray-900">{{
                  formatCurrency(performance.totalRevenue)
                }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-500">Commission Earned</span>
                <span class="font-semibold text-green-700">{{
                  formatCurrency(performance.totalCommissionEarned)
                }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-500">Avg Order</span>
                <span class="font-semibold text-gray-900">{{
                  formatCurrency(performance.avgOrderValue)
                }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-500">Assigned Customers</span>
                <span class="font-semibold text-gray-900">{{
                  assignedCustomers.length
                }}</span>
              </div>
            </div>
          </div>
        </div>

        <div
          v-if="activeTab === 'customers'"
          class="bg-white rounded-xl shadow-sm border border-gray-200 p-5"
        >
          <h2 class="text-lg font-semibold text-gray-900 mb-3">
            Assigned Customers
          </h2>
          <div
            v-if="assignedCustomers.length === 0"
            class="text-sm text-gray-500"
          >
            No assigned customers yet.
          </div>
          <div v-else class="overflow-x-auto">
            <table class="min-w-full divide-y divide-gray-200">
              <thead class="bg-gray-50">
                <tr>
                  <th
                    class="px-4 py-2 text-left text-xs text-gray-500 uppercase"
                  >
                    Customer
                  </th>
                  <th
                    class="px-4 py-2 text-left text-xs text-gray-500 uppercase"
                  >
                    Email
                  </th>
                  <th
                    class="px-4 py-2 text-left text-xs text-gray-500 uppercase"
                  >
                    Assigned At
                  </th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-200">
                <tr v-for="customer in assignedCustomers" :key="customer.id">
                  <td class="px-4 py-3 text-sm text-gray-900">
                    {{ customer.firstName }} {{ customer.lastName }}
                  </td>
                  <td class="px-4 py-3 text-sm text-gray-600">
                    {{ customer.email }}
                  </td>
                  <td class="px-4 py-3 text-sm text-gray-600">
                    {{ formatDate(customer.assignedAt) }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div
          v-if="activeTab === 'orders'"
          class="bg-white rounded-xl shadow-sm border border-gray-200 p-5"
        >
          <h2 class="text-lg font-semibold text-gray-900 mb-3">
            Recent Orders
          </h2>
          <div v-if="orders.items.length === 0" class="text-sm text-gray-500">
            No marketer orders yet.
          </div>
          <div v-else class="overflow-x-auto">
            <table class="min-w-full divide-y divide-gray-200">
              <thead class="bg-gray-50">
                <tr>
                  <th
                    class="px-4 py-2 text-left text-xs text-gray-500 uppercase"
                  >
                    Order
                  </th>
                  <th
                    class="px-4 py-2 text-left text-xs text-gray-500 uppercase"
                  >
                    Date
                  </th>
                  <th
                    class="px-4 py-2 text-left text-xs text-gray-500 uppercase"
                  >
                    Customer
                  </th>
                  <th
                    class="px-4 py-2 text-left text-xs text-gray-500 uppercase"
                  >
                    Total
                  </th>
                  <th
                    class="px-4 py-2 text-left text-xs text-gray-500 uppercase"
                  >
                    Commission
                  </th>
                  <th
                    class="px-4 py-2 text-left text-xs text-gray-500 uppercase"
                  >
                    Status
                  </th>
                  <th
                    class="px-4 py-2 text-left text-xs text-gray-500 uppercase"
                  >
                    Audit Note
                  </th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-200">
                <tr v-for="order in orders.items" :key="order.id">
                  <td class="px-4 py-3 text-sm text-gray-900">
                    #{{ order.id.slice(0, 8).toUpperCase() }}
                  </td>
                  <td class="px-4 py-3 text-sm text-gray-600">
                    {{ formatDate(order.createdAt) }}
                  </td>
                  <td class="px-4 py-3 text-sm text-gray-600">
                    {{ order.customerName || "Walk-in" }}
                  </td>
                  <td class="px-4 py-3 text-sm text-gray-900">
                    {{ formatCurrency(order.totalAmount) }}
                  </td>
                  <td class="px-4 py-3 text-sm text-green-700">
                    {{ formatCurrency(order.commissionEarned || 0) }}
                  </td>
                  <td class="px-4 py-3 text-sm text-gray-600">
                    {{ order.status }}
                  </td>
                  <td class="px-4 py-3 text-sm text-gray-600">
                    <span v-if="order.placementAuditNote">
                      {{ order.placementAuditNote }}
                      <span v-if="order.fulfilledById" class="text-gray-500">
                        (#{{ order.fulfilledById.slice(0, 8).toUpperCase() }})
                      </span>
                    </span>
                    <span v-else class="text-gray-400">Placed by marketer</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div
          v-if="activeTab === 'commission'"
          class="bg-white rounded-xl shadow-sm border border-gray-200 p-5"
        >
          <h2 class="text-lg font-semibold text-gray-900 mb-4">
            Commission Configuration
          </h2>
          <div
            v-if="commission"
            class="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm"
          >
            <div>
              <div class="text-gray-500 mb-1">Type</div>
              <div class="font-semibold text-gray-900">
                {{ commission.commissionType }}
              </div>
            </div>
            <div>
              <div class="text-gray-500 mb-1">Percentage</div>
              <div class="font-semibold text-gray-900">
                {{ commission.percentageValue ?? "—" }}
              </div>
            </div>
            <div>
              <div class="text-gray-500 mb-1">Fixed Amount</div>
              <div class="font-semibold text-gray-900">
                {{
                  commission.fixedAmountValue != null
                    ? formatCurrency(commission.fixedAmountValue)
                    : "—"
                }}
              </div>
            </div>
            <div>
              <div class="text-gray-500 mb-1">Cap</div>
              <div class="font-semibold text-gray-900">
                {{
                  commission.capAmount != null
                    ? formatCurrency(commission.capAmount)
                    : "No cap"
                }}
              </div>
            </div>
          </div>
        </div>

        <div
          v-if="activeTab === 'activity'"
          class="bg-white rounded-xl shadow-sm border border-gray-200 p-5"
        >
          <h2 class="text-lg font-semibold text-gray-900 mb-3">
            Registration and Application
          </h2>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <div class="text-gray-500">Registered On</div>
              <div class="font-medium text-gray-900">
                {{ formatDate(marketer.createdAt) }}
              </div>
            </div>
            <div>
              <div class="text-gray-500">Latest Application Status</div>
              <div class="font-medium text-gray-900">
                {{ marketer.latestApplication?.status || "N/A" }}
              </div>
            </div>
            <div>
              <div class="text-gray-500">Applied At</div>
              <div class="font-medium text-gray-900">
                {{
                  marketer.latestApplication?.appliedAt
                    ? formatDate(marketer.latestApplication.appliedAt)
                    : "N/A"
                }}
              </div>
            </div>
            <div>
              <div class="text-gray-500">Reviewed At</div>
              <div class="font-medium text-gray-900">
                {{
                  marketer.latestApplication?.reviewedAt
                    ? formatDate(marketer.latestApplication.reviewedAt)
                    : "N/A"
                }}
              </div>
            </div>
            <div class="md:col-span-2" v-if="marketer.latestApplication?.notes">
              <div class="text-gray-500">Application Notes</div>
              <div class="font-medium text-gray-900 whitespace-pre-wrap">
                {{ marketer.latestApplication.notes }}
              </div>
            </div>
          </div>
        </div>
      </template>
    </div>
  </DashboardLayout>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import DashboardLayout from "@/layouts/DashboardLayout.vue";
import {
  marketerService,
  type CommissionConfig,
  type MarketerOrdersResponse,
  type MarketerPerformance,
} from "@/services/marketers";
import apiService from "@/services/apiService";
import { useCurrency } from "@/composables/useCurrency";

const { formatCurrency } = useCurrency();
const route = useRoute();
const router = useRouter();

const loading = ref(true);
const errorMessage = ref("");

const marketer = ref<any>(null);
const performance = ref<MarketerPerformance>({
  totalOrders: 0,
  totalRevenue: 0,
  totalCommissionEarned: 0,
  avgOrderValue: 0,
  assignedCustomers: 0,
});
const commission = ref<CommissionConfig | null>(null);
const orders = ref<MarketerOrdersResponse>({ items: [], total: 0 });
const assignedCustomers = ref<any[]>([]);

type DetailTab =
  | "overview"
  | "customers"
  | "orders"
  | "commission"
  | "activity";
const activeTab = ref<DetailTab>("overview");
const detailTabs: Array<{ key: DetailTab; label: string }> = [
  { key: "overview", label: "Overview" },
  { key: "customers", label: "Customers" },
  { key: "orders", label: "Orders" },
  { key: "commission", label: "Commission" },
  { key: "activity", label: "Activity" },
];

const parseTabQuery = (value: unknown): DetailTab => {
  if (typeof value !== "string") {
    return "overview";
  }

  const validTabs: DetailTab[] = [
    "overview",
    "customers",
    "orders",
    "commission",
    "activity",
  ];

  return validTabs.includes(value as DetailTab)
    ? (value as DetailTab)
    : "overview";
};

const marketerName = computed(() => {
  if (!marketer.value) return "Marketer Details";
  return (
    `${marketer.value.firstName || ""} ${marketer.value.lastName || ""}`.trim() ||
    marketer.value.username
  );
});

const formatDate = (date: string | Date) => {
  return new Date(date).toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const fetchDetails = async () => {
  const marketerId = route.params.id as string;
  if (!marketerId) {
    errorMessage.value = "Missing marketer ID.";
    loading.value = false;
    return;
  }

  loading.value = true;
  errorMessage.value = "";

  try {
    const [profile, perf, commissionConfig, orderRes, assignmentRes] =
      await Promise.all([
        marketerService.getMarketerById(marketerId),
        marketerService.getPerformance(marketerId),
        marketerService.getCommissionConfig(marketerId),
        marketerService.getOrders(marketerId, { limit: 20, page: 1 }),
        apiService.get(`/customer-assignment/marketer/${marketerId}/customers`),
      ]);

    marketer.value = profile;
    performance.value = perf;
    commission.value = commissionConfig;
    orders.value = orderRes;
    assignedCustomers.value = assignmentRes?.customers || [];
  } catch (error: any) {
    errorMessage.value =
      error?.response?.data?.message || "Failed to load marketer details.";
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  activeTab.value = parseTabQuery(route.query.tab);
  fetchDetails();
});

watch(activeTab, async (tab) => {
  const currentTab = parseTabQuery(route.query.tab);
  if (currentTab === tab && route.query.tab === tab) {
    return;
  }

  await router.replace({
    query: {
      ...route.query,
      tab,
    },
  });
});

watch(
  () => route.query.tab,
  (tabQuery) => {
    const parsed = parseTabQuery(tabQuery);
    if (parsed !== activeTab.value) {
      activeTab.value = parsed;
    }
  },
);
</script>
