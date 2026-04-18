<template>
  <div class="min-h-screen bg-gray-50">
    <div class="w-full lg:flex">
      <!-- Desktop Sidebar -->
      <aside
        class="hidden lg:flex lg:flex-col lg:fixed lg:left-0 lg:top-0 lg:bottom-0 bg-white border-r border-gray-200 transition-all duration-200 z-40"
        :class="isSidebarExpanded ? 'lg:w-72' : 'lg:w-20'"
        @mouseenter="onDesktopSidebarMouseEnter"
        @mouseleave="onDesktopSidebarMouseLeave"
      >
        <div
          class="h-16 px-4 border-b border-gray-200 flex items-center justify-between gap-2"
        >
          <div class="flex items-center gap-2 min-w-0">
            <router-link :to="dashboardHomePath" aria-label="Go to dashboard">
              <AppLogo :height="40" v-show="isSidebarExpanded" />
            </router-link>
          </div>
          <button
            type="button"
            @click="toggleDesktopSidebar"
            class="h-8 w-8 rounded-md border border-gray-200 text-gray-500 hover:bg-gray-50 hover:text-gray-700 flex items-center justify-center"
            :aria-label="
              isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'
            "
          >
            <i
              :class="
                isSidebarCollapsed
                  ? 'ti ti-layout-sidebar-right-expand'
                  : 'ti ti-layout-sidebar-left-collapse'
              "
            ></i>
          </button>
        </div>
        <nav
          aria-label="Sidebar navigation"
          class="p-4 space-y-1 overflow-y-auto"
        >
          <router-link
            v-for="item in navigationItems"
            :key="`desktop-${item.name}`"
            :to="item.path"
            class="flex items-center px-3 py-2.5 rounded-md text-sm font-medium transition-colors"
            :title="!isSidebarExpanded ? item.name : ''"
            :class="[
              !isSidebarExpanded ? 'justify-center' : '',
              $route.path === item.path ||
              $route.path.startsWith(item.path + '/')
                ? 'bg-primary-50 text-primary-700'
                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900',
            ]"
          >
            <i
              :class="[
                item.icon,
                isSidebarExpanded ? 'mr-3 text-lg' : 'text-lg',
                $route.path === item.path ||
                $route.path.startsWith(item.path + '/')
                  ? 'text-primary-600'
                  : 'text-gray-400',
              ]"
            ></i>
            <span v-show="isSidebarExpanded">{{ item.name }}</span>
          </router-link>

          <button
            v-if="showUpdateBadge"
            type="button"
            @click="handleApplyUpdate"
            :disabled="isApplyingUpdate"
            class="w-full mt-4 flex items-center px-3 py-2.5 rounded-md text-sm font-medium transition-colors bg-amber-50 text-amber-800 hover:bg-amber-100 disabled:opacity-50"
            :title="!isSidebarExpanded ? 'Update available' : ''"
          >
            <i
              :class="[
                'ti ti-refresh-alert',
                isSidebarExpanded ? 'mr-3 text-lg' : 'text-lg',
                isApplyingUpdate ? 'animate-spin' : '',
              ]"
            ></i>
            <span v-show="isSidebarExpanded">{{
              isApplyingUpdate ? "Updating..." : "Update available"
            }}</span>
          </button>
        </nav>
      </aside>

      <!-- Main Column -->
      <div
        class="min-w-0 flex-1 flex flex-col transition-[margin] duration-200"
        :class="isSidebarExpanded ? 'lg:ml-72' : 'lg:ml-20'"
      >
        <!-- Top Bar -->
        <nav
          aria-label="Top navigation"
          class="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-30"
        >
          <div class="w-full px-4 sm:px-6 lg:px-8">
            <div class="flex justify-between h-16">
              <div class="flex items-center gap-3">
                <!-- Mobile menu button -->
                <button
                  @click="mobileMenuOpen = !mobileMenuOpen"
                  class="inline-flex lg:hidden items-center justify-center p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary-500"
                >
                  <span class="sr-only">Open main menu</span>
                  <i
                    :class="mobileMenuOpen ? 'ti ti-x' : 'ti ti-menu-2'"
                    class="text-2xl"
                  ></i>
                </button>

                <div class="flex-shrink-0 flex items-center gap-2 lg:hidden">
                  <router-link
                    :to="dashboardHomePath"
                    aria-label="Go to dashboard"
                  >
                    <AppLogo :height="32" />
                  </router-link>
                </div>
              </div>

              <!-- User Menu & Actions -->
              <div class="flex items-center space-x-2 sm:space-x-4">
                <router-link
                  v-if="
                    (authStore.isAdmin ||
                      authStore.isCashier ||
                      authStore.isMarketer) &&
                    $route.path !== '/cashier/pos' &&
                    $route.path !== '/marketer/pos'
                  "
                  :to="authStore.isMarketer ? '/marketer/pos' : '/cashier/pos'"
                  class="inline-flex items-center bg-primary-600 text-white hover:bg-primary-700 px-3 py-2 rounded-md text-sm font-semibold transition-colors shadow-sm"
                >
                  <i class="ti ti-device-desktop mr-2"></i>
                  View POS
                </router-link>

                <!-- Role Badge -->
                <span
                  class="hidden md:inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border"
                  :class="{
                    'bg-purple-50 text-purple-700 border-purple-200':
                      authStore.isAdmin,
                    'bg-blue-50 text-blue-700 border-blue-200':
                      authStore.isCashier,
                    'bg-amber-50 text-amber-700 border-amber-200':
                      authStore.isMarketer,
                    'bg-emerald-50 text-emerald-700 border-emerald-200':
                      authStore.isShopper && !authStore.isMarketer,
                  }"
                >
                  <i
                    class="ti mr-1"
                    :class="{
                      'ti ti-shield-check': authStore.isAdmin,
                      'ti ti-cash': authStore.isCashier,
                      'ti ti-star': authStore.isMarketer,
                      'ti ti-shopping-cart':
                        authStore.isShopper && !authStore.isMarketer,
                    }"
                  ></i>
                  {{ roleDisplay }}
                </span>

                <button
                  v-if="showUpdateBadge"
                  type="button"
                  @click="handleApplyUpdate"
                  :disabled="isApplyingUpdate"
                  class="relative p-2 text-amber-600 hover:text-amber-700 rounded-full hover:bg-amber-50 transition-colors disabled:opacity-50"
                  title="Apply app update"
                >
                  <span class="sr-only">Apply app update</span>
                  <i
                    :class="[
                      'ti ti-refresh-alert text-xl',
                      isApplyingUpdate ? 'animate-spin' : '',
                    ]"
                  ></i>
                  <span
                    class="absolute -top-0.5 -right-0.5 inline-flex items-center justify-center w-4 h-4 text-[10px] font-bold rounded-full bg-red-500 text-white"
                    >1</span
                  >
                </button>

                <!-- Profile Dropdown -->
                <div class="relative ml-3">
                  <button
                    @click.stop="profileDropdownOpen = !profileDropdownOpen"
                    class="flex items-center max-w-xs bg-white rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 p-1 border border-gray-200 hover:bg-gray-50 transition-colors"
                  >
                    <span class="sr-only">Open user menu</span>
                    <div
                      class="h-8 w-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-semibold"
                    >
                      {{ userInitials }}
                    </div>
                  </button>

                  <!-- Dropdown Menu -->
                  <transition
                    enter-active-class="transition ease-out duration-100"
                    enter-from-class="transform opacity-0 scale-95"
                    enter-to-class="transform opacity-100 scale-100"
                    leave-active-class="transition ease-in duration-75"
                    leave-from-class="transform opacity-100 scale-100"
                    leave-to-class="transform opacity-0 scale-95"
                  >
                    <div
                      v-show="profileDropdownOpen"
                      v-click-outside="() => (profileDropdownOpen = false)"
                      class="origin-top-right absolute right-0 mt-2 w-48 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 divide-y divide-gray-100 z-50"
                    >
                      <div class="px-4 py-3">
                        <p class="text-sm text-gray-900 truncate font-medium">
                          {{ user?.username || "User" }}
                        </p>
                        <p class="text-sm font-medium text-gray-500 truncate">
                          {{ user?.email }}
                        </p>
                      </div>
                      <div class="py-1">
                        <router-link
                          to="/profile"
                          @click="profileDropdownOpen = false"
                          class="group flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-primary-600"
                        >
                          <i
                            class="ti ti-user mr-3 text-gray-400 group-hover:text-primary-500 text-lg"
                          ></i>
                          Your Profile
                        </router-link>
                        <router-link
                          to="/settings"
                          @click="profileDropdownOpen = false"
                          class="group flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-primary-600"
                        >
                          <i
                            class="ti ti-settings mr-3 text-gray-400 group-hover:text-primary-500 text-lg"
                          ></i>
                          Settings
                        </router-link>
                      </div>
                      <div class="py-1">
                        <button
                          @click="handleLogout"
                          class="group flex w-full items-center px-4 py-2 text-sm text-red-700 hover:bg-red-50 transition-colors"
                        >
                          <i
                            class="ti ti-logout mr-3 text-red-400 group-hover:text-red-500 text-lg"
                          ></i>
                          Sign out
                        </button>
                      </div>
                    </div>
                  </transition>
                </div>
              </div>
            </div>
          </div>
        </nav>

        <!-- Mobile Sidebar -->
        <div
          v-show="mobileMenuOpen"
          class="lg:hidden fixed inset-0 z-40 bg-black/30"
          @click.self="mobileMenuOpen = false"
        >
          <div class="h-full w-72 bg-white border-r border-gray-200 shadow-xl">
            <div
              class="h-16 px-4 border-b border-gray-200 flex items-center gap-2"
            >
              <AppLogo :height="32" />
            </div>
            <div class="pt-2 pb-3 space-y-1">
              <router-link
                v-for="item in navigationItems"
                :key="`mobile-${item.name}`"
                :to="item.path"
                @click="mobileMenuOpen = false"
                class="flex items-center px-4 py-3 text-base font-medium border-l-4"
                :class="[
                  $route.path === item.path ||
                  $route.path.startsWith(item.path + '/')
                    ? 'bg-primary-50 border-primary-500 text-primary-700'
                    : 'border-transparent text-gray-600 hover:bg-gray-50 hover:border-gray-300 hover:text-gray-900',
                ]"
              >
                <i
                  :class="[
                    item.icon,
                    'mr-3 text-xl',
                    $route.path === item.path ||
                    $route.path.startsWith(item.path + '/')
                      ? 'text-primary-600'
                      : 'text-gray-400',
                  ]"
                ></i>
                {{ item.name }}
              </router-link>
            </div>
          </div>
        </div>

        <!-- Main Content Area -->
        <main class="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50">
          <div class="w-full px-4 sm:px-6 lg:px-8 py-8">
            <!-- Page Header Slot -->
            <div v-if="$slots.header" class="mb-6">
              <slot name="header"></slot>
            </div>

            <!-- Flash Messages / Notifications Slot -->
            <div v-if="$slots.alerts" class="mb-6">
              <slot name="alerts"></slot>
            </div>

            <!-- Main Content Slot -->
            <div
              class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden min-h-[60vh]"
            >
              <slot></slot>
            </div>
          </div>
        </main>

        <!-- Footer -->
        <footer class="bg-white border-t border-gray-200 mt-auto">
          <div
            class="w-full py-4 px-4 sm:px-6 lg:px-8 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-sm text-gray-500"
          >
            <p>
              &copy; {{ new Date().getFullYear() }}
              {{ settingsStore.businessName }}. All rights reserved.
            </p>
            <div
              class="flex items-center gap-3 self-start sm:self-auto flex-wrap"
            >
              <p>Version {{ APP_VERSION }} &bull; {{ BUILD_DATE }}</p>
            </div>
          </div>
        </footer>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  ref,
  computed,
  onMounted,
  onUnmounted,
  watch,
  type Directive,
} from "vue";
import { useAuthStore } from "@/stores/auth";
import { useBusinessSettingsStore } from "@/stores/businessSettings";
import { APP_VERSION, BUILD_DATE } from "@/constants/version";
import AppLogo from "@/components/AppLogo.vue";
import { useAppUpdateReset } from "@/composables/useAppUpdateReset";
import { useVersionCheck } from "@/composables/useVersionCheck";

