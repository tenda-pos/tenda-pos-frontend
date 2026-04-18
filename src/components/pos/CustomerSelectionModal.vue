<template>
  <dialog
    ref="dialogRef"
    class="rounded-lg shadow-xl backdrop:bg-gray-500 backdrop:bg-opacity-75 p-0 max-w-lg w-full"
    aria-labelledby="modal-title"
    @click.self="closeModal"
  >
    <div class="bg-white rounded-lg overflow-hidden">
      <div class="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-lg font-medium text-gray-900" id="modal-title">
            {{ mode === "search" ? "Select Customer" : "Create New Customer" }}
          </h3>
          <button @click="closeModal" class="text-gray-400 hover:text-gray-500">
            <i class="ti ti-x text-xl"></i>
          </button>
        </div>

        <!-- Mode Toggle -->
        <div class="flex gap-2 mb-4">
          <button
            @click="mode = 'search'"
            :class="[
              'flex-1 px-4 py-2 text-sm font-medium rounded-lg transition-colors',
              mode === 'search'
                ? 'bg-primary-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200',
            ]"
          >
            <i class="ti ti-search mr-2"></i>
            Search Customer
          </button>
          <button
            @click="mode = 'create'"
            :class="[
              'flex-1 px-4 py-2 text-sm font-medium rounded-lg transition-colors',
              mode === 'create'
                ? 'bg-primary-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200',
            ]"
          >
            <i class="ti ti-user-plus mr-2"></i>
            Create New
          </button>
        </div>

        <!-- Search Mode -->
        <div v-if="mode === 'search'" class="space-y-4">
          <div>
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Search by name, email, phone, or customer number..."
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              @input="debouncedSearch"
            />
          </div>

          <div v-if="searching" class="flex justify-center py-8">
            <i class="ti ti-loader animate-spin text-2xl text-primary-500"></i>
          </div>

          <div
            v-else-if="searchResults.length === 0 && searchQuery"
            class="text-center py-8 text-gray-500"
          >
            <i class="ti ti-user-off text-4xl mb-2"></i>
            <p>No customers found</p>
          </div>

          <div
            v-else-if="searchResults.length > 0"
            class="max-h-64 overflow-y-auto space-y-2"
          >
            <div
              v-for="customer in searchResults"
              :key="customer.id"
              @click="selectCustomer(customer)"
              class="p-3 border border-gray-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 cursor-pointer transition-colors"
            >
              <div class="flex items-center justify-between">
                <div>
                  <p class="font-medium text-gray-900">
                    {{ customer.firstName }} {{ customer.lastName }}
                  </p>
                  <p class="text-sm text-gray-500">{{ customer.email }}</p>
                  <p class="text-xs text-gray-400">
                    {{ customer.phone || "No phone" }}
                  </p>
                </div>
                <div class="text-right">
                  <p class="text-xs text-gray-500">Customer #</p>
                  <p class="text-sm font-mono text-gray-700">
                    {{ customer.customerNumber }}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Create Mode -->
        <form v-else @submit.prevent="createCustomer" class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label
                for="firstName"
                class="block text-sm font-medium text-gray-700 mb-1"
                >First Name *</label
              >
              <input
                id="firstName"
                v-model="newCustomer.firstName"
                type="text"
                required
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
            <div>
              <label
                for="lastName"
                class="block text-sm font-medium text-gray-700 mb-1"
                >Last Name *</label
              >
              <input
                id="lastName"
                v-model="newCustomer.lastName"
                type="text"
                required
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label
              for="email"
              class="block text-sm font-medium text-gray-700 mb-1"
              >Email *</label
            >
            <input
              id="email"
              v-model="newCustomer.email"
              type="email"
              required
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <div>
            <label
              for="phone"
              class="block text-sm font-medium text-gray-700 mb-1"
              >Phone</label
            >
            <input
              id="phone"
              v-model="newCustomer.phone"
              type="tel"
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <div>
            <label
              for="tinNumber"
              class="block text-sm font-medium text-gray-700 mb-1"
              >TIN (Tax ID)</label
            >
            <input
              id="tinNumber"
              v-model="newCustomer.tinNumber"
              type="text"
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <div>
            <label
              for="vrn"
              class="block text-sm font-medium text-gray-700 mb-1"
              >VRN</label
            >
            <input
              id="vrn"
              v-model="newCustomer.vrn"
              type="text"
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <div
            v-if="error"
            class="p-3 bg-red-50 border border-red-200 rounded-lg"
          >
            <p class="text-sm text-red-600">{{ error }}</p>
          </div>

          <div class="flex gap-3 pt-4">
            <button
              type="button"
              @click="closeModal"
              class="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              :disabled="creating"
              class="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <i v-if="creating" class="ti ti-loader animate-spin mr-2"></i>
              {{ creating ? "Creating..." : "Create Customer" }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </dialog>
</template>

<script setup lang="ts">
import { ref, watch } from "vue";
import apiService from "@/services/api";

interface Customer {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  tinNumber?: string;
  vrn?: string;
  customerNumber: string;
}

interface Props {
  show: boolean;
}

const props = defineProps<Props>();
const emit = defineEmits<{
  close: [];
  select: [customer: Customer];
}>();

const dialogRef = ref<HTMLDialogElement | null>(null);
const mode = ref<"search" | "create">("search");
const searchQuery = ref("");
const searchResults = ref<Customer[]>([]);
const searching = ref(false);
const creating = ref(false);
const error = ref("");

const newCustomer = ref({
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  tinNumber: "",
  vrn: "",
});

let searchTimeout: any = null;

const debouncedSearch = () => {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(async () => {
    if (!searchQuery.value.trim()) {
      searchResults.value = [];
      return;
    }

    searching.value = true;
    try {
      const response = await apiService.get<Customer[]>("/users/search", {
        params: {
          q: searchQuery.value,
          role: "SHOPPER",
          limit: 10,
        },
      });
      searchResults.value = response;
    } catch (err) {
      console.error("Search failed:", err);
      searchResults.value = [];
    } finally {
      searching.value = false;
    }
  }, 300);
};

const selectCustomer = (customer: Customer) => {
  emit("select", customer);
  closeModal();
};

const createCustomer = async () => {
  error.value = "";
  creating.value = true;

  try {
    const response = await apiService.post<Customer>(
      "/users/create-customer",
      newCustomer.value,
    );
    emit("select", response);
    closeModal();
    resetForm();
  } catch (err: any) {
    error.value = err.response?.data?.message || "Failed to create customer";
  } finally {
    creating.value = false;
  }
};

const closeModal = () => {
  dialogRef.value?.close();
  emit("close");
  resetForm();
};

const resetForm = () => {
  mode.value = "search";
  searchQuery.value = "";
  searchResults.value = [];
  newCustomer.value = {
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    tinNumber: "",
    vrn: "",
  };
  error.value = "";
};

watch(
  () => props.show,
  (newVal) => {
    if (newVal) {
      dialogRef.value?.showModal();
    } else {
      dialogRef.value?.close();
      resetForm();
    }
  },
);
</script>
