<template>
  <DashboardLayout>
    <template #header>
      <div
        class="flex flex-col md:flex-row md:items-center md:justify-between gap-4"
      >
        <div>
          <h1 class="text-2xl font-bold text-gray-900">Shop</h1>
          <p class="mt-1 text-sm text-gray-500">
            Browse our products and find what you need.
          </p>
        </div>
        <div class="flex items-center gap-3">
          <div class="relative">
            <button
              @click="showCart = !showCart"
              class="bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 px-4 py-2 rounded-md text-sm font-medium transition-colors inline-flex items-center shadow-sm relative"
            >
              <i class="ti ti-shopping-cart mr-2"></i> Cart
              <span
                v-if="cartItems.length > 0"
                class="absolute -top-2 -right-2 bg-primary-600 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center"
              >
                {{ cartItems.length }}
              </span>
            </button>
          </div>
        </div>
      </div>
    </template>

    <div class="p-6">
      <!-- Search & Filters -->
      <div
        class="bg-white p-4 rounded-xl border border-gray-200 mb-6 flex flex-col sm:flex-row gap-4 justify-between items-center"
      >
        <div class="relative w-full sm:max-w-md">
          <div
            class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"
          >
            <i class="ti ti-search text-gray-400"></i>
          </div>
          <input
            v-model="searchQuery"
            type="text"
            class="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
            placeholder="Search products..."
            @input="debounceSearch"
          />
        </div>
        <div class="flex items-center gap-3 w-full sm:w-auto">
          <select
            v-model="categoryFilter"
            @change="fetchProducts"
            class="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md"
          >
            <option value="">All Categories</option>
            <option
              v-for="category in categories"
              :key="category.id"
              :value="category.id"
            >
              {{ category.name }}
            </option>
          </select>
          <select
            v-model="sortBy"
            @change="fetchProducts"
            class="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md"
          >
            <option value="name">Name</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      <!-- Products Grid -->
      <div v-if="loading" class="flex justify-center items-center py-20">
        <i class="ti ti-loader animate-spin text-4xl text-primary-500"></i>
      </div>
      <div v-else-if="products.length === 0" class="text-center py-20">
        <i class="ti ti-package text-6xl text-gray-300 mb-4"></i>
        <h3 class="text-lg font-medium text-gray-900 mb-2">
          No products found
        </h3>
        <p class="text-gray-500">
          Try adjusting your search or filter criteria.
        </p>
      </div>
      <div
        v-else
        class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
      >
        <div
          v-for="product in products"
          :key="product.id"
          class="bg-white border border-gray-200 rounded-xl overflow-hidden hover:shadow-lg transition-shadow group"
        >
          <!-- Product Image Placeholder -->
          <div class="aspect-w-1 aspect-h-1 bg-gray-100 relative">
            <div
              class="w-full h-48 bg-gray-100 flex items-center justify-center text-gray-400 group-hover:bg-gray-50 transition-colors"
            >
              <i class="ti ti-photo text-4xl"></i>
            </div>
            <!-- Out of stock badge -->
            <div
              v-if="product.trackStock && product.stockLevel <= 0"
              class="absolute inset-0 bg-white/80 flex items-center justify-center backdrop-blur-[1px]"
            >
              <span
                class="bg-red-100 text-red-800 text-sm font-bold px-3 py-1 rounded-full"
                >Out of Stock</span
              >
            </div>
          </div>

          <!-- Product Info -->
          <div class="p-4">
            <div class="mb-2">
              <span v-if="product.category" class="text-xs text-gray-500">{{
                product.category.name
              }}</span>
            </div>
            <h3 class="text-sm font-medium text-gray-900 mb-1 line-clamp-2">
              {{ product.name }}
            </h3>
            <p class="text-xs text-gray-500 mb-3 line-clamp-2">
              {{ product.description || "No description available" }}
            </p>

            <div class="flex items-center justify-between">
              <div>
                <span class="text-lg font-bold text-gray-900">{{
                  formatCurrency(product.price)
                }}</span>
                <p
                  v-if="product.trackStock && product.stockLevel > 0"
                  class="text-xs text-gray-500"
                >
                  {{ product.stockLevel }} in stock
                </p>
              </div>
              <button
                @click="addToCart(product)"
                :disabled="product.trackStock && product.stockLevel <= 0"
                class="text-primary-600 hover:text-primary-800 bg-primary-50 hover:bg-primary-100 p-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                title="Add to cart"
              >
                <i class="ti ti-shopping-cart-plus text-xl"></i>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Pagination -->
      <div v-if="totalPages > 1" class="mt-8 flex justify-center">
        <nav class="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
          <button
            @click="changePage(currentPage - 1)"
            :disabled="currentPage === 1"
            class="relative inline-flex items-center px-3 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
          >
            <i class="ti ti-chevron-left"></i>
          </button>
          <button
            v-for="page in displayedPages"
            :key="page"
            @click="changePage(page)"
            class="relative inline-flex items-center px-4 py-2 border text-sm font-medium"
            :class="[
              currentPage === page
                ? 'z-10 bg-primary-50 border-primary-500 text-primary-600'
                : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50',
            ]"
          >
            {{ page }}
          </button>
          <button
            @click="changePage(currentPage + 1)"
            :disabled="currentPage === totalPages"
            class="relative inline-flex items-center px-3 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
          >
            <i class="ti ti-chevron-right"></i>
          </button>
        </nav>
      </div>
    </div>

    <!-- Cart Sidebar -->
    <div
      v-if="showCart"
      class="fixed inset-0 bg-gray-500 bg-opacity-75 z-50"
      @click.self="showCart = false"
    >
      <div
        class="absolute right-0 top-0 h-full w-full max-w-md bg-white shadow-xl flex flex-col"
      >
        <!-- Cart Header -->
        <div
          class="p-4 border-b border-gray-200 flex justify-between items-center"
        >
          <h2 class="text-lg font-bold text-gray-900">Your Cart</h2>
          <button
            @click="showCart = false"
            class="text-gray-400 hover:text-gray-500"
          >
            <i class="ti ti-x text-xl"></i>
          </button>
        </div>

        <!-- Cart Items -->
        <div class="flex-1 overflow-y-auto p-4">
          <div v-if="cartItems.length === 0" class="text-center py-12">
            <i class="ti ti-shopping-cart text-5xl text-gray-200 mb-4"></i>
            <p class="text-gray-500">Your cart is empty</p>
          </div>
          <ul v-else class="space-y-4">
            <li
              v-for="(item, index) in cartItems"
              :key="index"
              class="flex items-center gap-4 bg-gray-50 p-3 rounded-lg"
            >
              <div class="flex-1">
                <h4 class="text-sm font-medium text-gray-900">
                  {{ item.product.name }}
                </h4>
                <p class="text-xs text-gray-500">
                  {{ formatCurrency(item.product.price) }} each
                </p>
              </div>
              <div class="flex items-center gap-2">
                <button
                  @click="updateCartQuantity(index, item.quantity - 1)"
                  class="p-1 text-gray-400 hover:text-gray-600"
                >
                  <i class="ti ti-minus"></i>
                </button>
                <span class="w-8 text-center text-sm font-medium">{{
                  item.quantity
                }}</span>
                <button
                  @click="updateCartQuantity(index, item.quantity + 1)"
                  class="p-1 text-gray-400 hover:text-gray-600"
                >
                  <i class="ti ti-plus"></i>
                </button>
              </div>
              <p class="text-sm font-bold text-gray-900 w-20 text-right">
                {{ formatCurrency(item.product.price * item.quantity) }}
              </p>
              <button
                @click="removeFromCart(index)"
                class="text-red-400 hover:text-red-600 p-1"
              >
                <i class="ti ti-trash"></i>
              </button>
            </li>
          </ul>
        </div>

        <!-- Cart Footer -->
        <div
          v-if="cartItems.length > 0"
          class="p-4 border-t border-gray-200 bg-gray-50"
        >
          <div class="flex justify-between mb-4">
            <span class="text-gray-700">Subtotal</span>
            <span class="text-lg font-bold text-gray-900"
              >${{ cartTotal.toFixed(2) }}</span
            >
          </div>
          <p class="text-xs text-gray-500 mb-4">
            Shipping and taxes calculated at checkout.
          </p>
          <button
            @click="checkout"
            class="w-full bg-primary-600 text-white hover:bg-primary-700 px-4 py-3 rounded-md text-sm font-medium transition-colors"
          >
            Proceed to Checkout
          </button>
        </div>
      </div>
    </div>

    <!-- Checkout Modal -->
    <div
      v-if="showCheckout"
      class="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50"
      @click.self="showCheckout = false"
    >
      <div class="bg-white rounded-xl max-w-md w-full mx-4 p-6">
        <h3 class="text-lg font-bold text-gray-900 mb-4">Checkout</h3>

        <div class="mb-4">
          <label
            for="customer-name"
            class="block text-sm font-medium text-gray-700 mb-1"
            >Your Name</label
          >
          <input
            id="customer-name"
            type="text"
            v-model="customerName"
            class="w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
            placeholder="John Doe"
          />
        </div>

        <div class="mb-4">
          <label
            for="customer-email"
            class="block text-sm font-medium text-gray-700 mb-1"
            >Email (for receipt)</label
          >
          <input
            id="customer-email"
            type="email"
            v-model="customerEmail"
            class="w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
            placeholder="john@example.com"
          />
        </div>

        <div class="mb-6 p-4 bg-gray-50 rounded-lg">
          <div class="flex justify-between mb-2">
            <span class="text-gray-600">Items ({{ cartItems.length }})</span>
            <span class="font-medium">{{ formatCurrency(cartTotal) }}</span>
          </div>
          <div class="flex justify-between text-lg font-bold">
            <span>Total</span>
            <span class="text-primary-600">{{
              formatCurrency(cartTotal)
            }}</span>
          </div>
        </div>

        <div class="flex justify-end gap-3">
          <button
            @click="showCheckout = false"
            class="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            @click="submitOrder"
            :disabled="submitting"
            class="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 disabled:opacity-50"
          >
            {{ submitting ? "Processing..." : "Place Order" }}
          </button>
        </div>
      </div>
    </div>

    <!-- Order Success Modal -->
    <div
      v-if="showSuccess"
      class="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50"
    >
      <div class="bg-white rounded-xl max-w-sm w-full mx-4 p-6 text-center">
        <div
          class="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4"
        >
          <i class="ti ti-check text-3xl text-green-600"></i>
        </div>
        <h3 class="text-lg font-bold text-gray-900 mb-2">Order Placed!</h3>
        <p class="text-sm text-gray-500 mb-4">
          Your order has been successfully placed. You'll receive a confirmation
          email shortly.
        </p>
        <button
          @click="closeSuccess"
          class="w-full bg-primary-600 text-white hover:bg-primary-700 px-4 py-2 rounded-md text-sm font-medium transition-colors"
        >
          Continue Shopping
        </button>
      </div>
    </div>
  </DashboardLayout>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import DashboardLayout from "@/layouts/DashboardLayout.vue";
