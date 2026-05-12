<template>
  <DashboardLayout>
    <template #header>
      <div
        class="flex flex-col md:flex-row md:items-center md:justify-between gap-4"
      >
        <div>
          <h1 class="text-2xl font-bold text-gray-900">Expense Details</h1>
          <p class="mt-1 text-sm text-gray-500">
            View and manage expense information, payment history, and
            attachments.
          </p>
        </div>
        <div class="flex gap-3">
          <button
            @click="$router.go(-1)"
            class="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium"
          >
            <i class="ti ti-arrow-left mr-2"></i> Back to Expenses
          </button>
          <button
            v-if="isAdmin && expense?.approvalStatus === 'PENDING'"
            @click="approveExpense"
            class="px-4 py-2 bg-emerald-600 text-white rounded-md text-sm font-medium"
          >
            <i class="ti ti-check mr-2"></i> Approve
          </button>
          <button
            v-if="
              isAdmin &&
              (expense?.paymentStatus === 'PENDING' ||
                expense?.paymentStatus === 'PARTIAL')
            "
            @click="showPaymentModal = true"
            class="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium"
          >
            <i class="ti ti-cash mr-2"></i> Update Payment
          </button>
          <button
            @click="showEditModal = true"
            class="px-4 py-2 bg-primary-600 text-white rounded-md text-sm font-medium"
          >
            <i class="ti ti-edit mr-2"></i> Edit Expense
          </button>
        </div>
      </div>
    </template>

    <div v-if="loading" class="p-6 text-center">
      <i class="ti ti-loader-2 animate-spin text-2xl text-gray-400"></i>
      <p class="mt-2 text-gray-500">Loading expense details...</p>
    </div>

    <div v-else-if="!expense" class="p-6 text-center">
      <i class="ti ti-alert-triangle text-2xl text-red-500"></i>
      <p class="mt-2 text-red-600">Expense not found</p>
    </div>

    <div v-else class="p-6 space-y-6">
      <!-- Status Cards -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div class="bg-white border border-gray-200 rounded-xl p-4">
          <div class="flex items-center justify-between">
            <span class="text-sm text-gray-500">Approval Status</span>
            <i class="ti ti-user-check text-gray-400"></i>
          </div>
          <div class="mt-2">
            <span
              class="px-2 py-1 text-xs rounded-full"
              :class="approvalClass(expense.approvalStatus)"
            >
              {{ expense.approvalStatus }}
            </span>
          </div>
        </div>

        <div class="bg-white border border-gray-200 rounded-xl p-4">
          <div class="flex items-center justify-between">
            <span class="text-sm text-gray-500">Payment Status</span>
            <i class="ti ti-cash text-gray-400"></i>
          </div>
          <div class="mt-2">
            <span
              class="px-2 py-1 text-xs rounded-full"
              :class="paymentClass(expense.paymentStatus)"
            >
              {{ expense.paymentStatus }}
            </span>
          </div>
        </div>

        <div class="bg-white border border-gray-200 rounded-xl p-4">
          <div class="flex items-center justify-between">
            <span class="text-sm text-gray-500">Total Amount</span>
            <i class="ti ti-currency text-gray-400"></i>
          </div>
          <div class="mt-2">
            <p class="text-lg font-bold text-gray-900">
              {{ formatCurrency(expense.amountGross) }}
            </p>
          </div>
        </div>

        <div class="bg-white border border-gray-200 rounded-xl p-4">
          <div class="flex items-center justify-between">
            <span class="text-sm text-gray-500">Expense Date</span>
            <i class="ti ti-calendar text-gray-400"></i>
          </div>
          <div class="mt-2">
            <p class="text-sm font-medium text-gray-900">
              {{ formatDate(expense.expenseDate) }}
            </p>
          </div>
        </div>
      </div>

      <!-- Expense Details -->
      <div class="bg-white border border-gray-200 rounded-xl p-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">
          Expense Information
        </h2>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 class="text-sm font-medium text-gray-500 mb-1">Title</h3>
            <p class="text-gray-900">{{ expense.title }}</p>
          </div>
          <div>
            <h3 class="text-sm font-medium text-gray-500 mb-1">Category</h3>
            <p class="text-gray-900">
              {{ expense.category?.name || "Uncategorized" }}
            </p>
          </div>
          <div>
            <h3 class="text-sm font-medium text-gray-500 mb-1">Vendor</h3>
            <p class="text-gray-900">
              {{ expense.vendorName || "Not specified" }}
            </p>
          </div>
          <div>
            <h3 class="text-sm font-medium text-gray-500 mb-1">Reference</h3>
            <p class="text-gray-900">
              {{ expense.referenceNumber || "Not specified" }}
            </p>
          </div>
          <div>
            <h3 class="text-sm font-medium text-gray-500 mb-1">
              Payment Method
            </h3>
            <p class="text-gray-900">{{ expense.paymentMethod }}</p>
          </div>
          <div>
            <h3 class="text-sm font-medium text-gray-500 mb-1">Due Date</h3>
            <p class="text-gray-900">
              {{
                expense.dueDate ? formatDate(expense.dueDate) : "Not specified"
              }}
            </p>
          </div>
          <div>
            <h3 class="text-sm font-medium text-gray-500 mb-1">Branch</h3>
            <p class="text-gray-900">
              {{ expense.branch?.name || "Not assigned" }}
            </p>
          </div>
          <div>
            <h3 class="text-sm font-medium text-gray-500 mb-1">Department</h3>
            <p class="text-gray-900">
              {{ expense.department?.name || "Not assigned" }}
            </p>
          </div>
        </div>

        <div v-if="expense.description" class="mt-6">
          <h3 class="text-sm font-medium text-gray-500 mb-1">Description</h3>
          <div class="bg-gray-50 rounded-md p-3 mt-2">
            <p class="text-gray-700 whitespace-pre-line">
              {{ expense.description }}
            </p>
          </div>
        </div>
      </div>

      <!-- VAT Information -->
      <div class="bg-white border border-gray-200 rounded-xl p-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">
          VAT Information
        </h2>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <h3 class="text-sm font-medium text-gray-500 mb-1">VAT Mode</h3>
            <p class="text-gray-900">{{ expense.vatMode }}</p>
          </div>
          <div>
            <h3 class="text-sm font-medium text-gray-500 mb-1">VAT Amount</h3>
            <p class="text-gray-900">
              {{ formatCurrency(expense.vatAmount || 0) }}
            </p>
          </div>
          <div>
            <h3 class="text-sm font-medium text-gray-500 mb-1">Net Amount</h3>
            <p class="text-gray-900">
              {{ formatCurrency(expense.amountNet || 0) }}
            </p>
          </div>
        </div>
      </div>

      <!-- Payment History -->
      <div class="bg-white border border-gray-200 rounded-xl p-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">
          Payment History
        </h2>
        <div v-if="paymentHistory.length === 0" class="text-center py-8">
          <i class="ti ti-cash-off text-2xl text-gray-300"></i>
          <p class="mt-2 text-gray-500">No payment history available</p>
        </div>
        <div v-else class="space-y-3">
          <div
            v-for="(payment, index) in paymentHistory"
            :key="index"
            class="border border-gray-200 rounded-md p-4"
          >
            <div class="flex justify-between items-start">
              <div>
                <p class="font-medium text-gray-900">{{ payment.type }}</p>
                <p class="text-sm text-gray-600">{{ payment.date }}</p>
                <p v-if="payment.notes" class="text-sm text-gray-600 mt-1">
                  {{ payment.notes }}
                </p>
              </div>
              <div class="text-right">
                <p class="font-medium text-gray-900">
                  {{ formatCurrency(payment.amount) }}
                </p>
                <span
                  class="px-2 py-1 text-xs rounded-full"
                  :class="payment.statusClass"
                >
                  {{ payment.status }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Attachments -->
      <div class="bg-white border border-gray-200 rounded-xl p-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">
          Receipt Attachments
        </h2>
        <div v-if="attachments.length === 0" class="text-center py-8">
          <i class="ti ti-paperclip text-2xl text-gray-300"></i>
          <p class="mt-2 text-gray-500">No attachments uploaded</p>
        </div>
        <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div
            v-for="attachment in attachments"
            :key="attachment.id"
            class="border border-gray-200 rounded-md p-4"
          >
            <div class="flex items-center justify-between">
              <div class="flex items-center">
                <i class="ti ti-file text-gray-400 mr-2"></i>
                <div>
                  <p class="text-sm font-medium text-gray-900">
                    {{ attachment.filename }}
                  </p>
                  <p class="text-xs text-gray-500">
                    {{ formatFileSize(attachment.size) }}
                  </p>
                </div>
              </div>
              <div class="flex gap-2">
                <button
                  @click="downloadAttachment(attachment)"
                  class="text-blue-600 hover:text-blue-800"
                >
                  <i class="ti ti-download"></i>
                </button>
                <button
                  @click="deleteAttachment(attachment.id)"
                  class="text-red-600 hover:text-red-800"
                >
                  <i class="ti ti-trash"></i>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Edit Modal -->
    <div
      v-if="showEditModal"
      class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center"
    >
      <div class="w-full max-w-2xl bg-white rounded-xl p-6 space-y-4">
        <div class="flex items-center justify-between">
          <h2 class="text-lg font-semibold text-gray-900">Edit Expense</h2>
          <button
            @click="showEditModal = false"
            class="text-gray-500 hover:text-gray-700"
          >
            <i class="ti ti-x text-xl"></i>
          </button>
        </div>

        <div
          v-if="editError"
          class="bg-red-50 border border-red-200 rounded-md p-3"
        >
          <p class="text-sm text-red-700">{{ editError }}</p>
        </div>

        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              Title <span class="text-red-500">*</span>
            </label>
            <input
              v-model="editForm.title"
              type="text"
              :class="['w-full border-gray-300 rounded-md text-sm', { 'border-red-500': !editForm.title && editSubmitted }]"
            />
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Expense Date</label>
              <input v-model="editForm.expenseDate" type="date" class="w-full border-gray-300 rounded-md text-sm" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Due Date (optional)</label>
              <input v-model="editForm.dueDate" type="date" class="w-full border-gray-300 rounded-md text-sm" />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Vendor (optional)</label>
              <input v-model="editForm.vendorName" type="text" placeholder="Vendor" class="w-full border-gray-300 rounded-md text-sm" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Reference (optional)</label>
              <input v-model="editForm.referenceNumber" type="text" placeholder="Reference" class="w-full border-gray-300 rounded-md text-sm" />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                Category <span class="text-red-500">*</span>
              </label>
              <select 
                v-model="editForm.expenseCategoryId" 
                :class="['w-full border-gray-300 rounded-md text-sm', { 'border-red-500': !editForm.expenseCategoryId && editSubmitted }]"
              >
                <option value="">Select Category</option>
                <option v-for="cat in categories" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Payment Method</label>
              <select v-model="editForm.paymentMethod" class="w-full border-gray-300 rounded-md text-sm">
                <option value="CASH">Cash</option>
                <option value="BANK_TRANSFER">Bank Transfer</option>
                <option value="CARD">Card</option>
                <option value="MOBILE_MONEY">Mobile Money</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Branch (optional)</label>
              <select v-model="editForm.branchId" class="w-full border-gray-300 rounded-md text-sm">
                <option value="">Select Branch</option>
                <option v-for="branch in branches" :key="branch.id" :value="branch.id">{{ branch.name }}</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Department (optional)</label>
              <select v-model="editForm.departmentId" class="w-full border-gray-300 rounded-md text-sm">
                <option value="">Select Department</option>
                <option v-for="dept in departments" :key="dept.id" :value="dept.id">{{ dept.name }}</option>
              </select>
            </div>
          </div>

          <div class="grid grid-cols-3 gap-3">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                Gross Amount <span class="text-red-500">*</span>
              </label>
              <div class="relative">
                <span class="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 text-sm">{{ currencySymbol }}</span>
                <input
                  v-model.number="editForm.amountGross"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  :class="['w-full pl-8 border-gray-300 rounded-md text-sm', { 'border-red-500': !editForm.amountGross || editForm.amountGross <= 0 }]"
                />
              </div>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">VAT Mode</label>
              <select v-model="editForm.vatMode" class="w-full border-gray-300 rounded-md text-sm">
                <option value="NONE">No VAT</option>
                <option value="INCLUSIVE">VAT Inclusive</option>
                <option value="EXCLUSIVE">VAT Exclusive</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">VAT Amount</label>
              <div class="relative">
                <span class="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 text-sm">{{ currencySymbol }}</span>
                <input
                  v-model.number="editForm.vatAmount"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  class="w-full pl-8 border-gray-300 rounded-md text-sm"
                />
              </div>
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Description (optional)</label>
            <textarea
              v-model="editForm.description"
              rows="3"
              placeholder="Add any additional notes or details about this expense..."
              class="w-full border-gray-300 rounded-md text-sm"
            ></textarea>
          </div>
        </div>

        <div class="flex justify-end gap-3 pt-2">
          <button
            @click="showEditModal = false"
            class="px-4 py-2 border border-gray-300 rounded-md text-sm"
          >
            Cancel
          </button>
          <button
            @click="updateExpense"
            :disabled="updating"
            class="px-4 py-2 bg-primary-600 text-white rounded-md text-sm disabled:opacity-60"
          >
            {{ updating ? "Updating..." : "Update Expense" }}
          </button>
        </div>
      </div>
    </div>

    <!-- Payment Update Modal (reuse from main page) -->
    <div
      v-if="showPaymentModal"
      class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center"
    >
      <div class="w-full max-w-md bg-white rounded-xl p-6 space-y-4">
        <div class="flex items-center justify-between">
          <h2 class="text-lg font-semibold text-gray-900">
            Update Payment Status
          </h2>
          <button
            @click="closePaymentModal"
            class="text-gray-500 hover:text-gray-700"
          >
            <i class="ti ti-x text-xl"></i>
          </button>
        </div>

        <div
          v-if="paymentError"
          class="bg-red-50 border border-red-200 rounded-md p-3"
        >
          <p class="text-sm text-red-700">{{ paymentError }}</p>
        </div>

        <div class="bg-gray-50 border border-gray-200 rounded-md p-3">
          <div class="flex justify-between items-center">
            <span class="text-sm text-gray-600">Total Amount:</span>
            <span class="text-sm font-medium text-gray-900">{{
              formatCurrency(expense?.amountGross || 0)
            }}</span>
          </div>
          <div class="flex justify-between items-center mt-1">
            <span class="text-sm text-gray-600">Current Status:</span>
            <span
              class="px-2 py-1 text-xs rounded-full"
              :class="paymentClass(expense?.paymentStatus || '')"
            >
              {{ expense?.paymentStatus }}
            </span>
          </div>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">
            Amount Paid <span class="text-red-500">*</span>
          </label>
          <div class="relative">
            <span
              class="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 text-sm"
              >{{ currencySymbol }}</span
            >
            <input
              v-model.number="paymentForm.amountPaid"
              type="number"
              min="0"
              step="0.01"
              placeholder="0.00"
              class="w-full pl-8 border-gray-300 rounded-md text-sm"
              @input="calculatePaymentStatus"
            />
          </div>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1"
            >Payment Date</label
          >
          <input
            v-model="paymentForm.paymentDate"
            type="date"
            :max="new Date().toISOString().split('T')[0]"
            class="w-full border-gray-300 rounded-md text-sm"
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1"
            >Notes (optional)</label
          >
          <textarea
            v-model="paymentForm.notes"
            rows="2"
            placeholder="Payment notes or reference"
            class="w-full border-gray-300 rounded-md text-sm"
          />
        </div>

        <div class="flex justify-end gap-3 pt-2">
          <button
            @click="closePaymentModal"
            class="px-4 py-2 border border-gray-300 rounded-md text-sm"
          >
            Cancel
          </button>
          <button
            @click="updatePaymentStatus"
            :disabled="updatingPayment"
            class="px-4 py-2 bg-blue-600 text-white rounded-md text-sm disabled:opacity-60"
          >
            {{ updatingPayment ? "Updating..." : "Update Payment" }}
          </button>
        </div>
      </div>
    </div>
  </DashboardLayout>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import DashboardLayout from "@/layouts/DashboardLayout.vue";
import {
  expensesService,
  type Expense,
  type ExpenseAttachment,
} from "@/services/expenses";
import { useCurrency } from "@/composables/useCurrency";
import { useAuthStore } from "@/stores/auth";

const { formatCurrency, currencySymbol } = useCurrency();
const authStore = useAuthStore();
const route = useRoute();
const router = useRouter();
const isAdmin = computed(() => authStore.user?.role === "ADMIN");

const loading = ref(true);
const expense = ref<Expense | null>(null);
const attachments = ref<ExpenseAttachment[]>([]);
const categories = ref<Array<{ id: string; name: string }>>([]);
const branches = ref<Array<{ id: string; name: string }>>([]);
const departments = ref<Array<{ id: string; name: string }>>([]);
const showEditModal = ref(false);
const showPaymentModal = ref(false);
const updating = ref(false);
const updatingPayment = ref(false);
const editSubmitted = ref(false);
const editError = ref("");
const paymentError = ref("");

const editForm = reactive({
  title: "",
  description: "",
  expenseDate: "",
  dueDate: "",
  vendorName: "",
  referenceNumber: "",
  expenseCategoryId: "",
  branchId: "",
  departmentId: "",
  paymentMethod: "CASH" as const,
  amountGross: 0,
  amountNet: 0,
  vatAmount: 0,
  vatMode: "NONE" as const,
});

const paymentForm = reactive({
  amountPaid: undefined as number | undefined,
  paymentDate: new Date().toISOString().split("T")[0],
  notes: "",
});

const paymentHistory = computed(() => {
  if (!expense.value?.description) return [];

  // Parse payment history from description
  const lines = expense.value.description.split("\n");
  const paymentEntries: Array<{
    type: string;
    date: string;
    amount: number;
    status: string;
    statusClass: string;
    notes?: string;
  }> = [];

  lines.forEach((line) => {
    const paymentMatch = line.match(/\[Payment updated on (.+?) - (.+?)\]/);
    if (paymentMatch) {
      const [, date, details] = paymentMatch;
      const amountMatch = details.match(/Amount paid: (.+?)(?:,|$)/);
      const notesMatch = details.match(/Payment notes: (.+?)(?:,|$)/);

      if (amountMatch) {
        const amountStr = amountMatch[1].replace(new RegExp(/[^\d.-]/g), "");
        const amount = Number.parseFloat(amountStr) || 0;

        paymentEntries.push({
          type: "Payment Update",
          date: date.trim(),
          amount,
          status:
            amount >= (expense.value?.amountGross || 0) ? "PAID" : "PARTIAL",
          statusClass:
            amount >= (expense.value?.amountGross || 0)
              ? "bg-emerald-100 text-emerald-700"
              : "bg-blue-100 text-blue-700",
          notes: notesMatch ? notesMatch[1].trim() : undefined,
        });
      }
    }
  });

  return paymentEntries.reverse(); // Show newest first
});

const formatDate = (value: string): string => {
  if (!value) return "-";
  return new Date(value).toLocaleDateString("en-TZ");
};

const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
};

