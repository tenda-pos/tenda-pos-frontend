<template>
  <DashboardLayout>
    <template #header>
      <div
        class="flex flex-col md:flex-row md:items-center md:justify-between gap-4"
      >
        <div>
          <h1 class="text-2xl font-bold text-gray-900">
            Welcome back, {{ user?.username }}!
          </h1>
          <p class="mt-1 text-sm text-gray-500">
            Check out our latest products and special offers.
          </p>
        </div>
        <div class="flex items-center gap-3">
          <router-link
            to="/shopper/shop"
            class="bg-primary-600 text-white hover:bg-primary-700 px-4 py-2 rounded-md text-sm font-medium transition-colors inline-flex items-center shadow-sm"
          >
            <i class="ti ti-shopping-cart mr-2"></i> Browse Shop
          </router-link>
        </div>
      </div>
    </template>

    <div class="p-6">
      <!-- Quick Links -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <router-link
          to="/shopper/shop"
          class="bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl p-6 text-white shadow-md hover:shadow-lg transition-all transform hover:-translate-y-1 group"
        >
          <div class="flex justify-between items-start">
            <div>
              <h3 class="text-xl font-bold mb-2">Shop Now</h3>
              <p class="text-primary-100 text-sm">
                Browse our complete catalog
              </p>
            </div>
            <div
              class="p-3 bg-white/20 rounded-lg group-hover:bg-white/30 transition-colors"
            >
              <i class="ti ti-shopping-cart text-2xl"></i>
            </div>
          </div>
        </router-link>

        <router-link
          to="/shopper/orders"
          class="bg-gradient-to-br from-blue-500 to-blue-700 rounded-xl p-6 text-white shadow-md hover:shadow-lg transition-all transform hover:-translate-y-1 group"
        >
          <div class="flex justify-between items-start">
            <div>
              <h3 class="text-xl font-bold mb-2">My Orders</h3>
              <p class="text-blue-100 text-sm">Track your recent purchases</p>
            </div>
            <div
              class="p-3 bg-white/20 rounded-lg group-hover:bg-white/30 transition-colors"
            >
              <i class="ti ti-package text-2xl"></i>
            </div>
          </div>
        </router-link>

        <router-link
          to="/settings/profile"
          class="bg-gradient-to-br from-emerald-500 to-emerald-700 rounded-xl p-6 text-white shadow-md hover:shadow-lg transition-all transform hover:-translate-y-1 group"
        >
          <div class="flex justify-between items-start">
            <div>
              <h3 class="text-xl font-bold mb-2">My Account</h3>
              <p class="text-emerald-100 text-sm">Manage details & addresses</p>
            </div>
            <div
              class="p-3 bg-white/20 rounded-lg group-hover:bg-white/30 transition-colors"
            >
              <i class="ti ti-user text-2xl"></i>
            </div>
          </div>
        </router-link>
      </div>

      <!-- Become a Marketer Banner -->
      <div
        v-if="marketerStatus === 'NONE'"
        class="mb-8 bg-gradient-to-r from-violet-600 to-indigo-600 rounded-xl p-6 text-white shadow-md flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div>
          <h3 class="text-lg font-bold mb-1">Become a Marketer</h3>
          <p class="text-violet-100 text-sm">
            Earn commissions by referring customers. Apply to become a marketer
            today.
          </p>
        </div>
        <button
          @click="showApplyModal = true"
          class="shrink-0 bg-white text-indigo-700 font-semibold px-5 py-2 rounded-lg hover:bg-violet-50 transition-colors text-sm"
        >
          Apply Now
        </button>
      </div>

      <div
        v-else-if="marketerStatus === 'PENDING'"
        class="mb-8 bg-yellow-50 border border-yellow-200 rounded-xl p-6 flex items-center gap-4"
      >
        <i class="ti ti-clock text-3xl text-yellow-500"></i>
        <div>
          <h3 class="text-base font-semibold text-yellow-800">
            Application Pending
          </h3>
          <p class="text-sm text-yellow-700">
            Your marketer application is under review. We'll notify you once a
            decision has been made.
          </p>
        </div>
      </div>

      <div
        v-else-if="marketerStatus === 'REJECTED'"
        class="mb-8 bg-red-50 border border-red-200 rounded-xl p-6 flex items-center justify-between gap-4"
      >
        <div class="flex items-center gap-4">
          <i class="ti ti-x text-3xl text-red-500"></i>
          <div>
            <h3 class="text-base font-semibold text-red-800">
              Application Not Approved
            </h3>
            <p class="text-sm text-red-700">
              Your previous application was not approved. You may apply again.
            </p>
          </div>
        </div>
        <button
          @click="showApplyModal = true"
          class="shrink-0 bg-red-600 text-white font-semibold px-5 py-2 rounded-lg hover:bg-red-700 transition-colors text-sm"
        >
          Re-Apply
        </button>
      </div>

      <!-- Featured/Recent Content Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <!-- Recent Orders -->
        <div>
          <div class="flex items-center justify-between mb-4">
            <h2 class="text-lg font-medium text-gray-900">Recent Orders</h2>
            <router-link
              to="/shopper/orders"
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
            <ul
              v-else-if="recentOrders.length > 0"
              class="divide-y divide-gray-200"
            >
              <li
                v-for="order in recentOrders"
                :key="order.id"
                class="p-4 hover:bg-gray-50 transition-colors"
              >
                <div class="flex items-center justify-between">
                  <div class="flex items-center space-x-4">
                    <div
                      class="h-10 w-10 bg-primary-50 rounded-lg flex items-center justify-center text-primary-600"
                    >
                      <i class="ti ti-receipt text-xl"></i>
                    </div>
                    <div>
                      <p class="text-sm font-medium text-gray-900">
                        Order #{{ order.id.slice(0, 8).toUpperCase() }}
                      </p>
                      <p class="text-xs text-gray-500">
                        {{ formatDate(order.createdAt) }}
                      </p>
                    </div>
                  </div>
                  <div class="text-right">
                    <p class="text-sm font-bold text-gray-900">
                      {{ formatCurrency(order.totalAmount) }}
                    </p>
                    <span
                      :class="getStatusClasses(order.status)"
                      class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium mt-1"
                    >
                      {{ order.status }}
                    </span>
                  </div>
                </div>
              </li>
            </ul>
            <div v-else class="p-8 text-center">
              <i class="ti ti-receipt text-4xl text-gray-300 mb-3"></i>
              <p class="text-sm text-gray-500">You have no recent orders.</p>
              <router-link
                to="/shopper/shop"
                class="mt-2 inline-block text-sm font-medium text-primary-600 hover:text-primary-500"
              >
                Start shopping
              </router-link>
            </div>
          </div>
        </div>

        <!-- Recommended Products -->
        <div>
          <div class="flex items-center justify-between mb-4">
            <h2 class="text-lg font-medium text-gray-900">
              Recommended For You
            </h2>
            <router-link
              to="/shopper/shop"
              class="text-sm font-medium text-primary-600 hover:text-primary-500"
            >
              Browse shop
            </router-link>
          </div>
          <div v-if="loadingProducts" class="flex justify-center py-8">
            <i class="ti ti-loader animate-spin text-2xl text-gray-400"></i>
          </div>
          <div
            v-else-if="featuredProducts.length > 0"
            class="grid grid-cols-2 gap-4"
          >
            <router-link
              v-for="product in featuredProducts"
              :key="product.id"
              :to="`/shopper/shop`"
              class="bg-white border border-gray-200 rounded-xl overflow-hidden group hover:shadow-md transition-shadow"
            >
              <div class="aspect-w-1 aspect-h-1 bg-gray-100">
                <div
                  class="w-full h-32 bg-gray-200 flex items-center justify-center text-gray-400 group-hover:bg-gray-100 transition-colors"
                >
                  <i class="ti ti-photo text-3xl"></i>
                </div>
              </div>
              <div class="p-4">
                <h3 class="text-sm font-medium text-gray-900 truncate">
                  {{ product.name }}
                </h3>
                <p v-if="product.category" class="mt-1 text-xs text-gray-500">
                  {{ product.category.name }}
                </p>
                <div class="mt-2 flex items-center justify-between">
                  <span class="text-sm font-bold text-gray-900">{{
                    formatCurrency(product.price)
                  }}</span>
                  <span class="text-primary-600 text-xs">View details</span>
                </div>
              </div>
            </router-link>
          </div>
          <div
            v-else
            class="bg-white border border-gray-200 rounded-xl p-8 text-center"
          >
            <i class="ti ti-package text-4xl text-gray-300 mb-3"></i>
            <p class="text-sm text-gray-500">
              No products available at the moment.
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- Apply for Marketer Modal -->
    <teleport to="body">
      <div
        v-if="showApplyModal"
        class="fixed inset-0 z-50 flex items-center justify-center p-4"
      >
        <div
          class="absolute inset-0 bg-black/30"
          @click="showApplyModal = false"
        ></div>
        <div
          class="relative bg-white rounded-2xl shadow-xl w-full max-w-md p-6"
        >
          <h2 class="text-lg font-semibold text-gray-900 mb-2">
            Apply to Become a Marketer
          </h2>
          <p class="text-sm text-gray-600 mb-4">
            Tell us why you'd like to become a marketer (optional).
          </p>
          <textarea
            v-model="applyNotes"
            rows="4"
            placeholder="Why do you want to become a marketer? (optional)"
            class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
          />
          <div
            v-if="applyError"
            class="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600"
          >
            {{ applyError }}
          </div>
          <div class="flex gap-3 mt-5">
            <button
              type="button"
              @click="showApplyModal = false"
              class="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 text-sm"
            >
              Cancel
            </button>
            <button
              type="button"
              @click="submitApplication"
              :disabled="applySubmitting"
              class="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 text-sm font-medium"
            >
              {{ applySubmitting ? "Submitting..." : "Submit Application" }}
            </button>
          </div>
        </div>
      </div>
    </teleport>
  </DashboardLayout>