const authStore = useAuthStore();
const settingsStore = useBusinessSettingsStore();
const { updateAvailable } = useVersionCheck();
const { isApplyingUpdate, completeUpdateReset } = useAppUpdateReset();

// Click outside directive
const vClickOutside: Directive = {
  mounted(el, binding) {
    (
      el as HTMLElement & { _clickOutside: (e: MouseEvent) => void }
    )._clickOutside = (event: MouseEvent) => {
      if (!(el === event.target || el.contains(event.target as Node))) {
        binding.value(event);
      }
    };
    document.addEventListener(
      "click",
      (el as HTMLElement & { _clickOutside: (e: MouseEvent) => void })
        ._clickOutside,
    );
  },
  unmounted(el) {
    const element = el as HTMLElement & {
      _clickOutside?: (e: MouseEvent) => void;
    };
    if (element._clickOutside) {
      document.removeEventListener("click", element._clickOutside);
    }
  },
};

const mobileMenuOpen = ref(false);
const isSidebarCollapsed = ref(false);
const isSidebarHoverExpanded = ref(false);
const profileDropdownOpen = ref(false);

const SIDEBAR_STATE_KEY = "tenda-pos-sidebar-collapsed";

const isSidebarExpanded = computed(
  () => !isSidebarCollapsed.value || isSidebarHoverExpanded.value,
);