const approvalClass = (status: string): string => {
  if (status === "APPROVED") return "bg-emerald-100 text-emerald-700";
  if (status === "REJECTED") return "bg-red-100 text-red-700";
  return "bg-amber-100 text-amber-700";
};

const paymentClass = (status: string): string => {
  if (status === "PAID") return "bg-emerald-100 text-emerald-700";
  if (status === "PARTIAL") return "bg-blue-100 text-blue-700";
  return "bg-gray-100 text-gray-700";
};

const loadExpense = async (): Promise<void> => {
  try {
    const expenseId = route.params.id as string;
    const [expenseData, attachmentData, categoriesData, branchesData, departmentsData] = await Promise.all([
      expensesService.getExpense(expenseId),
      expensesService.listAttachments(expenseId),
      expensesService.listCategories(),
      expensesService.listBranches(),
      expensesService.listDepartments(),
    ]);

    expense.value = expenseData;
    attachments.value = attachmentData;
    categories.value = categoriesData;
    branches.value = branchesData;
    departments.value = departmentsData;

    // Populate edit form
    editForm.title = expenseData.title;
    editForm.description = expenseData.description || "";
    editForm.expenseDate = expenseData.expenseDate;
    editForm.dueDate = expenseData.dueDate || "";
    editForm.vendorName = expenseData.vendorName || "";
    editForm.referenceNumber = expenseData.referenceNumber || "";
    editForm.expenseCategoryId = expenseData.expenseCategoryId || "";
    editForm.branchId = expenseData.branchId || "";
    editForm.departmentId = expenseData.departmentId || "";
    editForm.paymentMethod = expenseData.paymentMethod;
    editForm.amountGross = expenseData.amountGross;
    editForm.amountNet = expenseData.amountNet || 0;
    editForm.vatAmount = expenseData.vatAmount || 0;
    editForm.vatMode = expenseData.vatMode;
  } catch (error) {
    console.error("Failed to load expense:", error);
  } finally {
    loading.value = false;
  }
};