import {
  productsService,
  type Product,
  type Category,
} from "@/services/products";
import { ordersService } from "@/services/orders";
import { useCurrency } from "@/composables/useCurrency";

const { formatCurrency } = useCurrency();

// Products
const products = ref<Product[]>([]);
const categories = ref<Category[]>([]);
const loading = ref(true);

// Pagination
const currentPage = ref(1);
const limit = ref(12);
const totalPages = ref(1);
const totalProducts = ref(0);

// Filters
const searchQuery = ref("");
const categoryFilter = ref("");
const sortBy = ref("name");

let searchTimeout: ReturnType<typeof setTimeout>;

const debounceSearch = () => {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => {
    currentPage.value = 1;
    fetchProducts();
  }, 300);
};

// Cart
const showCart = ref(false);
const cartItems = ref<Array<{ product: Product; quantity: number }>>([]);

const cartTotal = computed(() => {
  return cartItems.value.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0,
  );
});

const addToCart = (product: Product) => {
  const existingIndex = cartItems.value.findIndex(
    (item) => item.product.id === product.id,
  );
  if (existingIndex >= 0) {
    cartItems.value[existingIndex].quantity++;
  } else {
    cartItems.value.push({ product, quantity: 1 });
  }
};

const updateCartQuantity = (index: number, quantity: number) => {
  if (quantity <= 0) {
    cartItems.value.splice(index, 1);
  } else {
    cartItems.value[index].quantity = quantity;
  }
};

