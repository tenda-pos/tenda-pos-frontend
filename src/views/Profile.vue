<template>
  <DashboardLayout>
    <template #header>
      <div>
        <h1 class="text-2xl font-bold text-gray-900">Your Profile</h1>
        <p class="mt-1 text-sm text-gray-500">
          Manage your account information and security settings
        </p>
      </div>
    </template>

    <div class="max-w-4xl mx-auto p-6 space-y-6">
      <!-- User Info Display -->
      <div class="bg-white shadow rounded-lg">
        <div class="px-6 py-5 border-b border-gray-200">
          <h2 class="text-lg font-medium text-gray-900">Account Information</h2>
        </div>
        <div class="px-6 py-5 space-y-4">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700"
                >Username</label
              >
              <p class="mt-1 text-sm text-gray-900">{{ user?.username }}</p>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700"
                >Email</label
              >
              <p class="mt-1 text-sm text-gray-900">{{ user?.email }}</p>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700"
                >Role</label
              >
              <p class="mt-1 text-sm text-gray-900">{{ user?.role }}</p>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700"
                >Account Created</label
              >
              <p class="mt-1 text-sm text-gray-900">
                {{ formatDate(user?.createdAt) }}
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- Marketer Application (SHOPPER only) -->
      <div v-if="user?.role === 'SHOPPER'" class="bg-white shadow rounded-lg">
        <div class="px-6 py-5 border-b border-gray-200">
          <h2 class="text-lg font-medium text-gray-900">Marketer Program</h2>
        </div>
        <div class="px-6 py-5">
          <!-- Already a Marketer -->
          <div v-if="user?.marketerStatus === 'APPROVED'" class="flex items-center text-green-600">
            <i class="ti ti-check-circle text-2xl mr-3"></i>
            <div>
              <p class="font-medium">You are an approved marketer</p>
              <p class="text-sm text-gray-600">You can now earn commissions on sales</p>
            </div>
          </div>

          <!-- Application Pending -->
          <div v-else-if="user?.marketerStatus === 'PENDING'" class="flex items-center text-yellow-600">
            <i class="ti ti-clock text-2xl mr-3"></i>
            <div>
              <p class="font-medium">Application pending review</p>
              <p class="text-sm text-gray-600">We'll notify you once your application is reviewed</p>
            </div>
          </div>

          <!-- Application Rejected -->
          <div v-else-if="user?.marketerStatus === 'REJECTED'" class="space-y-3">
            <div class="flex items-center text-red-600">
              <i class="ti ti-x-circle text-2xl mr-3"></i>
              <div>
                <p class="font-medium">Application not approved</p>
                <p class="text-sm text-gray-600">You can reapply after addressing the feedback</p>
              </div>
            </div>
            <button
              @click="showMarketerModal = true"
              class="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
            >
              Reapply as Marketer
            </button>
          </div>

          <!-- Not Applied Yet -->
          <div v-else class="space-y-3">
            <p class="text-gray-600">
              Join our marketer program and earn commissions by promoting our products to your network.
            </p>
            <button
              @click="showMarketerModal = true"
              class="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
            >
              <i class="ti ti-briefcase mr-2"></i>
              Become a Marketer
            </button>
          </div>
        </div>
      </div>

      <!-- Edit Profile Form -->
      <div class="bg-white shadow rounded-lg">
        <div class="px-6 py-5 border-b border-gray-200">
          <h2 class="text-lg font-medium text-gray-900">Edit Profile</h2>
        </div>
        <form @submit.prevent="updateProfile" class="px-6 py-5 space-y-4">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label
                for="firstName"
                class="block text-sm font-medium text-gray-700"
                >First Name</label
              >
              <input
                id="firstName"
                v-model="profileForm.firstName"
                type="text"
                class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
            <div>
              <label
                for="lastName"
                class="block text-sm font-medium text-gray-700"
                >Last Name</label
              >
              <input
                id="lastName"
                v-model="profileForm.lastName"
                type="text"
                class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
            <div>
              <label for="phone" class="block text-sm font-medium text-gray-700"
                >Phone</label
              >
              <input
                id="phone"
                v-model="profileForm.phone"
                type="tel"
                class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
          </div>
          <div v-if="profileError" class="text-sm text-red-600">
            {{ profileError }}
          </div>
          <div class="flex justify-end">
            <button
              type="submit"
              :disabled="updatingProfile"
              class="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50"
            >
              <i
                v-if="updatingProfile"
                class="ti ti-loader-2 animate-spin mr-2"
              ></i>
              {{ updatingProfile ? "Saving..." : "Save Changes" }}
            </button>
          </div>
        </form>
      </div>

      <!-- Change Password -->
      <div class="bg-white shadow rounded-lg">
        <div class="px-6 py-5 border-b border-gray-200">
          <h2 class="text-lg font-medium text-gray-900">Change Password</h2>
        </div>
        <form @submit.prevent="changePassword" class="px-6 py-5 space-y-4">
          <div>
            <label
              for="currentPassword"
              class="block text-sm font-medium text-gray-700"
              >Current Password</label
            >
            <input
              id="currentPassword"
              v-model="passwordForm.currentPassword"
              type="password"
              required
              class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
            />
          </div>
          <div>
            <label
              for="newPassword"
              class="block text-sm font-medium text-gray-700"
              >New Password</label
            >
            <input
              id="newPassword"
              v-model="passwordForm.newPassword"
              type="password"
              required
              minlength="8"
              class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
            />
            <div class="mt-2 space-y-1">
              <div
                class="flex items-center text-xs"
                :class="
                  passwordStrength.length ? 'text-green-600' : 'text-gray-400'
                "
              >
                <i
                  :class="passwordStrength.length ? 'ti-check' : 'ti-circle'"
                  class="ti mr-1"
                ></i>
                At least 8 characters
              </div>
              <div
                class="flex items-center text-xs"
                :class="
                  passwordStrength.hasUpperCase
                    ? 'text-green-600'
                    : 'text-gray-400'
                "
              >
                <i
                  :class="
                    passwordStrength.hasUpperCase ? 'ti-check' : 'ti-circle'
                  "
                  class="ti mr-1"
                ></i>
                Contains uppercase letter
              </div>
              <div
                class="flex items-center text-xs"
                :class="
                  passwordStrength.hasLowerCase
                    ? 'text-green-600'
                    : 'text-gray-400'
                "
              >
                <i
                  :class="
                    passwordStrength.hasLowerCase ? 'ti-check' : 'ti-circle'
                  "
                  class="ti mr-1"
                ></i>
                Contains lowercase letter
              </div>
              <div
                class="flex items-center text-xs"
                :class="
                  passwordStrength.hasNumber
                    ? 'text-green-600'
                    : 'text-gray-400'
                "
              >
                <i
                  :class="passwordStrength.hasNumber ? 'ti-check' : 'ti-circle'"
                  class="ti mr-1"
                ></i>
                Contains number
              </div>
            </div>
          </div>
          <div>
            <label
              for="confirmPassword"
              class="block text-sm font-medium text-gray-700"
              >Confirm New Password</label
            >
            <input
              id="confirmPassword"
              v-model="passwordForm.confirmPassword"
              type="password"
              required
              class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
            />
          </div>
          <div v-if="passwordError" class="text-sm text-red-600">
            {{ passwordError }}
          </div>
          <div class="flex justify-end">
            <button
              type="submit"
              :disabled="changingPassword || !passwordsMatch"
              class="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50"
            >
              <i
                v-if="changingPassword"
                class="ti ti-loader-2 animate-spin mr-2"
              ></i>
              {{ changingPassword ? "Changing..." : "Change Password" }}
            </button>
          </div>
        </form>
      </div>

      <!-- MFA Setup (if not cashier with PIN) -->
      <div v-if="user?.role !== 'CASHIER'" class="bg-white shadow rounded-lg">
        <div class="px-6 py-5 border-b border-gray-200">
          <h2 class="text-lg font-medium text-gray-900">
            Two-Factor Authentication
          </h2>
        </div>
        <div class="px-6 py-5">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-900">MFA Status</p>
              <p class="text-sm text-gray-500">
                {{ user?.mfaEnabled ? "Enabled" : "Disabled" }}
              </p>
            </div>
            <router-link
              to="/settings"
              class="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
            >
              Manage MFA
            </router-link>
          </div>
        </div>
      </div>

      <!-- PIN Setup (Cashiers only) -->
      <div v-if="user?.role === 'CASHIER'" class="bg-white shadow rounded-lg">
        <div class="px-6 py-5 border-b border-gray-200">
          <h2 class="text-lg font-medium text-gray-900">PIN Setup</h2>
        </div>
        <div class="px-6 py-5">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-900">PIN Status</p>
              <p class="text-sm text-gray-500">
                {{ user?.pinEnabled ? "Set" : "Not Set" }}
              </p>
            </div>
            <button
              @click="showPinModal = true"
              class="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
            >
              {{ user?.pinEnabled ? "Change PIN" : "Set PIN" }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Marketer Application Modal -->
    <div
      v-if="showMarketerModal"
      class="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4"
    >
      <div class="bg-white w-full max-w-lg rounded-xl p-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">
          Apply to Become a Marketer
        </h2>
        <form @submit.prevent="submitMarketerApplication" class="space-y-4">
          <div>
            <label for="reason" class="block text-sm font-medium text-gray-700 mb-1">
              Why do you want to become a marketer? <span class="text-red-500">*</span>
            </label>
            <textarea
              id="reason"
              v-model="marketerForm.reason"
              required
              rows="4"
              class="w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
              placeholder="Tell us why you're interested in becoming a marketer..."
            ></textarea>
          </div>
          <div>
            <label for="experience" class="block text-sm font-medium text-gray-700 mb-1">
              Relevant experience (optional)
            </label>
            <textarea
              id="experience"
              v-model="marketerForm.experience"
              rows="4"
              class="w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
              placeholder="Any sales, marketing, or related experience..."
            ></textarea>
          </div>
          <div v-if="applicationError" class="text-sm text-red-600">
            {{ applicationError }}
          </div>
          <div class="flex gap-3 justify-end">
            <button
              type="button"
              @click="showMarketerModal = false"
              class="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              :disabled="submittingApplication"
              class="px-4 py-2 bg-primary-600 text-white rounded-md text-sm font-medium hover:bg-primary-700 disabled:opacity-50"
            >
              <span v-if="!submittingApplication">Submit Application</span>
              <span v-else class="flex items-center">
                <i class="ti ti-loader animate-spin mr-2"></i>
                Submitting...
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- PIN Modal -->
    <div
      v-if="showPinModal"
      class="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4"
    >
      <div class="bg-white w-full max-w-md rounded-xl p-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">
          {{ user?.pinEnabled ? "Change PIN" : "Set PIN" }}
        </h2>
        <form @submit.prevent="setPin" class="space-y-4">
          <div>
            <label for="pin" class="block text-sm font-medium text-gray-700"
              >Enter PIN (4-6 digits)</label
            >
            <input
              id="pin"
              v-model="pinForm.pin"
              type="password"
              pattern="[0-9]{4,6}"
              required
              maxlength="6"
              class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
            />
          </div>
          <div>
            <label
              for="confirmPin"
              class="block text-sm font-medium text-gray-700"
              >Confirm PIN</label
            >
            <input
              id="confirmPin"
              v-model="pinForm.confirmPin"
              type="password"
              pattern="[0-9]{4,6}"
              required
              maxlength="6"
              class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
            />
          </div>
          <div v-if="pinError" class="text-sm text-red-600">{{ pinError }}</div>
          <div class="flex gap-3 justify-end">
            <button
              type="button"
              @click="showPinModal = false"
              class="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              :disabled="settingPin"
              class="px-4 py-2 bg-primary-600 text-white rounded-md text-sm font-medium hover:bg-primary-700 disabled:opacity-50"
            >
              <i v-if="settingPin" class="ti ti-loader-2 animate-spin mr-2"></i>
              {{ settingPin ? "Setting..." : "Set PIN" }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </DashboardLayout>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import DashboardLayout from "@/layouts/DashboardLayout.vue";
import { useAuthStore } from "@/stores/auth";
import { useToast } from "@/composables/useToast";
import apiService from "@/services/api";
import type { AuthUser } from "@/types/auth.types";

const authStore = useAuthStore();
const { success, error } = useToast();

const user = computed(() => authStore.user);

// Profile form
const profileForm = ref({
  firstName: "",
  lastName: "",
  phone: "",
});
const updatingProfile = ref(false);
const profileError = ref("");

// Password form
const passwordForm = ref({
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
});
const changingPassword = ref(false);
const passwordError = ref("");

// PIN form
const showPinModal = ref(false);
const pinForm = ref({
  pin: "",
  confirmPin: "",
});
const settingPin = ref(false);
const pinError = ref("");

// Marketer application
const showMarketerModal = ref(false);
const marketerForm = ref({
  reason: "",
  experience: "",
});
const submittingApplication = ref(false);
const applicationError = ref("");

// Password strength
const passwordStrength = computed(() => ({
  length: passwordForm.value.newPassword.length >= 8,
  hasUpperCase: /[A-Z]/.test(passwordForm.value.newPassword),
  hasLowerCase: /[a-z]/.test(passwordForm.value.newPassword),
  hasNumber: /[0-9]/.test(passwordForm.value.newPassword),
}));

const passwordsMatch = computed(
  () =>
    passwordForm.value.newPassword === passwordForm.value.confirmPassword &&
    passwordForm.value.newPassword.length >= 8,
);

const formatDate = (dateString?: string) => {
  if (!dateString) return "N/A";
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

const updateProfile = async () => {
  updatingProfile.value = true;
  profileError.value = "";
  try {
    await apiService.patch(`/users/${user.value?.id}`, profileForm.value);
    // Reload user data
    const updatedUser = await apiService.get<AuthUser>(`/users/${user.value?.id}`);
    authStore.user = updatedUser;
    success("Profile updated successfully");
  } catch (err: any) {
    profileError.value =
      err.response?.data?.message || "Failed to update profile";
    error("Failed to update profile");
  } finally {
    updatingProfile.value = false;
  }
};

const submitMarketerApplication = async () => {
  submittingApplication.value = true;
  applicationError.value = "";
  try {
    await apiService.post("/marketer/apply", {
      reason: marketerForm.value.reason,
      experience: marketerForm.value.experience,
    });
    success("Application submitted successfully! We'll review it soon.");
    showMarketerModal.value = false;
    marketerForm.value = { reason: "", experience: "" };
    // Reload user data to get updated marketer status
    const updatedUser = await apiService.get<AuthUser>(`/users/${user.value?.id}`);
    authStore.user = updatedUser;
  } catch (err: any) {
    applicationError.value =
      err.response?.data?.message || "Failed to submit application";
    error("Failed to submit application");
  } finally {
    submittingApplication.value = false;
  }
};

const changePassword = async () => {
  if (!passwordsMatch.value) {
    passwordError.value = "Passwords do not match";
    return;
  }

  changingPassword.value = true;
  passwordError.value = "";
  try {
    await apiService.post("/auth/change-password", {
      currentPassword: passwordForm.value.currentPassword,
      newPassword: passwordForm.value.newPassword,
    });
    success("Password changed successfully");
    passwordForm.value = {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    };
  } catch (err: any) {
    passwordError.value =
      err.response?.data?.message || "Failed to change password";
    error("Failed to change password");
  } finally {
    changingPassword.value = false;
  }
};

const setPin = async () => {
  if (pinForm.value.pin !== pinForm.value.confirmPin) {
    pinError.value = "PINs do not match";
    return;
  }

  if (!/^[0-9]{4,6}$/.test(pinForm.value.pin)) {
    pinError.value = "PIN must be 4-6 digits";
    return;
  }

  settingPin.value = true;
  pinError.value = "";
  try {
    await apiService.post("/auth/enable-pin", { pin: pinForm.value.pin });
    await authStore.refreshUser();
    success("PIN set successfully");
    showPinModal.value = false;
    pinForm.value = { pin: "", confirmPin: "" };
  } catch (err: any) {
    pinError.value = err.response?.data?.message || "Failed to set PIN";
    error("Failed to set PIN");
  } finally {
    settingPin.value = false;
  }
};

onMounted(() => {
  if (user.value) {
    profileForm.value = {
      firstName: user.value.firstName || "",
      lastName: user.value.lastName || "",
      phone: user.value.phone || "",
    };
  }
});
</script>