const updateExpense = async (): Promise<void> => {
  if (!expense.value) return;

  editSubmitted.value = true;
  editError.value = "";

  // Validation
  if (!editForm.title) {
    editError.value = "Title is required";
    return;
  }

  if (!editForm.expenseCategoryId) {
    editError.value = "Category is required";
    return;
  }

  if (!editForm.amountGross || editForm.amountGross <= 0) {
    editError.value = "Gross amount must be greater than 0";
    return;
  }

  updating.value = true;
  try {
    await expensesService.updateExpense(expense.value.id, {
      title: editForm.title,
      description: editForm.description || undefined,
      expenseDate: editForm.expenseDate,
      dueDate: editForm.dueDate || undefined,
      vendorName: editForm.vendorName || undefined,
      referenceNumber: editForm.referenceNumber || undefined,
      expenseCategoryId: editForm.expenseCategoryId,
      branchId: editForm.branchId || undefined,
      departmentId: editForm.departmentId || undefined,
      paymentMethod: editForm.paymentMethod,
      amountGross: editForm.amountGross,
      amountNet: editForm.amountNet || undefined,
      vatAmount: editForm.vatAmount || undefined,
      vatMode: editForm.vatMode,
    });

    await loadExpense();
    showEditModal.value = false;
    editSubmitted.value = false;
  } catch (error) {
    console.error("Failed to update expense:", error);
    editError.value = "Failed to update expense. Please try again.";
  } finally {
    updating.value = false;
  }
};