const toggleDesktopSidebar = (): void => {
  isSidebarCollapsed.value = !isSidebarCollapsed.value;
  if (!isSidebarCollapsed.value) {
    isSidebarHoverExpanded.value = false;
  }
};

const onDesktopSidebarMouseEnter = (): void => {
  if (isSidebarCollapsed.value) {
    isSidebarHoverExpanded.value = true;
  }
};

const onDesktopSidebarMouseLeave = (): void => {
  if (isSidebarCollapsed.value) {
    isSidebarHoverExpanded.value = false;
  }
};

onMounted(() => {
  const storedValue = localStorage.getItem(SIDEBAR_STATE_KEY);
  if (storedValue === "true") {
    isSidebarCollapsed.value = true;
  }
});

const showUpdateBadge = computed(
  () => updateAvailable.value && authStore.isAuthenticated,
);

watch(isSidebarCollapsed, (value) => {
  localStorage.setItem(SIDEBAR_STATE_KEY, value ? "true" : "false");
});

const user = computed(() => authStore.user);

const userInitials = computed(() => {
  if (!user.value) return "U";
  const name = user.value.username || user.value.email || "";
  return name.substring(0, 2).toUpperCase();
});

const dashboardHomePath = computed(
  () => authStore.dashboardPath || "/dashboard",
);

