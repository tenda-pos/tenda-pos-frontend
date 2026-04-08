<template>
  <DashboardLayout>
    <template #header>
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold text-gray-900">Expenses</h1>
          <p class="mt-1 text-sm text-gray-500">Track operational spend by category, branch, and department.</p>
        </div>
        <button
          @click="openCreateDrawer"
          class="bg-primary-600 text-white hover:bg-primary-700 px-4 py-2 rounded-md text-sm font-medium transition-colors inline-flex items-center shadow-sm"
        >
          <i class="ti ti-plus mr-2"></i> Add Expense
        </button>
      </div>
    </template>

    <div class="p-6 space-y-6">
      <div class="bg-white border border-gray-200 rounded-xl p-4 space-y-3">
        <div class="grid grid-cols-1 md:grid-cols-6 gap-3">
          <input
            v-model="filters.search"
            type="text"
            placeholder="Search title, vendor, reference"
            class="md:col-span-2 border-gray-300 rounded-md text-sm"
            @input="loadExpenses(true)"
          />

          <select v-model="filters.approvalStatus" class="border-gray-300 rounded-md text-sm" @change="loadExpenses(true)">
            <option value="">All Approvals</option>
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
          </select>

          <select v-model="filters.paymentStatus" class="border-gray-300 rounded-md text-sm" @change="loadExpenses(true)">
            <option value="">All Payment Status</option>
            <option value="PENDING">Pending</option>
            <option value="PARTIAL">Partial</option>
            <option value="PAID">Paid</option>
          </select>

          <input v-model="filters.dateFrom" type="date" class="border-gray-300 rounded-md text-sm" @change="loadExpenses(true)" />
          <input v-model="filters.dateTo" type="date" class="border-gray-300 rounded-md text-sm" @change="loadExpenses(true)" />
        </div>
        <div class="flex items-center gap-2">
          <span class="text-xs text-gray-500">Quick:</span>
          <button @click="setDatePreset('today')" class="px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded hover:bg-gray-200">Today</button>
          <button @click="setDatePreset('week')" class="px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded hover:bg-gray-200">This Week</button>
          <button @click="setDatePreset('month')" class="px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded hover:bg-gray-200">This Month</button>
          <button @click="setDatePreset('lastMonth')" class="px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded hover:bg-gray-200">Last Month</button>
          <button @click="clearFilters" class="px-2 py-1 text-xs text-primary-600 hover:text-primary-700">Clear All</button>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div class="bg-white border border-gray-200 rounded-xl p-5">
          <p class="text-sm text-gray-500">Gross Total</p>
          <p class="text-2xl font-bold text-gray-900 mt-1">{{ formatCurrency(totals.gross) }}</p>
        </div>
        <div class="bg-white border border-gray-200 rounded-xl p-5">
          <p class="text-sm text-gray-500">Net Total</p>
          <p class="text-2xl font-bold text-gray-900 mt-1">{{ formatCurrency(totals.net) }}</p>
        </div>
        <div class="bg-white border border-gray-200 rounded-xl p-5">
          <p class="text-sm text-gray-500">VAT Total</p>
          <p class="text-2xl font-bold text-gray-900 mt-1">{{ formatCurrency(totals.vat) }}</p>
        </div>
      </div>

      <div class="bg-white border border-gray-200 rounded-xl p-4">
        <div class="flex items-center justify-between">
          <h3 class="text-base font-semibold text-gray-900">Budget Utilization</h3>
          <span class="text-xs text-gray-500">Active budgets only</span>
        </div>
        <div class="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
          <div class="rounded-lg bg-gray-50 border border-gray-200 p-3">
            <p class="text-xs text-gray-600">Tracked Budgets</p>
            <p class="text-xl font-bold text-gray-900">{{ budgetSummary.totalBudgets }}</p>
          </div>
          <div class="rounded-lg bg-amber-50 border border-amber-200 p-3">
            <p class="text-xs text-amber-700">Threshold Breached</p>
            <p class="text-xl font-bold text-amber-900">{{ budgetSummary.thresholdBreached }}</p>
          </div>
          <div class="rounded-lg bg-red-50 border border-red-200 p-3">
            <p class="text-xs text-red-700">Over Budget</p>
            <p class="text-xl font-bold text-red-900">{{ budgetSummary.overBudget }}</p>
          </div>
        </div>
      </div>

      <div class="bg-white border border-gray-200 rounded-xl p-4">
        <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <h3 class="text-base font-semibold text-gray-900">Recurring Reminders</h3>
            <p class="text-xs text-gray-500">Upcoming window: {{ recurringSummary.upcomingWindowDays }} days</p>
          </div>
          <button
            v-if="isAdmin"
            @click="generateDueRecurringExpenses"
            :disabled="generatingRecurring"
            class="px-3 py-2 text-xs font-medium rounded-md bg-gray-900 text-white disabled:opacity-60"
          >
            {{ generatingRecurring ? 'Generating...' : 'Generate Due Expenses' }}
          </button>
        </div>
        <div class="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
          <div class="rounded-lg bg-red-50 border border-red-200 p-3">
            <p class="text-xs text-red-700">Overdue</p>
            <p class="text-xl font-bold text-red-900">{{ recurringSummary.overdueCount }}</p>
          </div>
          <div class="rounded-lg bg-amber-50 border border-amber-200 p-3">
            <p class="text-xs text-amber-700">Due Today</p>
            <p class="text-xl font-bold text-amber-900">{{ recurringSummary.dueTodayCount }}</p>
          </div>
          <div class="rounded-lg bg-blue-50 border border-blue-200 p-3">
            <p class="text-xs text-blue-700">Upcoming</p>
            <p class="text-xl font-bold text-blue-900">{{ recurringSummary.upcomingCount }}</p>
          </div>
        </div>
      </div>

      <div class="bg-white border border-gray-200 rounded-xl p-4">
        <div class="flex items-center justify-between">
          <h3 class="text-base font-semibold text-gray-900">Expense Categories</h3>
          <button
            v-if="isAdmin"
            @click="showCategoryModal = true"
            class="px-3 py-2 text-xs font-medium rounded-md bg-primary-600 text-white"
          >
            <i class="ti ti-plus mr-1"></i> Add Category
          </button>
        </div>
        <div class="mt-4 flex flex-wrap gap-2">
          <span v-for="cat in categories" :key="cat.id" class="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">
            {{ cat.name }}
          </span>
          <span v-if="categories.length === 0" class="text-gray-500 text-sm">No categories created yet</span>
        </div>
      </div>

      <div class="bg-white border border-gray-200 rounded-xl p-4">
        <div class="flex items-center justify-between">
          <h3 class="text-base font-semibold text-gray-900">Branches</h3>
          <button
            v-if="isAdmin"
            @click="showBranchModal = true"
            class="px-3 py-2 text-xs font-medium rounded-md bg-primary-600 text-white"
          >
            <i class="ti ti-plus mr-1"></i> Add Branch
          </button>
        </div>
        <div class="mt-4 flex flex-wrap gap-2">
          <span v-for="branch in branches" :key="branch.id" class="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">
            {{ branch.name }}
          </span>
          <span v-if="branches.length === 0" class="text-gray-500 text-sm">No branches created yet</span>
        </div>
      </div>

      <div class="bg-white border border-gray-200 rounded-xl p-4">
        <div class="flex items-center justify-between">
          <h3 class="text-base font-semibold text-gray-900">Departments</h3>
          <button
            v-if="isAdmin"
            @click="showDepartmentModal = true"
            class="px-3 py-2 text-xs font-medium rounded-md bg-primary-600 text-white"
          >
            <i class="ti ti-plus mr-1"></i> Add Department
          </button>
        </div>
        <div class="mt-4 flex flex-wrap gap-2">
          <span v-for="dept in departments" :key="dept.id" class="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">
            {{ dept.name }}
          </span>
          <span v-if="departments.length === 0" class="text-gray-500 text-sm">No departments created yet</span>
        </div>
      </div>

      <div class="bg-white border border-gray-200 rounded-xl overflow-x-auto">
        <table class="min-w-full text-sm">
          <thead>
            <tr class="border-b border-gray-200 text-left text-gray-500">
              <th class="py-3 px-4">Date</th>
              <th class="py-3 px-4">Title</th>
              <th class="py-3 px-4">Category</th>
              <th class="py-3 px-4">Vendor</th>
              <th class="py-3 px-4">Amount</th>
              <th class="py-3 px-4">Amount Paid</th>
              <th class="py-3 px-4">Approval</th>
              <th class="py-3 px-4">Payment</th>
              <th class="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading">
              <td colspan="9" class="py-10 text-center text-gray-500">Loading expenses...</td>
            </tr>
            <tr v-else-if="expenses.length === 0">
              <td colspan="9" class="py-10 text-center text-gray-500">No expenses found for current filters.</td>
            </tr>
            <tr v-for="expense in expenses" :key="expense.id" class="border-b border-gray-100">
              <td class="py-3 px-4 text-gray-700">{{ formatDate(expense.expenseDate) }}</td>
              <td class="py-3 px-4 font-medium text-gray-900">{{ expense.title }}</td>
              <td class="py-3 px-4 text-gray-700">{{ expense.category?.name || '-' }}</td>
              <td class="py-3 px-4 text-gray-700">{{ expense.vendorName || '-' }}</td>
              <td class="py-3 px-4 text-gray-700">{{ formatCurrency(expense.amountGross) }}</td>
              <td class="py-3 px-4 text-gray-700">{{ getAmountPaid(expense) }}</td>
              <td class="py-3 px-4">
                <span class="px-2 py-1 text-xs rounded-full" :class="approvalClass(expense.approvalStatus)">
                  {{ expense.approvalStatus }}
                </span>
              </td>
              <td class="py-3 px-4">
                <span class="px-2 py-1 text-xs rounded-full" :class="paymentClass(expense.paymentStatus)">
                  {{ expense.paymentStatus }}
                </span>
              </td>
              <td class="py-3 px-4 text-right">
                <div class="inline-flex gap-2">
                  <button
                    v-if="isAdmin && expense.approvalStatus === 'PENDING'"
                    @click="approveExpense(expense.id)"
                    class="px-2 py-1 text-xs bg-emerald-100 text-emerald-700 rounded"
                  >
                    Approve
                  </button>
                  <button
                    v-if="isAdmin && expense.approvalStatus === 'PENDING'"
                    @click="rejectExpense(expense.id)"
                    class="px-2 py-1 text-xs bg-red-100 text-red-700 rounded"
                  >
                    Reject
                  </button>
                  <button 
                    v-if="isAdmin && (expense.paymentStatus === 'PENDING' || expense.paymentStatus === 'PARTIAL')"
                    @click="openPaymentModal(expense)"
                    class="px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded"
                  >
                    Update Payment
                  </button>
                  <button 
                    @click="openExpenseDetail(expense.id)"
                    class="px-2 py-1 text-xs bg-purple-100 text-purple-700 rounded"
                  >
                    View Details
                  </button>
                  <button 
                    v-if="confirmDeleteId !== expense.id"
                    @click="deleteExpense(expense.id)" 
                    class="px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded"
                  >
                    Delete
                  </button>
                  <template v-else>
                    <button @click="deleteExpense(expense.id)" class="px-2 py-1 text-xs bg-red-600 text-white rounded">
                      Confirm
                    </button>
                    <button @click="cancelDelete" class="px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded">
                      Cancel
                    </button>
                  </template>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div v-if="pagination.totalPages > 1" class="flex items-center justify-between bg-white border border-gray-200 rounded-xl px-4 py-3">
        <p class="text-sm text-gray-600">
          Showing {{ ((pagination.page - 1) * pagination.limit) + 1 }}-{{ Math.min(pagination.page * pagination.limit, pagination.total) }} of {{ pagination.total }}
        </p>
        <div class="flex items-center gap-1">
          <button
            @click="goToPage(pagination.page - 1)"
            :disabled="pagination.page <= 1"
            class="px-3 py-1 text-sm border border-gray-300 rounded-md disabled:opacity-40 hover:bg-gray-50"
          >
            Prev
          </button>
          <template v-for="p in pagination.totalPages" :key="p">
            <button
              v-if="p === 1 || p === pagination.totalPages || Math.abs(p - pagination.page) <= 1"
              @click="goToPage(p)"
              class="px-3 py-1 text-sm border rounded-md"
              :class="p === pagination.page ? 'bg-primary-600 text-white border-primary-600' : 'border-gray-300 hover:bg-gray-50'"
            >
              {{ p }}
            </button>
            <span v-else-if="p === 2 || p === pagination.totalPages - 1" class="px-1 text-gray-400">...</span>
          </template>
          <button
            @click="goToPage(pagination.page + 1)"
            :disabled="pagination.page >= pagination.totalPages"
            class="px-3 py-1 text-sm border border-gray-300 rounded-md disabled:opacity-40 hover:bg-gray-50"
          >
            Next
          </button>
        </div>
      </div>
    </div>

    <div v-if="showCreateDrawer" class="fixed inset-0 bg-black/50 z-50 flex justify-end">
      <div class="w-full max-w-xl bg-white h-full overflow-y-auto p-6 space-y-4">
        <div class="flex items-center justify-between">
          <h2 class="text-lg font-semibold text-gray-900">New Expense</h2>
          <button @click="closeCreateDrawer" class="text-gray-500 hover:text-gray-700">
            <i class="ti ti-x text-xl"></i>
          </button>
        </div>

        <div v-if="formError" class="bg-red-50 border border-red-200 rounded-md p-3">
          <p class="text-sm text-red-700">{{ formError }}</p>
        </div>

        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              Title <span class="text-red-500">*</span>
            </label>
            <input 
              v-model="form.title" 
              type="text" 
              placeholder="Expense title" 
              :class="['w-full border-gray-300 rounded-md text-sm', { 'border-red-500': !form.title && formSubmitted }]" 
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Description (optional)</label>
            <textarea v-model="form.description" rows="2" placeholder="Description (optional)" class="w-full border-gray-300 rounded-md text-sm"></textarea>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                Expense Date <span class="text-red-500">*</span>
              </label>
              <input 
                v-model="form.expenseDate" 
                type="date" 
                :class="['border-gray-300 rounded-md text-sm', { 'border-red-500': !form.expenseDate && formSubmitted }]" 
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Due Date (optional)</label>
              <input v-model="form.dueDate" type="date" class="border-gray-300 rounded-md text-sm" />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Vendor (optional)</label>
              <input v-model="form.vendorName" type="text" placeholder="Vendor" class="border-gray-300 rounded-md text-sm" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Reference (optional)</label>
              <input v-model="form.referenceNumber" type="text" placeholder="Reference" class="border-gray-300 rounded-md text-sm" />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                Category <span class="text-red-500">*</span>
              </label>
              <select 
                v-model="form.expenseCategoryId" 
                :class="['border-gray-300 rounded-md text-sm', { 'border-red-500': !form.expenseCategoryId && formSubmitted }]"
              >
                <option value="">Select Category</option>
                <option v-for="cat in categories" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Payment Method</label>
              <select v-model="form.paymentMethod" class="border-gray-300 rounded-md text-sm">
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
              <select v-model="form.branchId" class="border-gray-300 rounded-md text-sm">
                <option value="">Select Branch</option>
                <option v-for="branch in branches" :key="branch.id" :value="branch.id">{{ branch.name }}</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Department (optional)</label>
              <select v-model="form.departmentId" class="border-gray-300 rounded-md text-sm">
                <option value="">Select Department</option>
                <option v-for="dept in departments" :key="dept.id" :value="dept.id">{{ dept.name }}</option>
              </select>
            </div>
          </div>

          <details class="rounded-md border border-gray-200 p-3">
            <summary class="cursor-pointer text-sm font-medium text-gray-700">Advanced VAT fields</summary>
            <div class="grid grid-cols-3 gap-3 mt-3">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">VAT Mode</label>
                <select v-model="form.vatMode" class="border-gray-300 rounded-md text-sm">
                  <option value="NONE">No VAT</option>
                  <option value="INCLUSIVE">VAT Inclusive</option>
                  <option value="EXCLUSIVE">VAT Exclusive</option>
                </select>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">VAT Amount</label>
                <input v-model.number="form.vatAmount" type="number" min="0" step="0.01" placeholder="VAT Amount" class="border-gray-300 rounded-md text-sm" />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Net Amount</label>
                <input v-model.number="form.amountNet" type="number" min="0" step="0.01" placeholder="Net Amount" class="border-gray-300 rounded-md text-sm" />
              </div>
            </div>
          </details>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              Gross Amount <span class="text-red-500">*</span>
            </label>
            <div class="relative">
              <span class="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 text-sm">{{ currencySymbol }}</span>
              <input 
                v-model.number="form.amountGross" 
                type="number" 
                min="0" 
                step="0.01" 
                placeholder="0.00" 
                :class="['w-full pl-8 border-gray-300 rounded-md text-sm', { 'border-red-500': !form.amountGross || form.amountGross <= 0 }]" 
              />
            </div>
          </div>

          <div>
            <label for="expense-receipt" class="block text-sm font-medium text-gray-700 mb-1">Receipt (optional)</label>
            <input
              id="expense-receipt"
              type="file"
              accept="image/*,.pdf"
              class="w-full border border-gray-300 rounded-md text-sm p-2"
              @change="handleReceiptFileChange"
            />
            <p v-if="selectedReceiptFile" class="text-xs text-gray-500 mt-1">Selected: {{ selectedReceiptFile.name }}</p>
          </div>
        </div>

        <div class="flex justify-end gap-3 pt-2">
          <button @click="showCreateDrawer = false" class="px-4 py-2 border border-gray-300 rounded-md text-sm">Cancel</button>
          <button @click="createExpense" :disabled="creating" class="px-4 py-2 bg-primary-600 text-white rounded-md text-sm disabled:opacity-60">
            {{ creating ? 'Saving...' : 'Save Expense' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Category Creation Modal -->
    <div v-if="showCategoryModal" class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
      <div class="w-full max-w-md bg-white rounded-xl p-6 space-y-4">
        <div class="flex items-center justify-between">
          <h2 class="text-lg font-semibold text-gray-900">Add Expense Category</h2>
          <button @click="showCategoryModal = false" class="text-gray-500 hover:text-gray-700">
            <i class="ti ti-x text-xl"></i>
          </button>
        </div>

        <div v-if="categoryError" class="bg-red-50 border border-red-200 rounded-md p-3">
          <p class="text-sm text-red-700">{{ categoryError }}</p>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">
            Category Name <span class="text-red-500">*</span>
          </label>
          <input 
            v-model="newCategory.name" 
            type="text" 
            placeholder="Enter category name" 
            :class="['w-full border-gray-300 rounded-md text-sm', { 'border-red-500': !newCategory.name && categorySubmitted }]"
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Description (optional)</label>
          <textarea v-model="newCategory.description" rows="2" placeholder="Category description (optional)" class="w-full border-gray-300 rounded-md text-sm"></textarea>
        </div>

        <div class="flex justify-end gap-3 pt-2">
          <button @click="showCategoryModal = false" class="px-4 py-2 border border-gray-300 rounded-md text-sm">Cancel</button>
          <button @click="createCategory" :disabled="creatingCategory" class="px-4 py-2 bg-primary-600 text-white rounded-md text-sm disabled:opacity-60">
            {{ creatingCategory ? 'Creating...' : 'Create Category' }}
          </button>
        </div>
      </div>
    </div>
    <!-- Payment Update Modal -->
    <div v-if="showPaymentModal" class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
      <div class="w-full max-w-md bg-white rounded-xl p-6 space-y-4">
        <div class="flex items-center justify-between">
          <h2 class="text-lg font-semibold text-gray-900">Update Payment Status</h2>
          <button @click="closePaymentModal" class="text-gray-500 hover:text-gray-700">
            <i class="ti ti-x text-xl"></i>
          </button>
        </div>

        <div v-if="paymentError" class="bg-red-50 border border-red-200 rounded-md p-3">
          <p class="text-sm text-red-700">{{ paymentError }}</p>
        </div>

        <div class="bg-gray-50 border border-gray-200 rounded-md p-3">
          <div class="flex justify-between items-center">
            <span class="text-sm text-gray-600">Expense:</span>
            <span class="text-sm font-medium text-gray-900">{{ selectedExpense?.title }}</span>
          </div>
          <div class="flex justify-between items-center mt-1">
            <span class="text-sm text-gray-600">Total Amount:</span>
            <span class="text-sm font-medium text-gray-900">{{ formatCurrency(selectedExpense?.amountGross || 0) }}</span>
          </div>
          <div class="flex justify-between items-center mt-1">
            <span class="text-sm text-gray-600">Current Status:</span>
            <span class="px-2 py-1 text-xs rounded-full" :class="paymentClass(selectedExpense?.paymentStatus || '')">
              {{ selectedExpense?.paymentStatus }}
            </span>
          </div>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">
            Amount Paid <span class="text-red-500">*</span>
          </label>
          <div class="relative">
            <span class="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 text-sm">{{ currencySymbol }}</span>
            <input 
              v-model.number="paymentForm.amountPaid" 
              type="number" 
              min="0" 
              step="0.01" 
              placeholder="0.00" 
              :class="['w-full pl-8 border-gray-300 rounded-md text-sm', { 'border-red-500': paymentSubmitted && (paymentForm.amountPaid === undefined || paymentForm.amountPaid < 0) }]"
              @input="calculatePaymentStatus"
            />
          </div>
          <p v-if="paymentForm.amountPaid !== undefined && paymentForm.amountPaid > 0" class="text-xs text-gray-500 mt-1">
            {{ formatCurrency(paymentForm.amountPaid) }} of {{ formatCurrency(selectedExpense?.amountGross || 0) }}
          </p>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Payment Date</label>
          <input 
            v-model="paymentForm.paymentDate" 
            type="date" 
            :max="new Date().toISOString().split('T')[0]"
            class="w-full border-gray-300 rounded-md text-sm"
          />
          <p class="text-xs text-gray-500 mt-1">Payment date cannot be in the future</p>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Notes (optional)</label>
          <textarea 
            v-model="paymentForm.notes" 
            rows="2" 
            placeholder="Payment notes or reference" 
            class="w-full border-gray-300 rounded-md text-sm"
          />
        </div>

        <div class="bg-blue-50 border border-blue-200 rounded-md p-3">
          <div class="flex items-center">
            <i class="ti ti-info-circle text-blue-600 mr-2"></i>
            <div class="text-sm">
              <p class="font-medium text-blue-900">Payment Status:</p>
              <p class="text-blue-700">
                <span v-if="paymentForm.amountPaid === undefined || paymentForm.amountPaid === 0">
                  No amount entered → <strong>PENDING</strong>
                </span>
                <span v-else-if="paymentForm.amountPaid < (selectedExpense?.amountGross || 0)">
                  Partial payment → <strong>PARTIAL</strong>
                </span>
                <span v-else>
                  Full payment → <strong>PAID</strong>
                </span>
              </p>
            </div>
          </div>
        </div>

        <div class="flex justify-end gap-3 pt-2">
          <button @click="closePaymentModal" class="px-4 py-2 border border-gray-300 rounded-md text-sm">Cancel</button>
          <button @click="updatePaymentStatus" :disabled="updatingPayment" class="px-4 py-2 bg-blue-600 text-white rounded-md text-sm disabled:opacity-60">
            {{ updatingPayment ? 'Updating...' : 'Update Payment' }}
          </button>
        </div>
      </div>
    </div>
  <!-- Branch Creation Modal -->
    <div v-if="showBranchModal" class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
      <div class="w-full max-w-md bg-white rounded-xl p-6 space-y-4">
        <div class="flex items-center justify-between">
          <h2 class="text-lg font-semibold text-gray-900">Add Branch</h2>
          <button @click="showBranchModal = false" class="text-gray-500 hover:text-gray-700">
            <i class="ti ti-x text-xl"></i>
          </button>
        </div>

        <div v-if="branchError" class="bg-red-50 border border-red-200 rounded-md p-3">
          <p class="text-sm text-red-700">{{ branchError }}</p>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">
            Branch Name <span class="text-red-500">*</span>
          </label>
          <input 
            v-model="newBranch.name" 
            type="text" 
            placeholder="Enter branch name" 
            :class="['w-full border-gray-300 rounded-md text-sm', { 'border-red-500': !newBranch.name && branchSubmitted }]"
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Branch Code (optional)</label>
          <input v-model="newBranch.code" type="text" placeholder="Enter branch code" class="w-full border-gray-300 rounded-md text-sm" />
        </div>

        <div class="flex justify-end gap-3 pt-2">
          <button @click="showBranchModal = false" class="px-4 py-2 border border-gray-300 rounded-md text-sm">Cancel</button>
          <button @click="createBranch" :disabled="creatingBranch" class="px-4 py-2 bg-primary-600 text-white rounded-md text-sm disabled:opacity-60">
            {{ creatingBranch ? 'Creating...' : 'Create Branch' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Department Creation Modal -->
    <div v-if="showDepartmentModal" class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
      <div class="w-full max-w-md bg-white rounded-xl p-6 space-y-4">
        <div class="flex items-center justify-between">
          <h2 class="text-lg font-semibold text-gray-900">Add Department</h2>
          <button @click="showDepartmentModal = false" class="text-gray-500 hover:text-gray-700">
            <i class="ti ti-x text-xl"></i>
          </button>
        </div>

        <div v-if="departmentError" class="bg-red-50 border border-red-200 rounded-md p-3">
          <p class="text-sm text-red-700">{{ departmentError }}</p>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">
            Department Name <span class="text-red-500">*</span>
          </label>
          <input 
            v-model="newDepartment.name" 
            type="text" 
            placeholder="Enter department name" 
            :class="['w-full border-gray-300 rounded-md text-sm', { 'border-red-500': !newDepartment.name && departmentSubmitted }]"
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Department Code (optional)</label>
          <input v-model="newDepartment.code" type="text" placeholder="Enter department code" class="w-full border-gray-300 rounded-md text-sm" />
        </div>

        <div class="flex justify-end gap-3 pt-2">
          <button @click="showDepartmentModal = false" class="px-4 py-2 border border-gray-300 rounded-md text-sm">Cancel</button>
          <button @click="createDepartment" :disabled="creatingDepartment" class="px-4 py-2 bg-primary-600 text-white rounded-md text-sm disabled:opacity-60">
            {{ creatingDepartment ? 'Creating...' : 'Create Department' }}
          </button>
        </div>
      </div>
    </div>
  </DashboardLayout>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import DashboardLayout from '@/layouts/DashboardLayout.vue'
import { expensesService, type Expense } from '@/services/expenses'
import { useCurrency } from '@/composables/useCurrency'
import { useAuthStore } from '@/stores/auth'

const { formatCurrency, currencySymbol } = useCurrency()
const authStore = useAuthStore()
const router = useRouter()
const isAdmin = computed(() => authStore.user?.role === 'ADMIN')

const loading = ref(false)
const creating = ref(false)
const showCreateDrawer = ref(false)
const selectedReceiptFile = ref<File | null>(null)
const generatingRecurring = ref(false)
const showCategoryModal = ref(false)
const creatingCategory = ref(false)
const showBranchModal = ref(false)
const creatingBranch = ref(false)
const showDepartmentModal = ref(false)
const creatingDepartment = ref(false)
const showPaymentModal = ref(false)
const updatingPayment = ref(false)
const selectedExpense = ref<Expense | null>(null)
const formSubmitted = ref(false)
const categorySubmitted = ref(false)
const branchSubmitted = ref(false)
const departmentSubmitted = ref(false)
const paymentSubmitted = ref(false)
const formError = ref('')
const categoryError = ref('')
const branchError = ref('')
const departmentError = ref('')
const paymentError = ref('')
const confirmDeleteId = ref<string | null>(null)

const expenses = ref<Expense[]>([])
const categories = ref<Array<{ id: string; name: string }>>([])
const branches = ref<Array<{ id: string; name: string }>>([])
const departments = ref<Array<{ id: string; name: string }>>([])
const pagination = reactive({ page: 1, limit: 20, total: 0, totalPages: 0 })
const totals = reactive({ gross: 0, net: 0, vat: 0 })
const recurringSummary = reactive({
  upcomingWindowDays: 7,
  overdueCount: 0,
  dueTodayCount: 0,
  upcomingCount: 0,
})
const budgetSummary = reactive({
  totalBudgets: 0,
  thresholdBreached: 0,
  overBudget: 0,
})

const filters = reactive({
  search: '',
  approvalStatus: '',
  paymentStatus: '',
  dateFrom: '',
  dateTo: '',
})

const form = reactive({
  title: '',
  description: '',
  expenseDate: '',
  dueDate: '',
  vendorName: '',
  referenceNumber: '',
  expenseCategoryId: '',
  branchId: '',
  departmentId: '',
  paymentMethod: 'CASH' as const,
  amountGross: 0,
  amountNet: 0,
  vatAmount: 0,
  vatMode: 'NONE' as const,
})

const newCategory = reactive({
  name: '',
  description: '',
})

const newBranch = reactive({
  name: '',
  code: '',
})

const newDepartment = reactive({
  name: '',
  code: '',
})

const paymentForm = reactive({
  amountPaid: undefined as number | undefined,
  paymentDate: new Date().toISOString().split('T')[0],
  notes: '',
})

const formatDate = (value: string): string => {
  if (!value) return '-'
  return new Date(value).toLocaleDateString('en-TZ')
}

const approvalClass = (status: string): string => {
  if (status === 'APPROVED') return 'bg-emerald-100 text-emerald-700'
  if (status === 'REJECTED') return 'bg-red-100 text-red-700'
  return 'bg-amber-100 text-amber-700'
}

const paymentClass = (status: string): string => {
  if (status === 'PAID') return 'bg-emerald-100 text-emerald-700'
  if (status === 'PARTIAL') return 'bg-blue-100 text-blue-700'
  return 'bg-gray-100 text-gray-700'
}

const getAmountPaid = (expense: Expense): string => {
  if (!expense.description) return formatCurrency(0)
  
  // Parse payment amounts from description
  const lines = expense.description.split('\n')
  let totalPaid = 0
  
  lines.forEach(line => {
    const paymentMatch = line.match(/\[Payment updated on (.+?) - (.+?)\]/)
    if (paymentMatch) {
      const [, , details] = paymentMatch
      const amountMatch = details.match(/Amount paid: (.+?)(?:,|$)/)
      
      if (amountMatch) {
        const amountStr = amountMatch[1].replace(/[^\d.-]/g, '')
        const amount = Number.parseFloat(amountStr) || 0
        totalPaid += amount
      }
    }
  })
  
  return formatCurrency(totalPaid)
}

const resetForm = (): void => {
  form.title = ''
  form.description = ''
  form.expenseDate = new Date().toISOString().split('T')[0]
  form.dueDate = ''
  form.vendorName = ''
  form.referenceNumber = ''
  form.expenseCategoryId = categories.value[0]?.id || ''
  form.branchId = branches.value[0]?.id || ''
  form.departmentId = departments.value[0]?.id || ''
  form.paymentMethod = 'CASH'
  form.amountGross = 0
  form.amountNet = 0
  form.vatAmount = 0
  form.vatMode = 'NONE'
}

const closeCreateDrawer = (): void => {
  showCreateDrawer.value = false
  formSubmitted.value = false
  formError.value = ''
}

const openCreateDrawer = (): void => {
  resetForm()
  selectedReceiptFile.value = null
  formSubmitted.value = false
  formError.value = ''
  showCreateDrawer.value = true
}

const openPaymentModal = (expense: Expense): void => {
  selectedExpense.value = expense
  paymentForm.amountPaid = undefined
  paymentForm.paymentDate = new Date().toISOString().split('T')[0]
  paymentForm.notes = ''
  paymentSubmitted.value = false
  paymentError.value = ''
  showPaymentModal.value = true
}

const openExpenseDetail = (expenseId: string): void => {
  // Navigate to expense detail page
  router.push(`/admin/expenses/${expenseId}`)
}

const closePaymentModal = (): void => {
  showPaymentModal.value = false
  paymentSubmitted.value = false
  paymentError.value = ''
  selectedExpense.value = null
}

const calculatePaymentStatus = (): string => {
  if (!selectedExpense.value) return 'PENDING'
  
  const amount = paymentForm.amountPaid
  const total = selectedExpense.value.amountGross || 0
  
  if (!amount || amount === 0) return 'PENDING'
  if (amount < total) return 'PARTIAL'
  return 'PAID'
}

const handleReceiptFileChange = (event: Event): void => {
  const target = event.target as HTMLInputElement
  selectedReceiptFile.value = target.files?.[0] || null
}

const loadDimensions = async (): Promise<void> => {
  const [categoriesData, branchesData, departmentsData] = await Promise.all([
    expensesService.listCategories(),
    expensesService.listBranches(),
    expensesService.listDepartments(),
  ])
  categories.value = categoriesData
  branches.value = branchesData
  departments.value = departmentsData
}

const loadExpenses = async (resetPage = false): Promise<void> => {
  if (resetPage) pagination.page = 1
  loading.value = true
  try {
    const response = await expensesService.getExpenses({
      search: filters.search || undefined,
      approvalStatus: (filters.approvalStatus as any) || undefined,
      paymentStatus: (filters.paymentStatus as any) || undefined,
      dateFrom: filters.dateFrom || undefined,
      dateTo: filters.dateTo || undefined,
      page: pagination.page,
      limit: pagination.limit,
    })
    expenses.value = response.data
    totals.gross = response.totals.gross
    totals.net = response.totals.net
    totals.vat = response.totals.vat
    pagination.total = response.meta.total
    pagination.totalPages = response.meta.totalPages
    pagination.page = response.meta.page
  } catch (error) {
    console.error('Failed to load expenses:', error)
  } finally {
    loading.value = false
  }
}

const goToPage = (page: number): void => {
  if (page < 1 || page > pagination.totalPages) return
  pagination.page = page
  loadExpenses()
}

const loadRecurringSummary = async (): Promise<void> => {
  try {
    const summary = await expensesService.getRecurringRemindersSummary(7)
    recurringSummary.upcomingWindowDays = summary.upcomingWindowDays
    recurringSummary.overdueCount = summary.overdueCount
    recurringSummary.dueTodayCount = summary.dueTodayCount
    recurringSummary.upcomingCount = summary.upcomingCount
  } catch (error) {
    console.error('Failed to load recurring reminders summary:', error)
  }
}

const generateDueRecurringExpenses = async (): Promise<void> => {
  generatingRecurring.value = true
  try {
    await expensesService.generateDueRecurringExpenses()
    await Promise.all([loadExpenses(), loadRecurringSummary()])
  } catch (error) {
    console.error('Failed to generate due recurring expenses:', error)
  } finally {
    generatingRecurring.value = false
  }
}

const loadBudgetSummary = async (): Promise<void> => {
  try {
    const budgets = await expensesService.listBudgets({ isActive: true, limit: 100 })
    budgetSummary.totalBudgets = budgets.length
    budgetSummary.thresholdBreached = budgets.filter((budget) => budget.usage?.isThresholdBreached).length
    budgetSummary.overBudget = budgets.filter((budget) => budget.usage?.isOverBudget).length
  } catch (error) {
    console.error('Failed to load budget summary:', error)
  }
}

const createExpense = async (): Promise<void> => {
  formSubmitted.value = true
  formError.value = ''

  // Validation
  if (!form.title) {
    formError.value = 'Title is required'
    return
  }
  if (!form.expenseDate) {
    formError.value = 'Expense date is required'
    return
  }
  if (!form.expenseCategoryId) {
    formError.value = 'Category is required'
    return
  }
  if (!form.amountGross || form.amountGross <= 0) {
    formError.value = 'Gross amount must be greater than 0'
    return
  }

  creating.value = true
  try {
    const expense = await expensesService.createExpense({
      title: form.title,
      description: form.description || undefined,
      expenseDate: form.expenseDate,
      dueDate: form.dueDate || undefined,
      vendorName: form.vendorName || undefined,
      referenceNumber: form.referenceNumber || undefined,
      expenseCategoryId: form.expenseCategoryId,
      branchId: form.branchId || undefined,
      departmentId: form.departmentId || undefined,
      paymentMethod: form.paymentMethod,
      amountGross: form.amountGross,
      amountNet: form.amountNet || undefined,
      vatAmount: form.vatAmount || undefined,
      vatMode: form.vatMode,
    })

    if (selectedReceiptFile.value) {
      await expensesService.uploadAttachment(expense.id, selectedReceiptFile.value)
    }

    closeCreateDrawer()
    await loadExpenses()
  } catch (error) {
    console.error('Failed to create expense:', error)
    formError.value = 'Failed to create expense. Please try again.'
  } finally {
    creating.value = false
  }
}

const createCategory = async (): Promise<void> => {
  categorySubmitted.value = true
  categoryError.value = ''

  if (!newCategory.name) {
    categoryError.value = 'Category name is required'
    return
  }

  creatingCategory.value = true
  try {
    await expensesService.createCategory({
      name: newCategory.name,
      description: newCategory.description || undefined,
    })
    
    // Reset and close modal
    newCategory.name = ''
    newCategory.description = ''
    categorySubmitted.value = false
    showCategoryModal.value = false
    
    // Reload categories
    await loadDimensions()
  } catch (error) {
    console.error('Failed to create category:', error)
    categoryError.value = 'Failed to create category. Please try again.'
  } finally {
    creatingCategory.value = false
  }
}

const createBranch = async (): Promise<void> => {
  branchSubmitted.value = true
  branchError.value = ''

  if (!newBranch.name) {
    branchError.value = 'Branch name is required'
    return
  }

  creatingBranch.value = true
  try {
    await expensesService.createBranch({
      name: newBranch.name,
      code: newBranch.code || undefined,
    })
    
    // Reset and close modal
    newBranch.name = ''
    newBranch.code = ''
    branchSubmitted.value = false
    showBranchModal.value = false
    
    // Reload dimensions
    await loadDimensions()
  } catch (error) {
    console.error('Failed to create branch:', error)
    branchError.value = 'Failed to create branch. Please try again.'
  } finally {
    creatingBranch.value = false
  }
}

const createDepartment = async (): Promise<void> => {
  departmentSubmitted.value = true
  departmentError.value = ''

  if (!newDepartment.name) {
    departmentError.value = 'Department name is required'
    return
  }

  creatingDepartment.value = true
  try {
    await expensesService.createDepartment({
      name: newDepartment.name,
      code: newDepartment.code || undefined,
    })
    
    // Reset and close modal
    newDepartment.name = ''
    newDepartment.code = ''
    departmentSubmitted.value = false
    showDepartmentModal.value = false
    
    // Reload dimensions
    await loadDimensions()
  } catch (error) {
    console.error('Failed to create department:', error)
    departmentError.value = 'Failed to create department. Please try again.'
  } finally {
    creatingDepartment.value = false
  }
}

const updatePaymentStatus = async (): Promise<void> => {
  if (!selectedExpense.value) return
  
  paymentSubmitted.value = true
  paymentError.value = ''

  // Validation
  if (paymentForm.amountPaid === undefined || paymentForm.amountPaid < 0) {
    paymentError.value = 'Please enter a valid amount paid'
    return
  }

  updatingPayment.value = true
  try {
    const newPaymentStatus = calculatePaymentStatus()
    
    // Prepare update payload
    const updatePayload: any = {
      paymentStatus: newPaymentStatus as any,
    }

    // Append payment information to description if payment date or notes provided
    let updatedDescription = selectedExpense.value.description || ''
    const paymentInfo = []
    
    if (paymentForm.paymentDate) {
      paymentInfo.push(`Payment date: ${paymentForm.paymentDate}`)
    }
    
    if (paymentForm.notes) {
      paymentInfo.push(`Payment notes: ${paymentForm.notes}`)
    }
    
    if (paymentForm.amountPaid !== undefined && paymentForm.amountPaid > 0) {
      paymentInfo.push(`Amount paid: ${formatCurrency(paymentForm.amountPaid)}`)
    }
    
    if (paymentInfo.length > 0) {
      const paymentText = `[Payment updated on ${new Date().toLocaleDateString()} - ${paymentInfo.join(', ')}]`
      updatedDescription = updatedDescription ? `${updatedDescription}\n\n${paymentText}` : paymentText
      updatePayload.description = updatedDescription
    }
    
    await expensesService.updateExpense(selectedExpense.value.id, updatePayload)

    closePaymentModal()
    await loadExpenses()
  } catch (error) {
    console.error('Failed to update payment status:', error)
    paymentError.value = 'Failed to update payment status. Please try again.'
  } finally {
    updatingPayment.value = false
  }
}

const approveExpense = async (id: string): Promise<void> => {
  try {
    await expensesService.approveExpense(id)
    await loadExpenses()
  } catch (error) {
    console.error('Failed to approve expense:', error)
  }
}

const rejectExpense = async (id: string): Promise<void> => {
  try {
    await expensesService.rejectExpense(id, 'Rejected by admin')
    await loadExpenses()
  } catch (error) {
    console.error('Failed to reject expense:', error)
  }
}

const deleteExpense = async (id: string): Promise<void> => {
  if (confirmDeleteId.value !== id) {
    confirmDeleteId.value = id
    return
  }
  try {
    await expensesService.deleteExpense(id)
    confirmDeleteId.value = null
    await loadExpenses()
  } catch (error) {
    console.error('Failed to delete expense:', error)
  }
}

const cancelDelete = (): void => {
  confirmDeleteId.value = null
}

const setDatePreset = (preset: string): void => {
  const today = new Date()
  const todayStr = today.toISOString().split('T')[0]

  switch (preset) {
    case 'today':
      filters.dateFrom = todayStr
      filters.dateTo = todayStr
      break
    case 'week': {
      const dayOfWeek = today.getDay()
      const monday = new Date(today)
      monday.setDate(today.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1))
      filters.dateFrom = monday.toISOString().split('T')[0]
      filters.dateTo = todayStr
      break
    }
    case 'month':
      filters.dateFrom = new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split('T')[0]
      filters.dateTo = todayStr
      break
    case 'lastMonth':
      filters.dateFrom = new Date(today.getFullYear(), today.getMonth() - 1, 1).toISOString().split('T')[0]
      filters.dateTo = new Date(today.getFullYear(), today.getMonth(), 0).toISOString().split('T')[0]
      break
  }
  loadExpenses(true)
}

const clearFilters = (): void => {
  filters.search = ''
  filters.approvalStatus = ''
  filters.paymentStatus = ''
  filters.dateFrom = ''
  filters.dateTo = ''
  loadExpenses(true)
}

onMounted(async () => {
  await loadDimensions()
  resetForm()
  await Promise.all([loadExpenses(), loadRecurringSummary(), loadBudgetSummary()])
})
</script>