const approveExpense = async (): Promise<void> => {
  if (!expense.value) return;

  try {
    await expensesService.approveExpense(expense.value.id);
    await loadExpense();
  } catch (error) {
    console.error("Failed to approve expense:", error);
  }
};

const calculatePaymentStatus = (): string => {
  if (!expense.value) return "PENDING";

  const amount = paymentForm.amountPaid;
  const total = expense.value.amountGross || 0;

  if (!amount || amount === 0) return "PENDING";
  if (amount < total) return "PARTIAL";
  return "PAID";
};

const updatePaymentStatus = async (): Promise<void> => {
  if (!expense.value) return;

  paymentError.value = "";

  if (paymentForm.amountPaid === undefined || paymentForm.amountPaid < 0) {
    paymentError.value = "Please enter a valid amount paid";
    return;
  }

  updatingPayment.value = true;
  try {
    const newPaymentStatus = calculatePaymentStatus();

    const updatePayload: any = {
      paymentStatus: newPaymentStatus as any,
    };

    // Append payment information to description
    let updatedDescription = expense.value.description || "";
    const paymentInfo = [];

    if (paymentForm.paymentDate) {
      paymentInfo.push(`Payment date: ${paymentForm.paymentDate}`);
    }

    if (paymentForm.notes) {
      paymentInfo.push(`Payment notes: ${paymentForm.notes}`);
    }

    if (paymentForm.amountPaid !== undefined && paymentForm.amountPaid > 0) {
      paymentInfo.push(
        `Amount paid: ${formatCurrency(paymentForm.amountPaid)}`,
      );
    }

    if (paymentInfo.length > 0) {
      const paymentText = `[Payment updated on ${new Date().toLocaleDateString()} - ${paymentInfo.join(", ")}]`;
      updatedDescription = updatedDescription
        ? `${updatedDescription}\n\n${paymentText}`
        : paymentText;
      updatePayload.description = updatedDescription;
    }

    await expensesService.updateExpense(expense.value.id, updatePayload);

    closePaymentModal();
    await loadExpense();
  } catch (error) {
    console.error("Failed to update payment status:", error);
    paymentError.value = "Failed to update payment status. Please try again.";
  } finally {
    updatingPayment.value = false;
  }
};

const closePaymentModal = (): void => {
  showPaymentModal.value = false;
  paymentError.value = "";
  paymentForm.amountPaid = undefined;
  paymentForm.paymentDate = new Date().toISOString().split("T")[0];
  paymentForm.notes = "";
};

const downloadAttachment = async (
  attachment: ExpenseAttachment,
): Promise<void> => {
  try {
    // Open the attachment URL directly
    window.open(attachment.url, "_blank");
  } catch (error) {
    console.error("Failed to download attachment:", error);
  }
};

const deleteAttachment = async (attachmentId: string): Promise<void> => {
  if (!confirm("Are you sure you want to delete this attachment?")) return;

  try {
    await expensesService.deleteAttachment(expense.value!.id, attachmentId);
    await loadExpense();
  } catch (error) {
    console.error("Failed to delete attachment:", error);
  }
};

onMounted(() => {
  loadExpense();
});
</script>