const removeFromCart = (index: number) => {
  cartItems.value.splice(index, 1);
};

// Checkout
const showCheckout = ref(false);
const customerName = ref("");
const customerEmail = ref("");
const submitting = ref(false);
const showSuccess = ref(false);

const checkout = () => {
  showCart.value = false;
  showCheckout.value = true;
};

const submitOrder = async () => {
  if (cartItems.value.length === 0) return;

  submitting.value = true;
  try {
    await ordersService.createOrder({
      customerName: customerName.value || undefined,
      customerEmail: customerEmail.value || undefined,
      items: cartItems.value.map((item) => ({
        productId: item.product.id,
        quantity: item.quantity,
      })),
      idempotencyKey: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    });

    // Clear cart and show success
    cartItems.value = [];
    customerName.value = "";
    customerEmail.value = "";
    showCheckout.value = false;
    showSuccess.value = true;
  } catch (error) {
    console.error("Failed to place order:", error);
    alert("Failed to place order. Please try again.");
  } finally {
    submitting.value = false;
  }
};

const closeSuccess = () => {
  showSuccess.value = false;
};

// Pagination
const displayedPages = computed(() => {
  const pages: number[] = [];
  const start = Math.max(1, currentPage.value - 2);
  const end = Math.min(totalPages.value, currentPage.value + 2);
  for (let i = start; i <= end; i++) pages.push(i);
  return pages;
});

const changePage = (page: number) => {
  if (page >= 1 && page <= totalPages.value) {
    currentPage.value = page;
    fetchProducts();
  }
};

// Fetch data
const fetchCategories = async () => {
  try {
    categories.value = await productsService.getCategories();
  } catch (error) {
    console.error("Failed to fetch categories:", error);
  }
};

const fetchProducts = async () => {
  try {
    loading.value = true;
    const query: Record<string, unknown> = {
      page: currentPage.value,
      limit: limit.value,
    };

    if (searchQuery.value) query.search = searchQuery.value;
    if (categoryFilter.value) query.categoryId = categoryFilter.value;

    // Handle sorting
    if (sortBy.value === "price-asc") {
      query.sortBy = "price";
      query.sortOrder = "asc";
    } else if (sortBy.value === "price-desc") {
      query.sortBy = "price";
      query.sortOrder = "desc";
    } else {
      query.sortBy = "name";
      query.sortOrder = "asc";
    }

    const response = await productsService.getProducts(query);
    products.value = response.data;
    totalPages.value = response.meta.totalPages;
    totalProducts.value = response.meta.total;
  } catch (error) {
    console.error("Failed to fetch products:", error);
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  fetchCategories();
  fetchProducts();
});
</script>
