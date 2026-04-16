import { createRouter, createWebHistory } from "vue-router";
import { authGuard } from "./guards";
import { useBusinessSettingsStore } from "@/stores/businessSettings";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: "/",
      name: "home",
      component: () => import("../views/Storefront.vue"),
      meta: {
        guest: true,
        public: true,
        title: "Shop - Tenda POS",
      },
    },
    {
      path: "/setup",
      name: "setup",
      component: () => import("../views/Setup.vue"),
      meta: {
        guest: true,
        title: "Setup - Tenda POS",
      },
    },
    {
      path: "/login",
      name: "login",
      component: () => import("../views/Login.vue"),
      meta: {
        guest: true,
        title: "Login - Tenda POS",
      },
    },
    {
      path: "/signup",
      name: "signup",
      component: () => import("../views/Signup.vue"),
      meta: {
        guest: true,
        public: true,
        title: "Sign Up - Tenda POS",
      },
    },
    {
      path: "/forgot-password",
      name: "forgot-password",
      component: () => import("../views/ForgotPassword.vue"),
      meta: {
        guest: true,
        title: "Forgot Password - Tenda POS",
      },
    },
    {
      path: "/reset-password",
      name: "reset-password",
      component: () => import("../views/ResetPassword.vue"),
      meta: {
        guest: true,
        title: "Reset Password - Tenda POS",
      },
    },
    {
      path: "/activate-account",
      name: "activate-account",
      component: () => import("../views/ActivateAccount.vue"),
      meta: {
        guest: true,
        title: "Activate Account - Tenda POS",
      },
    },
    {
      path: "/marketer/verify",
      name: "marketer-verify",
      component: () => import("../views/MarketerVerify.vue"),
      meta: {
        guest: true,
        title: "Verify Marketer Account - Tenda POS",
      },
    },
    {
      path: "/register-shopper",
      name: "register-shopper",
      component: () => import("../views/RegisterShopper.vue"),
      meta: {
        guest: true,
        title: "Register as Shopper - Tenda POS",
      },
    },
    {
      path: "/confirm-email-change",
      name: "confirm-email-change",
      component: () => import("../views/ConfirmEmailChange.vue"),
      meta: {
        guest: true,
        title: "Confirm Email Change - Tenda POS",
      },
    },
    // Storefront routes (public, guest accessible)
    {
      path: "/store",
      meta: {
        guest: true,
        public: true,
      },
      children: [
        {
          path: "",
          name: "storefront-home",
          component: () => import("../views/storefront/Home.vue"),
          meta: {
            title: "Store - Tenda POS",
          },
        },
        {
          path: "product/:id",
          name: "storefront-product",
          component: () => import("../views/storefront/ProductDetail.vue"),
          meta: {
            title: "Product - Tenda POS",
          },
        },
        {
          path: "cart",
          name: "storefront-cart",
          component: () => import("../views/storefront/Cart.vue"),
          meta: {
            title: "Shopping Cart - Tenda POS",
          },
        },
        {
          path: "checkout",
          name: "storefront-checkout",
          component: () => import("../views/storefront/Checkout.vue"),
          meta: {
            title: "Checkout - Tenda POS",
          },
        },
        {
          path: "order/success/:orderId",
          name: "storefront-order-success",
          component: () => import("../views/storefront/OrderSuccess.vue"),
          meta: {
            title: "Order Confirmed - Tenda POS",
          },
        },
      ],
    },
    {
      path: "/dashboard",
      name: "dashboard",
      component: () => import("../views/Dashboard.vue"),
      meta: {
        requiresAuth: true,
        title: "Dashboard - Tenda POS",
      },
    },
    // Admin routes
    {
      path: "/admin",
      meta: {
        requiresAuth: true,
        roles: ["ADMIN"],
      },
      children: [
        {
          path: "",
          redirect: "/admin/dashboard",
        },
        {
          path: "dashboard",
          name: "admin-dashboard",
          component: () => import("../views/admin/Dashboard.vue"),
          meta: {
            title: "Admin Dashboard - Tenda POS",
          },
        },
        {
          path: "users",
          name: "admin-users",
          component: () => import("../views/admin/users/List.vue"),
          meta: {
            title: "Users - Tenda POS",
          },
        },
        {
          path: "users/:id/edit",
          name: "admin-users-edit",
          component: () => import("../views/admin/users/Form.vue"),
          meta: {
            title: "Edit User - Tenda POS",
          },
        },
        {
          path: "users/new",
          name: "admin-users-new",
          component: () => import("../views/admin/users/Form.vue"),
          meta: {
            title: "New User - Tenda POS",
          },
        },
        {
          path: "products",
          name: "admin-products",
          component: () => import("../views/admin/products/List.vue"),
          meta: {
            title: "Products - Tenda POS",
          },
        },
        {
          path: "products/:id/edit",
          name: "admin-products-edit",
          component: () => import("../views/admin/products/Form.vue"),
          meta: {
            title: "Edit Product - Tenda POS",
          },
        },
        {
          path: "products/new",
          name: "admin-products-new",
          component: () => import("../views/admin/products/Form.vue"),
          meta: {
            title: "New Product - Tenda POS",
          },
        },
        {
          path: "products/bulk-import",
          name: "admin-products-bulk-import",
          component: () => import("../views/admin/products/BulkImport.vue"),
          meta: {
            title: "Bulk Import Products - Tenda POS",
          },
        },
        {
          path: "categories",
          name: "admin-categories",
          component: () => import("../views/admin/categories/List.vue"),
          meta: {
            title: "Categories - Tenda POS",
          },
        },
        {
          path: "categories/:id/edit",
          name: "admin-categories-edit",
          component: () => import("../views/admin/categories/Form.vue"),
          meta: {
            title: "Edit Category - Tenda POS",
          },
        },
        {
          path: "categories/new",
          name: "admin-categories-new",
          component: () => import("../views/admin/categories/Form.vue"),
          meta: {
            title: "New Category - Tenda POS",
          },
        },
        {
          path: "orders",
          name: "admin-orders",
          component: () => import("../views/Orders.vue"),
          meta: {
            title: "Orders - Tenda POS",
          },
        },
        {
          path: "reports/sales",
          name: "admin-sales-reports",
          component: () => import("../views/admin/SalesReports.vue"),
          meta: {
            title: "Sales Reports - Tenda POS",
          },
        },
        {
          path: "reports/expenses",
          name: "admin-expense-reports",
          component: () => import("../views/admin/reports/ExpenseReports.vue"),
          meta: {
            title: "Expense Reports - Tenda POS",
          },
        },
        {
          path: "reports/inventory",
          name: "admin-inventory-reports",
          component: () =>
            import("../views/admin/reports/InventoryReports.vue"),
          meta: {
            title: "Inventory Reports - Tenda POS",
          },
        },
        {
          path: "marketers",
          name: "admin-marketers",
          component: () =>
            import("../views/admin/marketers/MarketerManagement.vue"),
          meta: {
            title: "Marketers - Tenda POS",
          },
        },
        {
          path: "marketers/:id",
          name: "admin-marketer-detail",
          component: () =>
            import("../views/admin/marketers/MarketerDetail.vue"),
          meta: {
            title: "Marketer Details - Tenda POS",
          },
        },
        {
          path: "customers",
          name: "admin-customers",
          component: () => import("../views/admin/Customers.vue"),
          meta: {
            title: "Customers - Tenda POS",
          },
        },
        {
          path: "inventory/low-stock",
          name: "admin-low-stock-alerts",
          component: () => import("../views/admin/LowStockAlerts.vue"),
          meta: {
            title: "Low Stock Alerts - Tenda POS",
          },
        },
        {
          path: "discounts",
          name: "admin-discounts",
          component: () => import("../views/admin/Discounts.vue"),
          meta: {
            title: "Discounts - Tenda POS",
          },
        },
        {
          path: "expenses",
          name: "admin-expenses",
          component: () => import("../views/admin/Expenses.vue"),
          meta: {
            title: "Expenses - Tenda POS",
          },
        },
        {
          path: "expenses/:id",
          name: "admin-expense-detail",
          component: () => import("../views/admin/ExpenseDetail.vue"),
          meta: {
            title: "Expense Details - Tenda POS",
          },
        },
        {
          path: "budgets",
          name: "admin-budgets",
          component: () => import("../views/admin/Budgets.vue"),
          meta: {
            title: "Budgets - Tenda POS",
          },
        },
        {
          path: "recurring-expenses",
          name: "admin-recurring-expenses",
          component: () => import("../views/admin/RecurringTemplates.vue"),
          meta: {
            title: "Recurring Expenses - Tenda POS",
          },
        },
        {
          path: "settings",
          name: "admin-settings",
          component: () => import("../views/Settings.vue"),
          meta: {
            title: "Settings - Tenda POS",
          },
        },
        {
          path: "settings/currency",
          name: "admin-currency-settings",
          component: () => import("../views/admin/settings/Currency.vue"),
          meta: {
            title: "Currency Settings - Tenda POS",
          },
        },
        {
          path: "settings/business",
          name: "admin-business-settings",
          component: () => import("../views/admin/settings/Business.vue"),
          meta: {
            title: "Business Settings - Tenda POS",
          },
        },
      ],
    },
    // Cashier routes
    {
      path: "/cashier",
      meta: {
        requiresAuth: true,
        roles: ["CASHIER", "ADMIN"], // Admin can access cashier dashboard
      },
      children: [
        {
          path: "",
          redirect: "/cashier/dashboard",
        },
        {
          path: "dashboard",
          name: "cashier-dashboard",
          component: () => import("../views/cashier/Dashboard.vue"),
          meta: {
            title: "Cashier Dashboard - Tenda POS",
          },
        },
        {
          path: "pos",
          name: "cashier-pos",
          component: () => import("../views/cashier/POS.vue"),
          meta: {
            title: "POS Register - Tenda POS",
          },
        },
        {
          path: "orders",
          name: "cashier-orders",
          component: () => import("../views/Orders.vue"),
          meta: {
            title: "Orders - Tenda POS",
          },
        },
        {
          path: "expenses",
          name: "cashier-expenses",
          component: () => import("../views/admin/Expenses.vue"),
          meta: {
            title: "Expenses - Tenda POS",
          },
        },
        {
          path: "expenses/:id",
          name: "cashier-expense-detail",
          component: () => import("../views/admin/ExpenseDetail.vue"),
          meta: {
            title: "Expense Details - Tenda POS",
          },
        },
      ],
    },
    // Common authenticated routes
    {
      path: "/profile",
      name: "profile",
      component: () => import("../views/Profile.vue"),
      meta: {
        requiresAuth: true,
        title: "Profile - Tenda POS",
      },
    },
    {
      path: "/settings",
      name: "settings",
      component: () => import("../views/Settings.vue"),
      meta: {
        requiresAuth: true,
        title: "Settings - Tenda POS",
      },
    },
    {
      path: "/shopper",
      meta: {
        requiresAuth: true,
        roles: ["SHOPPER", "ADMIN"], // Admin can access shopper dashboard
      },
      children: [
        {
          path: "",
          redirect: "/shopper/dashboard",
        },
        {
          path: "dashboard",
          name: "shopper-dashboard",
          component: () => import("../views/shopper/Dashboard.vue"),
          meta: {
            title: "Shopper Dashboard - Tenda POS",
          },
        },
        {
          path: "shop",
          name: "shopper-shop",
          component: () => import("../views/shopper/Shop.vue"),
          meta: {
            title: "Shop - Tenda POS",
          },
        },
        {
          path: "orders",
          name: "shopper-orders",
          component: () => import("../views/Orders.vue"),
          meta: {
            title: "My Orders - Tenda POS",
          },
        },
      ],
    },
    // Marketer routes
    {
      path: "/marketer",
      meta: {
        requiresAuth: true,
        roles: ["MARKETER"],
      },
      children: [
        {
          path: "",
          redirect: "/marketer/dashboard",
        },
        {
          path: "dashboard",
          name: "marketer-dashboard",
          component: () => import("../views/marketer/Dashboard.vue"),
          meta: {
            title: "Marketer Dashboard - Tenda POS",
          },
        },
        {
          path: "pos",
          name: "marketer-pos",
          component: () => import("../views/cashier/POS.vue"),
          meta: {
            title: "POS Register - Tenda POS",
          },
        },
        {
          path: "orders",
          name: "marketer-orders",
          component: () => import("../views/Orders.vue"),
          meta: {
            title: "Orders - Tenda POS",
          },
        },
      ],
    },
    // Legacy routes for compatibility
    {
      path: "/about",
      name: "about",
      component: () => import("../views/AboutView.vue"),
      meta: {
        title: "About - Tenda POS",
      },
    },
    // 404 route
    {
      path: "/:pathMatch(.*)*",
      name: "not-found",
      component: () => import("../views/NotFound.vue"),
      meta: {
        title: "Page Not Found - Tenda POS",
      },
    },
  ],
});

// Global navigation guard for authentication
router.beforeEach(authGuard);

// Update document title based on route meta
router.afterEach((to) => {
  const settingsStore = useBusinessSettingsStore();
  const businessName = settingsStore.businessName || "Tenda POS";

  if (to.meta.title) {
    document.title = (to.meta.title as string).replace(
      "Tenda POS",
      businessName,
    );
  }
});

export default router;
