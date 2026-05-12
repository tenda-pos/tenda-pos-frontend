<template>
  <DashboardLayout>
    <template #header>
      <div
        class="flex flex-col md:flex-row md:items-center md:justify-between gap-4"
      >
        <div>
          <h1 class="text-2xl font-bold text-gray-900">Marketers</h1>
          <p class="mt-1 text-sm text-gray-500">
            Register and manage marketer accounts.
          </p>
        </div>
        <button
          @click="showCreateModal = true"
          class="bg-primary-600 text-white hover:bg-primary-700 px-4 py-2 rounded-md text-sm font-medium transition-colors"
        >
          <i class="ti ti-user-plus mr-1"></i> Register Marketer
        </button>
      </div>
    </template>

    <div class="p-6">
      <div class="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase"
              >
                Name
              </th>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase"
              >
                Contact
              </th>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase"
              >
                Status
              </th>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase"
              >
                Created
              </th>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase"
              >
                Actions
              </th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100">
            <tr v-if="loading">
              <td
                colspan="5"
                class="px-6 py-8 text-center text-sm text-gray-500"
              >
                Loading marketers...
              </td>
            </tr>
            <tr v-else-if="shoppers.length === 0">
              <td
                colspan="5"
                class="px-6 py-8 text-center text-sm text-gray-500"
              >
                No marketers found.
              </td>
            </tr>
            <tr
              v-for="shopper in shoppers"
              :key="shopper.id"
              class="hover:bg-gray-50"
            >
              <td class="px-6 py-4">
                <p class="text-sm font-medium text-gray-900">
                  {{ shopper.firstName }} {{ shopper.lastName }}
                </p>
                <p class="text-sm text-gray-500">@{{ shopper.username }}</p>
              </td>
              <td class="px-6 py-4">
                <p class="text-sm text-gray-900">{{ shopper.email }}</p>
                <p v-if="shopper.phone" class="text-sm text-gray-500">
                  {{ shopper.phone }}
                </p>
              </td>
              <td class="px-6 py-4">
                <span
                  class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                  :class="
                    shopper.isActive
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-red-100 text-red-800'
                  "
                >
                  {{ shopper.isActive ? "Active" : "Inactive" }}
                </span>
              </td>
              <td class="px-6 py-4 text-sm text-gray-500">
                {{ formatDate(shopper.createdAt) }}
              </td>
              <td class="px-6 py-4">
                <div class="flex items-center gap-3">
                  <button
                    v-if="!shopper.isActive"
                    @click="confirmResendActivation(shopper)"
                    :disabled="resendingId === shopper.id"
                    class="text-blue-600 hover:text-blue-800 text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                    title="Resend activation email"
                  >
                    <i
                      v-if="resendingId === shopper.id"
                      class="ti ti-loader animate-spin"
                    ></i>
                    <i v-else class="ti ti-mail"></i>
                    {{ resendingId === shopper.id ? "Sending..." : "Resend" }}
                  </button>
                  <button
                    @click="editShopper(shopper)"
                    class="text-primary-600 hover:text-primary-800 text-sm font-medium"
                  >
                    Edit
                  </button>
                  <button
                    @click="confirmDeleteShopper(shopper)"
                    class="text-red-600 hover:text-red-800 text-sm font-medium"
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Create Modal -->
    <div
      v-if="showCreateModal"
      class="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4"
    >
      <div
        class="bg-white w-full max-w-md rounded-xl border border-gray-200 p-6"
      >
        <h2 class="text-lg font-semibold text-gray-900 mb-4">
          Register Marketer
        </h2>
        <form class="space-y-3" @submit.prevent="createShopper">
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label for="firstName" class="block text-sm text-gray-700 mb-1"
                >First Name</label
              >
              <input
                id="firstName"
                v-model.trim="form.firstName"
                required
                class="w-full border-gray-300 rounded-md"
              />
            </div>
            <div>
              <label for="lastName" class="block text-sm text-gray-700 mb-1"
                >Last Name</label
              >
              <input
                id="lastName"
                v-model.trim="form.lastName"
                required
                class="w-full border-gray-300 rounded-md"
              />
            </div>
          </div>
          <div>
            <label for="email" class="block text-sm text-gray-700 mb-1"
              >Email</label
            >
            <input
              id="email"
              v-model.trim="form.email"
              type="email"
              required
              class="w-full border-gray-300 rounded-md"
            />
          </div>
          <p class="text-sm text-gray-500">
            An activation email will be sent to the marketer to set their
            password.
          </p>
          <p v-if="errorMessage" class="text-sm text-red-600">
            {{ errorMessage }}
          </p>
          <div class="flex justify-end gap-2 pt-2">
            <button
              type="button"
              @click="closeModal"
              class="px-4 py-2 border border-gray-300 rounded-md text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              :disabled="submitting"
              class="px-4 py-2 bg-primary-600 text-white rounded-md text-sm disabled:opacity-60"
            >
              {{ submitting ? "Creating..." : "Create Marketer" }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Delete Confirmation Modal -->
    <div
      v-if="showDeleteModal"
      class="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4"
    >
      <div
        class="bg-white w-full max-w-md rounded-xl border border-gray-200 p-6"
      >
        <h2 class="text-lg font-semibold text-gray-900 mb-2">
          Delete Marketer
        </h2>
        <p class="text-sm text-gray-600 mb-4">
          Are you sure you want to delete
          <strong
            >{{ shopperToDelete?.firstName }}
            {{ shopperToDelete?.lastName }}</strong
          >? This action cannot be undone, but their data will be preserved in
          reports and order receipts for audit purposes.
        </p>
        <p v-if="deleteErrorMessage" class="text-sm text-red-600 mb-4">
          {{ deleteErrorMessage }}
        </p>
        <div class="flex justify-end gap-2">
          <button
            type="button"
            @click="closeDeleteModal"
            class="px-4 py-2 border border-gray-300 rounded-md text-sm"
          >
            Cancel
          </button>
          <button
            type="button"
            @click="deleteShopper"
            :disabled="deleteSubmitting"
            class="px-4 py-2 bg-red-600 text-white rounded-md text-sm disabled:opacity-60 hover:bg-red-700"
          >
            {{ deleteSubmitting ? "Deleting..." : "Delete Marketer" }}
          </button>
        </div>
      </div>
    </div>

    <!-- Edit Modal -->
    <div
      v-if="showEditModal"
      class="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4"
    >
      <div
        class="bg-white w-full max-w-md rounded-xl border border-gray-200 p-6"
      >
        <h2 class="text-lg font-semibold text-gray-900 mb-4">Edit Marketer</h2>
        <form class="space-y-3" @submit.prevent="updateShopper">
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label
                for="edit-firstName"
                class="block text-sm text-gray-700 mb-1"
                >First Name</label
              >
              <input
                id="edit-firstName"
                v-model.trim="editForm.firstName"
                required
                class="w-full border-gray-300 rounded-md"
              />
            </div>
            <div>
              <label
                for="edit-lastName"
                class="block text-sm text-gray-700 mb-1"
                >Last Name</label
              >
              <input
                id="edit-lastName"
                v-model.trim="editForm.lastName"
                required
                class="w-full border-gray-300 rounded-md"
              />
            </div>
          </div>
          <div>
            <label for="edit-email" class="block text-sm text-gray-700 mb-1"
              >Email</label
            >
            <input
              id="edit-email"
              v-model.trim="editForm.email"
              type="email"
              required
              class="w-full border-gray-300 rounded-md"
            />
            <p
              v-if="editForm.email !== selectedShopper?.email"
              class="text-xs text-amber-600 mt-1"
            >
              Email change requires confirmation from the current email address.
            </p>
          </div>
          <div>
            <label for="edit-phone" class="block text-sm text-gray-700 mb-1"
              >Phone</label
            >
            <input
              id="edit-phone"
              v-model.trim="editForm.phone"
              type="tel"
              class="w-full border-gray-300 rounded-md"
            />
          </div>
          <p v-if="editErrorMessage" class="text-sm text-red-600">
            {{ editErrorMessage }}
          </p>
          <div class="flex justify-end gap-2 pt-2">
            <button
              type="button"
              @click="closeEditModal"
              class="px-4 py-2 border border-gray-300 rounded-md text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              :disabled="editSubmitting"
              class="px-4 py-2 bg-primary-600 text-white rounded-md text-sm disabled:opacity-60"
            >
              {{ editSubmitting ? "Updating..." : "Update Marketer" }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Resend Activation Confirmation Modal -->
    <div
      v-if="showResendModal"
      class="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4"
    >
      <div
        class="bg-white w-full max-w-md rounded-xl border border-gray-200 p-6"
      >
        <h2 class="text-lg font-semibold text-gray-900 mb-2">
          Resend Activation Email
        </h2>
        <p class="text-sm text-gray-600 mb-4">
          Send a new activation email to
          <strong>{{ shopperToResend?.email }}</strong
          >?
        </p>
        <div class="flex justify-end gap-2">
          <button
            type="button"
            @click="closeResendModal"
            class="px-4 py-2 border border-gray-300 rounded-md text-sm"
          >
            Cancel
          </button>
          <button
            type="button"
            @click="resendActivation"
            :disabled="resendingId !== null"
            class="px-4 py-2 bg-blue-600 text-white rounded-md text-sm disabled:opacity-60 hover:bg-blue-700"
          >
            {{ resendingId ? "Sending..." : "Send Email" }}
          </button>
        </div>
      </div>
    </div>
  </DashboardLayout>
</template>

<script setup lang="ts">
import { onMounted, ref } from "vue";
import DashboardLayout from "@/layouts/DashboardLayout.vue";
import { usersService } from "@/services/users";
import { marketerService } from "@/services/marketers";
import { useToast } from "@/composables/useToast";

const toast = useToast();

interface Shopper {
  id: string;
  username: string;
  email: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  role?: string;
  isActive?: boolean;
  marketerStatus?: string;
  customerCount?: number;
  createdAt?: string;
}

const loading = ref(true);
const submitting = ref(false);
const editSubmitting = ref(false);
const deleteSubmitting = ref(false);
const showCreateModal = ref(false);
const showEditModal = ref(false);
const showDeleteModal = ref(false);
const showResendModal = ref(false);
const errorMessage = ref("");
const editErrorMessage = ref("");
const deleteErrorMessage = ref("");
const shoppers = ref<Shopper[]>([]);
const selectedShopper = ref<Shopper | null>(null);
const shopperToDelete = ref<Shopper | null>(null);
const shopperToResend = ref<Shopper | null>(null);
const resendingId = ref<string | null>(null);

const form = ref({
  firstName: "",
  lastName: "",
  email: "",
});

const editForm = ref({
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
});

const loadShoppers = async (): Promise<void> => {
  loading.value = true;
  try {
    const data = await marketerService.getMarketers();
    shoppers.value = data as Shopper[];
  } finally {
    loading.value = false;
  }
};

const closeModal = (): void => {
  showCreateModal.value = false;
  errorMessage.value = "";
  form.value = { firstName: "", lastName: "", email: "" };
};

const closeEditModal = (): void => {
  showEditModal.value = false;
  editErrorMessage.value = "";
  selectedShopper.value = null;
  editForm.value = { firstName: "", lastName: "", email: "", phone: "" };
};

const createShopper = async (): Promise<void> => {
  submitting.value = true;
  errorMessage.value = "";
  try {
    await marketerService.registerMarketer({
      firstName: form.value.firstName,
      lastName: form.value.lastName,
      email: form.value.email,
    });
    closeModal();
    await loadShoppers();
  } catch (error: any) {
    errorMessage.value =
      error?.response?.data?.message ?? "Failed to create marketer";
  } finally {
    submitting.value = false;
  }
};

const closeDeleteModal = (): void => {
  showDeleteModal.value = false;
  deleteErrorMessage.value = "";
  shopperToDelete.value = null;
};

const confirmDeleteShopper = (shopper: Shopper): void => {
  shopperToDelete.value = shopper;
  showDeleteModal.value = true;
};

const deleteShopper = async (): Promise<void> => {
  if (!shopperToDelete.value) return;

  deleteSubmitting.value = true;
  deleteErrorMessage.value = "";
  try {
    await usersService.deleteShopper(shopperToDelete.value.id);
    closeDeleteModal();
    await loadShoppers();
  } catch (error: any) {
    deleteErrorMessage.value =
      error?.response?.data?.message ?? "Failed to delete shopper";
  } finally {
    deleteSubmitting.value = false;
  }
};

const editShopper = (shopper: Shopper): void => {
  selectedShopper.value = shopper;
  editForm.value = {
    firstName: shopper.firstName,
    lastName: shopper.lastName,
    email: shopper.email,
    phone: shopper.phone || "",
  };
  showEditModal.value = true;
};

const updateShopper = async (): Promise<void> => {
  if (!selectedShopper.value) return;

  editSubmitting.value = true;
  editErrorMessage.value = "";
  try {
    await usersService.updateShopper(selectedShopper.value.id, {
      firstName: editForm.value.firstName,
      lastName: editForm.value.lastName,
      email: editForm.value.email,
      phone: editForm.value.phone || null,
    });
    closeEditModal();
    await loadShoppers();
  } catch (error: any) {
    editErrorMessage.value =
      error?.response?.data?.message ?? "Failed to update shopper";
  } finally {
    editSubmitting.value = false;
  }
};

const confirmResendActivation = (shopper: Shopper): void => {
  shopperToResend.value = shopper;
  showResendModal.value = true;
};

const closeResendModal = (): void => {
  showResendModal.value = false;
  shopperToResend.value = null;
};

const resendActivation = async (): Promise<void> => {
  if (!shopperToResend.value) return;

  resendingId.value = shopperToResend.value.id;
  try {
    await usersService.resendActivationEmail(shopperToResend.value.id);
    toast.success(`Activation email sent to ${shopperToResend.value.email}`);
    closeResendModal();
  } catch (error: any) {
    toast.error(
      error?.response?.data?.message ?? "Failed to resend activation email",
    );
  } finally {
    resendingId.value = null;
  }
};

const formatDate = (value?: string): string => {
  if (!value) return "-";
  return new Date(value).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

onMounted(async () => {
  await loadShoppers();
});
</script>