</template>

<script setup lang="ts">
import { computed, ref, onMounted } from "vue";
import { useAuthStore } from "@/stores/auth";
import DashboardLayout from "@/layouts/DashboardLayout.vue";
import { ordersService, type Order, type OrderStatus } from "@/services/orders";
import { productsService, type Product } from "@/services/products";
import { marketerService } from "@/services/marketers";
import { useCurrency } from "@/composables/useCurrency";

const { formatCurrency } = useCurrency();
const authStore = useAuthStore();
const user = computed(() => authStore.user);
const marketerStatus = computed(
  () => (user.value as any)?.marketerStatus ?? "NONE",
);

// Recent orders
const recentOrders = ref<Order[]>([]);
const loadingOrders = ref(true);

// Featured products
const featuredProducts = ref<Product[]>([]);
const loadingProducts = ref(true);

const fetchRecentOrders = async () => {
  try {
    loadingOrders.value = true;
    const response = await ordersService.getOrders({
      page: 1,
      limit: 3,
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

const fetchFeaturedProducts = async () => {
  try {
    loadingProducts.value = true;
    const response = await productsService.getProducts({
      page: 1,
      limit: 4,
    });
    featuredProducts.value = response.data;
  } catch (error) {
    console.error("Failed to fetch featured products:", error);
  } finally {
    loadingProducts.value = false;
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
  fetchRecentOrders();
  fetchFeaturedProducts();
});

// ─── Marketer application ────────────────────────────────────────────────────
const showApplyModal = ref(false);
const applyNotes = ref("");
const applySubmitting = ref(false);
const applyError = ref("");

const submitApplication = async () => {
  applySubmitting.value = true;
  applyError.value = "";
  try {
    await marketerService.applyForMarketer(applyNotes.value || undefined);
    showApplyModal.value = false;
    applyNotes.value = "";
    // Refresh user so marketerStatus updates
    await authStore.fetchUser();
  } catch (error: any) {
    applyError.value =
      error.response?.data?.message ||
      "Failed to submit application. Please try again.";
  } finally {
    applySubmitting.value = false;
  }
};
</script>