const roleDisplay = computed(() => {
  if (!user.value) return "";
  // Capitalize first letter, lowercase rest
  const role = user.value.role;
  if (role === "SHOPPER" && user.value.marketerStatus === "APPROVED") {
    return "Marketer";
  }
  return role.charAt(0).toUpperCase() + role.slice(1).toLowerCase();
});

// Navigation items based on role
const navigationItems = computed(() => {
  const items = [];

  if (authStore.isAdmin) {
    items.push(
      { name: "Dashboard", path: "/admin/dashboard", icon: "ti ti-dashboard" },
      { name: "Orders", path: "/admin/orders", icon: "ti ti-receipt" },
      {
        name: "Sales Reports",
        path: "/admin/reports/sales",
        icon: "ti ti-report-money",
      },
      {
        name: "Expense Reports",
        path: "/admin/reports/expenses",
        icon: "ti ti-chart-line",
      },
      { name: "Expenses", path: "/admin/expenses", icon: "ti ti-wallet" },
      { name: "Budgets", path: "/admin/budgets", icon: "ti ti-chart-pie" },
      {
        name: "Recurring",
        path: "/admin/recurring-expenses",
        icon: "ti ti-repeat",
      },
      {
        name: "Marketers",
        path: "/admin/marketers",
        icon: "ti ti-users-group",
      },
      { name: "Customers", path: "/admin/customers", icon: "ti ti-users" },
      {
        name: "Low Stock",
        path: "/admin/inventory/low-stock",
        icon: "ti ti-alert-triangle",
      },
      { name: "Discounts", path: "/admin/discounts", icon: "ti ti-ticket" },
      { name: "Products", path: "/admin/products", icon: "ti ti-package" },
      { name: "Users", path: "/admin/users", icon: "ti ti-users" },
      { name: "Settings", path: "/admin/settings", icon: "ti ti-settings" },
    );
  } else if (authStore.isCashier) {
    items.push(
      { name: "POS Register", path: "/cashier/pos", icon: "ti ti-calculator" },
      { name: "Orders", path: "/cashier/orders", icon: "ti ti-receipt" },
      { name: "Expenses", path: "/cashier/expenses", icon: "ti ti-wallet" },
      {
        name: "Dashboard",
        path: "/cashier/dashboard",
        icon: "ti ti-dashboard",
      },
    );
  } else if (authStore.isMarketer) {
    items.push(
      {
        name: "Dashboard",
        path: "/marketer/dashboard",
        icon: "ti ti-dashboard",
      },
      { name: "POS Register", path: "/marketer/pos", icon: "ti ti-calculator" },
      { name: "Orders", path: "/marketer/orders", icon: "ti ti-receipt" },
    );
  } else if (authStore.isShopper) {
    items.push(
      { name: "Shop", path: "/shopper/shop", icon: "ti ti-shopping-cart" },
      { name: "My Orders", path: "/shopper/orders", icon: "ti ti-receipt" },
    );
  }

  return items;
});

const handleLogout = async () => {
  profileDropdownOpen.value = false;
  await authStore.logout();
  // Router push is handled in the store
};

const handleApplyUpdate = async () => {
  if (isApplyingUpdate.value) {
    return;
  }

  try {
    profileDropdownOpen.value = false;
    await completeUpdateReset();
  } catch (error) {
    console.error("[AppUpdate] Failed to apply update cleanly:", error);
    const timestamp = Date.now();
    globalThis.location.replace(`/login?_t=${timestamp}`);
  }
};

// Close dropdown on ESC key
const handleKeydown = (event: KeyboardEvent) => {
  if (event.key === "Escape" && profileDropdownOpen.value) {
    profileDropdownOpen.value = false;
  }
};

// Add keyboard event listener
onMounted(() => {
  const storedValue = localStorage.getItem(SIDEBAR_STATE_KEY);
  if (storedValue === "true") {
    isSidebarCollapsed.value = true;
  }
  document.addEventListener("keydown", handleKeydown);
});

// Clean up keyboard event listener
onUnmounted(() => {
  document.removeEventListener("keydown", handleKeydown);
});
</script>
