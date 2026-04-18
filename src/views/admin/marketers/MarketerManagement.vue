<template>
  <DashboardLayout>
    <template #header>
      <div>
        <h1 class="text-2xl font-bold text-gray-900">Marketer Management</h1>
        <p class="mt-1 text-sm text-gray-500">
          Manage marketer applications and customer assignments
        </p>
      </div>
    </template>

    <div class="p-6">
      <!-- Tabs -->
      <div class="border-b border-gray-200 mb-6">
        <nav class="-mb-px flex space-x-8">
          <button
            @click="activeTab = 'applications'"
            :class="[
              'py-4 px-1 border-b-2 font-medium text-sm',
              activeTab === 'applications'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300',
            ]"
          >
            Applications
            <span
              v-if="pendingCount > 0"
              class="ml-2 bg-yellow-100 text-yellow-800 py-0.5 px-2 rounded-full text-xs"
            >
              {{ pendingCount }}
            </span>
          </button>
          <button
            @click="activeTab = 'active'"
            :class="[
              'py-4 px-1 border-b-2 font-medium text-sm',
              activeTab === 'active'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300',
            ]"
          >
            Active Marketers
          </button>
          <button
            @click="activeTab = 'assignments'"
            :class="[
              'py-4 px-1 border-b-2 font-medium text-sm',
              activeTab === 'assignments'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300',
            ]"
          >
            Customer Assignments
          </button>
          <button
            @click="activeTab = 'performance'"
            :class="[
              'py-4 px-1 border-b-2 font-medium text-sm',
              activeTab === 'performance'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300',
            ]"
          >
            Performance
          </button>
        </nav>
      </div>

      <!-- Header actions -->
      <div
        class="mb-4 flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between"
      >
        <div class="rounded-lg border border-gray-200 bg-white p-4">
          <div
            class="text-xs font-medium uppercase tracking-wide text-gray-500"
          >
            Global Commission Settings
          </div>
          <div
            v-if="globalSettingsCardLoading"
            class="mt-2 text-sm text-gray-500"
          >
            Loading settings...
          </div>
          <div
            v-else-if="globalSettingsCardError"
            class="mt-2 text-sm text-red-600"
          >
            {{ globalSettingsCardError }}
          </div>
          <div
            v-else-if="currentGlobalSettings"
            class="mt-2 grid grid-cols-1 gap-x-6 gap-y-1 text-sm text-gray-700 md:grid-cols-2"
          >
            <div>
              <span class="text-gray-500">Approval:</span>
              {{ currentGlobalSettings.approvalMode }}
            </div>
            <div>
              <span class="text-gray-500">Type:</span>
              {{
                commissionTypeLabel(
                  currentGlobalSettings.commissionType || "PERCENTAGE",
                )
              }}
            </div>
            <div>
              <span class="text-gray-500">Percentage:</span>
              {{ currentGlobalSettings.commissionPercentage ?? 0 }}%
            </div>
            <div>
              <span class="text-gray-500">Fixed:</span>
              {{
                formatCurrency(currentGlobalSettings.commissionFixedAmount ?? 0)
              }}
            </div>
            <div>
              <span class="text-gray-500">Cap:</span>
              {{
                currentGlobalSettings.commissionCapAmount != null
                  ? formatCurrency(currentGlobalSettings.commissionCapAmount)
                  : "No cap"
              }}
            </div>
          </div>
        </div>

        <div class="flex justify-end gap-3">
          <button
            @click="openGlobalCommissionModal"
            class="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 text-sm font-medium flex items-center gap-2"
          >
            <i class="ti ti-settings"></i>
            Global Commission
          </button>
          <button
            @click="showRegisterModal = true"
            class="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 text-sm font-medium flex items-center gap-2"
          >
            <i class="ti ti-user-plus"></i>
            Register Marketer
          </button>
        </div>
      </div>

      <!-- Applications Tab -->
      <div v-if="activeTab === 'applications'">
        <div v-if="loading" class="text-center py-12">
          <div
            class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"
          ></div>
        </div>

        <div
          v-else-if="applications.length === 0"
          class="text-center py-12 bg-white rounded-lg"
        >
          <svg
            class="mx-auto h-12 w-12 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
          <p class="mt-2 text-gray-500">No pending applications</p>
        </div>

        <div v-else class="space-y-4">
          <div
            v-for="application in applications"
            :key="application.id"
            class="bg-white rounded-lg shadow-sm p-6"
          >
            <div class="flex justify-between items-start mb-4">
              <div>
                <h3 class="text-lg font-medium text-gray-900">
                  {{
                    application.user?.firstName || application.user?.username
                  }}
                  {{ application.user?.lastName }}
                </h3>
                <p class="text-sm text-gray-600">
                  {{ application.user?.email }}
                </p>
              </div>
              <span
                :class="[
                  'px-3 py-1 rounded-full text-xs font-medium',
                  application.status === 'PENDING'
                    ? 'bg-yellow-100 text-yellow-800'
                    : application.status === 'APPROVED'
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800',
                ]"
              >
                {{ application.status }}
              </span>
            </div>

            <div class="mb-4">
              <h4 class="text-sm font-medium text-gray-700 mb-2">
                Application Details
              </h4>
              <div class="bg-gray-50 rounded-lg p-4">
                <p class="text-sm text-gray-700 whitespace-pre-wrap">
                  {{
                    application.marketerApplicationReason ||
                    "No reason provided"
                  }}
                </p>
              </div>
            </div>

            <div class="flex gap-3">
              <button
                @click="approveApplication(application.id)"
                :disabled="processing"
                class="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
              >
                Approve
              </button>
              <button
                @click="rejectApplication(application.id)"
                :disabled="processing"
                class="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
              >
                Reject
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Active Marketers Tab -->
      <div v-if="activeTab === 'active'">
        <div v-if="loading" class="text-center py-12">
          <div
            class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"
          ></div>
        </div>

        <div
          v-else-if="activeMarketers.length === 0"
          class="text-center py-12 bg-white rounded-lg"
        >
          <p class="text-gray-500">No active marketers</p>
        </div>

        <div v-else class="bg-white rounded-lg shadow-sm overflow-hidden">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th
                  class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Marketer
                </th>
                <th
                  class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Contact
                </th>
                <th
                  class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Assigned Customers
                </th>
                <th
                  class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Total Orders
                </th>
                <th
                  class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Actions
                </th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr v-for="marketer in activeMarketers" :key="marketer.id">
                <td class="px-6 py-4 whitespace-nowrap">
                  <router-link
                    :to="`/admin/marketers/${marketer.id}`"
                    class="text-sm font-medium text-primary-700 hover:text-primary-900 hover:underline"
                  >
                    {{ marketer.firstName }} {{ marketer.lastName }}
                  </router-link>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="text-sm text-gray-600">{{ marketer.email }}</div>
                  <div class="text-sm text-gray-600">{{ marketer.phone }}</div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                  {{ marketer.customerCount || 0 }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                  {{ marketer.totalOrders || 0 }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm">
                  <div class="flex items-center gap-3">
                    <router-link
                      :to="`/admin/marketers/${marketer.id}`"
                      class="text-indigo-600 hover:text-indigo-900"
                    >
                      Details
                    </router-link>
                    <button
                      type="button"
                      @click="viewPerformance(marketer)"
                      class="text-blue-600 hover:text-blue-900"
                    >
                      Performance
                    </button>
                    <button
                      type="button"
                      @click="openCommissionModal(marketer)"
                      class="text-primary-600 hover:text-primary-900"
                    >
                      Commission
                    </button>
                    <button
                      type="button"
                      @click="deactivateMarketer(marketer.id)"
                      class="text-red-600 hover:text-red-900"
                    >
                      Deactivate
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Assignments Tab -->
      <div v-if="activeTab === 'assignments'">
        <div class="mb-4">
          <button
            @click="showAssignmentModal = true"
            class="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
          >
            New Assignment
          </button>
        </div>

        <div v-if="loading" class="text-center py-12">
          <div
            class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"
          ></div>
        </div>

        <div
          v-else-if="assignments.length === 0"
          class="text-center py-12 bg-white rounded-lg"
        >
          <p class="text-gray-500">No customer assignments</p>
        </div>

        <div v-else class="bg-white rounded-lg shadow-sm overflow-hidden">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th
                  class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Customer
                </th>
                <th
                  class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Marketer
                </th>
                <th
                  class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Assigned Date
                </th>
                <th
                  class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Actions
                </th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr v-for="assignment in assignments" :key="assignment.id">
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="text-sm font-medium text-gray-900">
                    {{ assignment.customer?.firstName }}
                    {{ assignment.customer?.lastName }}
                  </div>
                  <div class="text-sm text-gray-600">
                    {{ assignment.customer?.email }}
                  </div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="text-sm text-gray-900">
                    {{ assignment.marketer?.firstName }}
                    {{ assignment.marketer?.lastName }}
                  </div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                  {{ formatDate(assignment.assignedAt) }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm">
                  <button
                    @click="removeAssignment(assignment.id)"
                    class="text-red-600 hover:text-red-900"
                  >
                    Remove
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Assignment Modal -->
      <TransitionRoot appear :show="showAssignmentModal" as="template">
        <Dialog
          as="div"
          @close="showAssignmentModal = false"
          class="relative z-50"
        >
          <TransitionChild
            as="template"
            enter="duration-300 ease-out"
            enter-from="opacity-0"
            enter-to="opacity-100"
            leave="duration-200 ease-in"
            leave-from="opacity-100"
            leave-to="opacity-0"
          >
            <div class="fixed inset-0 bg-black bg-opacity-25" />
          </TransitionChild>

          <div class="fixed inset-0 overflow-y-auto">
            <div class="flex min-h-full items-center justify-center p-4">
              <TransitionChild
                as="template"
                enter="duration-300 ease-out"
                enter-from="opacity-0 scale-95"
                enter-to="opacity-100 scale-100"
                leave="duration-200 ease-in"
                leave-from="opacity-100 scale-100"
                leave-to="opacity-0 scale-95"
              >
                <DialogPanel
                  class="w-full max-w-md transform overflow-hidden rounded-2xl bg-white p-6 text-left align-middle shadow-xl transition-all"
                >
                  <DialogTitle
                    as="h3"
                    class="text-lg font-medium leading-6 text-gray-900 mb-4"
                  >
                    Assign Customer to Marketer
                  </DialogTitle>

                  <form @submit.prevent="createAssignment" class="space-y-4">
                    <div>
                      <label
                        class="block text-sm font-medium text-gray-700 mb-1"
                        >Customer</label
                      >
                      <select
                        v-model="assignmentForm.customerId"
                        required
                        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      >
                        <option value="">Select customer</option>
                        <option
                          v-for="customer in customers"
                          :key="customer.id"
                          :value="customer.id"
                        >
                          {{ customer.firstName }} {{ customer.lastName }} ({{
                            customer.email
                          }})
                        </option>
                      </select>
                    </div>

                    <div>
                      <label
                        class="block text-sm font-medium text-gray-700 mb-1"
                        >Marketer</label
                      >
                      <select
                        v-model="assignmentForm.marketerId"
                        required
                        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      >
                        <option value="">Select marketer</option>
                        <option
                          v-for="marketer in activeMarketers"
                          :key="marketer.id"
                          :value="marketer.id"
                        >
                          {{ marketer.firstName }} {{ marketer.lastName }}
                        </option>
                      </select>
                    </div>

                    <div class="flex gap-3 mt-6">
                      <button
                        type="button"
                        @click="showAssignmentModal = false"
                        class="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        class="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
                        :disabled="processing"
                      >
                        Assign
                      </button>
                    </div>
                  </form>
                </DialogPanel>
              </TransitionChild>
            </div>
          </div>
        </Dialog>
      </TransitionRoot>

      <!-- Performance Tab -->
      <div v-if="activeTab === 'performance'">
        <div
          v-if="!selectedMarketer"
          class="text-center py-12 bg-white rounded-lg"
        >
          <p class="text-gray-500">
            Select a marketer from the "Active Marketers" tab and click
            "Performance" to view their stats.
          </p>
        </div>
        <div v-else>
          <div class="mb-6">
            <h3 class="text-lg font-semibold text-gray-900">
              {{ selectedMarketer.firstName }} {{ selectedMarketer.lastName }} —
              Performance
            </h3>
            <div class="flex gap-3 mt-3">
              <div>
                <label class="block text-xs text-gray-500 mb-1"
                  >Start Date</label
                >
                <input
                  v-model="perfStartDate"
                  type="date"
                  class="px-3 py-1.5 border rounded-lg text-sm"
                />
              </div>
              <div>
                <label class="block text-xs text-gray-500 mb-1">End Date</label>
                <input
                  v-model="perfEndDate"
                  type="date"
                  class="px-3 py-1.5 border rounded-lg text-sm"
                />
              </div>
              <div class="flex items-end">
                <button
                  @click="fetchPerformance"
                  class="px-3 py-1.5 bg-primary-600 text-white rounded-lg text-sm hover:bg-primary-700"
                >
                  Apply
                </button>
              </div>
            </div>
          </div>

          <!-- KPI Cards -->
          <div class="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
            <div class="bg-white rounded-lg shadow-sm p-4">
              <div class="text-sm text-gray-500">Total Orders</div>
              <div class="text-2xl font-bold text-gray-900">
                {{ performance.totalOrders }}
              </div>
            </div>
            <div class="bg-white rounded-lg shadow-sm p-4">
              <div class="text-sm text-gray-500">Total Revenue</div>
              <div class="text-2xl font-bold text-gray-900">
                {{ formatCurrency(performance.totalRevenue) }}
              </div>
            </div>
            <div class="bg-white rounded-lg shadow-sm p-4">
              <div class="text-sm text-gray-500">Commission Earned</div>
              <div class="text-2xl font-bold text-green-600">
                {{ formatCurrency(performance.totalCommissionEarned) }}
              </div>
            </div>
            <div class="bg-white rounded-lg shadow-sm p-4">
              <div class="text-sm text-gray-500">Avg Order Value</div>
              <div class="text-2xl font-bold text-gray-900">
                {{ formatCurrency(performance.avgOrderValue) }}
              </div>
            </div>
            <div class="bg-white rounded-lg shadow-sm p-4">
              <div class="text-sm text-gray-500">Assigned Customers</div>
              <div class="text-2xl font-bold text-gray-900">
                {{ performance.assignedCustomers }}
              </div>
            </div>
          </div>

          <!-- Commission Config Card -->
          <div
            v-if="selectedMarketerCommission"
            class="bg-white rounded-lg shadow-sm p-4 mb-6"
          >
            <div class="flex items-center justify-between mb-2">
              <h4 class="font-medium text-gray-900">
                Commission Configuration
              </h4>
              <span
                v-if="selectedMarketerCommission.isGlobalDefault"
                class="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded"
                >Global Default</span
              >
              <span
                v-else
                class="text-xs bg-primary-100 text-primary-700 px-2 py-0.5 rounded"
                >Custom Override</span
              >
            </div>
            <div class="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <span class="text-gray-500">Type</span>
                <div class="font-medium">
                  {{
                    commissionTypeLabel(
                      selectedMarketerCommission.commissionType,
                    )
                  }}
                </div>
              </div>
              <div v-if="selectedMarketerCommission.percentageValue != null">
                <span class="text-gray-500">Percentage</span>
                <div class="font-medium">
                  {{ selectedMarketerCommission.percentageValue }}%
                </div>
              </div>
              <div
                v-if="
                  selectedMarketerCommission.fixedAmountValue != null &&
                  selectedMarketerCommission.fixedAmountValue > 0
                "
              >
                <span class="text-gray-500">Fixed Amount</span>
                <div class="font-medium">
                  {{
                    formatCurrency(selectedMarketerCommission.fixedAmountValue)
                  }}
                </div>
              </div>
              <div>
                <span class="text-gray-500">Cap</span>
                <div class="font-medium">
                  {{
                    selectedMarketerCommission.capAmount != null
                      ? formatCurrency(selectedMarketerCommission.capAmount)
                      : "No cap"
                  }}
                </div>
              </div>
            </div>
          </div>

          <!-- Orders Table -->
          <div class="bg-white rounded-lg shadow-sm overflow-hidden">
            <div class="px-6 py-4 border-b font-medium text-gray-900">
              Orders
            </div>
            <div v-if="perfLoading" class="text-center py-8">
              <div
                class="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-primary-600"
              ></div>
            </div>
            <div
              v-else-if="perfOrders.length === 0"
              class="text-center py-8 text-gray-500"
            >
              No orders found.
            </div>
            <table v-else class="min-w-full divide-y divide-gray-200">
              <thead class="bg-gray-50">
                <tr>
                  <th
                    class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase"
                  >
                    Order #
                  </th>
                  <th
                    class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase"
                  >
                    Date
                  </th>
                  <th
                    class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase"
                  >
                    Customer
                  </th>
                  <th
                    class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase"
                  >
                    Total
                  </th>
                  <th
                    class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase"
                  >
                    Commission
                  </th>
                  <th
                    class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase"
                  >
                    Status
                  </th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-100">
                <tr
                  v-for="order in perfOrders"
                  :key="order.id"
                  class="hover:bg-gray-50"
                >
                  <td class="px-4 py-3 text-sm font-mono">
                    {{ order.id.substring(0, 8).toUpperCase() }}
                  </td>
                  <td class="px-4 py-3 text-sm text-gray-600">
                    {{ formatDate(order.createdAt) }}
                  </td>
                  <td class="px-4 py-3 text-sm">
                    {{ order.customerName || "N/A" }}
                  </td>
                  <td class="px-4 py-3 text-sm font-medium">
                    {{ formatCurrency(order.totalAmount) }}
                  </td>
                  <td class="px-4 py-3 text-sm text-green-600 font-medium">
                    {{ formatCurrency(order.commissionEarned) }}
                  </td>
                  <td class="px-4 py-3 text-sm">
                    <span
                      :class="[
                        'px-2 py-0.5 rounded-full text-xs font-medium',
                        order.status === 'COMPLETED'
                          ? 'bg-green-100 text-green-800'
                          : order.status === 'PENDING'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-gray-100 text-gray-800',
                      ]"
                      >{{ order.status }}</span
                    >
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Global Commission Settings Modal -->
      <TransitionRoot appear :show="showGlobalCommissionModal" as="template">
        <Dialog
          as="div"
          @close="showGlobalCommissionModal = false"
          class="relative z-50"
        >
          <TransitionChild
            as="template"
            enter="duration-300 ease-out"
            enter-from="opacity-0"
            enter-to="opacity-100"
            leave="duration-200 ease-in"
            leave-from="opacity-100"
            leave-to="opacity-0"
          >
            <div class="fixed inset-0 bg-black bg-opacity-25" />
          </TransitionChild>
          <div class="fixed inset-0 overflow-y-auto">
            <div class="flex min-h-full items-center justify-center p-4">
              <TransitionChild
                as="template"
                enter="duration-300 ease-out"
                enter-from="opacity-0 scale-95"
                enter-to="opacity-100 scale-100"
                leave="duration-200 ease-in"
                leave-from="opacity-100 scale-100"
                leave-to="opacity-0 scale-95"
              >
                <DialogPanel
                  class="w-full max-w-lg transform overflow-hidden rounded-2xl bg-white p-6 text-left align-middle shadow-xl transition-all"
                >
                  <DialogTitle
                    as="h3"
                    class="text-lg font-medium leading-6 text-gray-900 mb-4"
                  >
                    Global Marketer Settings
                  </DialogTitle>

                  <div v-if="globalSettingsLoading" class="text-center py-8">
                    <div
                      class="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-primary-600"
                    ></div>
                  </div>

                  <form
                    v-else
                    @submit.prevent="saveGlobalCommissionSettings"
                    class="space-y-4"
                  >
                    <div>
                      <label
                        class="block text-sm font-medium text-gray-700 mb-1"
                        >Approval Mode</label
                      >
                      <select
                        v-model="globalCommissionForm.approvalMode"
                        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                      >
                        <option value="MANUAL">Manual Approval</option>
                        <option value="AUTOMATIC">Automatic Approval</option>
                      </select>
                    </div>

                    <div>
                      <label
                        class="block text-sm font-medium text-gray-700 mb-1"
                        >Commission Type</label
                      >
                      <select
                        v-model="globalCommissionForm.commissionType"
                        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                      >
                        <option value="PERCENTAGE">Percentage</option>
                        <option value="FIXED">Fixed Amount</option>
                        <option value="PERCENTAGE_AND_FIXED">
                          Percentage + Fixed
                        </option>
                      </select>
                    </div>

                    <div
                      v-if="
                        globalCommissionForm.commissionType === 'PERCENTAGE' ||
                        globalCommissionForm.commissionType ===
                          'PERCENTAGE_AND_FIXED'
                      "
                    >
                      <label
                        class="block text-sm font-medium text-gray-700 mb-1"
                        >Default Percentage (%)</label
                      >
                      <input
                        v-model.number="
                          globalCommissionForm.commissionPercentage
                        "
                        type="number"
                        min="0"
                        max="100"
                        step="0.1"
                        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                      />
                    </div>

                    <div
                      v-if="
                        globalCommissionForm.commissionType === 'FIXED' ||
                        globalCommissionForm.commissionType ===
                          'PERCENTAGE_AND_FIXED'
                      "
                    >
                      <label
                        class="block text-sm font-medium text-gray-700 mb-1"
                        >Default Fixed Amount</label
                      >
                      <input
                        v-model.number="
                          globalCommissionForm.commissionFixedAmount
                        "
                        type="number"
                        min="0"
                        step="0.01"
                        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                      />
                    </div>

                    <div>
                      <label
                        class="block text-sm font-medium text-gray-700 mb-1"
                        >Default Cap Amount (optional)</label
                      >
                      <input
                        v-model.number="
                          globalCommissionForm.commissionCapAmount
                        "
                        type="number"
                        min="0"
                        step="0.01"
                        placeholder="No cap"
                        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                      />
                    </div>

                    <div
                      v-if="globalSettingsError"
                      class="p-3 bg-red-50 border border-red-200 rounded-lg"
                    >
                      <p class="text-sm text-red-600">
                        {{ globalSettingsError }}
                      </p>
                    </div>

                    <div
                      v-if="globalSettingsSuccess"
                      class="p-3 bg-green-50 border border-green-200 rounded-lg"
                    >
                      <p class="text-sm text-green-700">
                        {{ globalSettingsSuccess }}
                      </p>
                    </div>

                    <div class="flex gap-3">
                      <button
                        type="button"
                        @click="showGlobalCommissionModal = false"
                        class="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        :disabled="globalSettingsSaving"
                        class="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50"
                      >
                        {{
                          globalSettingsSaving ? "Saving..." : "Save Settings"
                        }}
                      </button>
                    </div>
                  </form>
                </DialogPanel>
              </TransitionChild>
            </div>
          </div>
        </Dialog>
      </TransitionRoot>

      <!-- Register Marketer Modal -->
      <TransitionRoot appear :show="showRegisterModal" as="template">
        <Dialog
          as="div"
          @close="showRegisterModal = false"
          class="relative z-50"
        >
          <TransitionChild
            as="template"
            enter="duration-300 ease-out"
            enter-from="opacity-0"
            enter-to="opacity-100"
            leave="duration-200 ease-in"
            leave-from="opacity-100"
            leave-to="opacity-0"
          >
            <div class="fixed inset-0 bg-black bg-opacity-25" />
          </TransitionChild>
          <div class="fixed inset-0 overflow-y-auto">
            <div class="flex min-h-full items-center justify-center p-4">
              <TransitionChild
                as="template"
                enter="duration-300 ease-out"
                enter-from="opacity-0 scale-95"
                enter-to="opacity-100 scale-100"
                leave="duration-200 ease-in"
                leave-from="opacity-100 scale-100"
                leave-to="opacity-0 scale-95"
              >
                <DialogPanel
                  class="w-full max-w-md transform overflow-hidden rounded-2xl bg-white p-6 text-left align-middle shadow-xl transition-all"
                >
                  <DialogTitle
                    as="h3"
                    class="text-lg font-medium leading-6 text-gray-900 mb-4"
                    >Register New Marketer</DialogTitle
                  >
                  <form
                    @submit.prevent="handleRegisterMarketer"
                    class="space-y-4"
                  >
                    <div>
                      <label
                        class="block text-sm font-medium text-gray-700 mb-1"
                        >Username <span class="text-red-500">*</span></label
                      >
                      <input
                        v-model="registerForm.username"
                        required
                        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                      />
                    </div>
                    <div>
                      <label
                        class="block text-sm font-medium text-gray-700 mb-1"
                        >Email <span class="text-red-500">*</span></label
                      >
                      <input
                        v-model="registerForm.email"
                        type="email"
                        required
                        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                      />
                    </div>
                    <div class="grid grid-cols-2 gap-3">
                      <div>
                        <label
                          class="block text-sm font-medium text-gray-700 mb-1"
                          >First Name <span class="text-red-500">*</span></label
                        >
                        <input
                          v-model="registerForm.firstName"
                          required
                          class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                        />
                      </div>
                      <div>
                        <label
                          class="block text-sm font-medium text-gray-700 mb-1"
                          >Last Name</label
                        >
                        <input
                          v-model="registerForm.lastName"
                          class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                        />
                      </div>
                    </div>
                    <div>
                      <label
                        class="block text-sm font-medium text-gray-700 mb-1"
                        >Phone</label
                      >
                      <input
                        v-model="registerForm.phone"
                        type="tel"
                        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                      />
                    </div>
                    <div>
                      <label
                        class="block text-sm font-medium text-gray-700 mb-1"
                        >TIN</label
                      >
                      <input
                        v-model="registerForm.tinNumber"
                        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                      />
                    </div>
                    <div>
                      <label
                        class="block text-sm font-medium text-gray-700 mb-1"
                        >Address</label
                      >
                      <input
                        v-model="registerForm.address"
                        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                      />
                    </div>
                    <div>
                      <label
                        class="block text-sm font-medium text-gray-700 mb-1"
                        >VRN</label
                      >
                      <input
                        v-model="registerForm.vrn"
                        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                      />
                    </div>
                    <div
                      v-if="registerError"
                      class="p-3 bg-red-50 border border-red-200 rounded-lg"
                    >
                      <p class="text-sm text-red-600">{{ registerError }}</p>
                    </div>
                    <div
                      v-if="registerSuccess"
                      class="p-3 bg-green-50 border border-green-200 rounded-lg"
                    >
                      <p class="text-sm text-green-700">
                        {{ registerSuccess }}
                      </p>
                    </div>
                    <div class="flex gap-3">
                      <button
                        type="button"
                        @click="showRegisterModal = false"
                        class="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                      >
                        Close
                      </button>
                      <button
                        type="submit"
                        :disabled="registerSubmitting"
                        class="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50"
                      >
                        {{ registerSubmitting ? "Registering..." : "Register" }}
                      </button>
                    </div>
                  </form>
                </DialogPanel>
              </TransitionChild>
            </div>
          </div>
        </Dialog>
      </TransitionRoot>

      <!-- Commission Override Modal -->
      <TransitionRoot appear :show="showCommissionModal" as="template">
        <Dialog
          as="div"
          @close="showCommissionModal = false"
          class="relative z-50"
        >
          <TransitionChild
            as="template"
            enter="duration-300 ease-out"
            enter-from="opacity-0"
            enter-to="opacity-100"
            leave="duration-200 ease-in"
            leave-from="opacity-100"
            leave-to="opacity-0"
          >
            <div class="fixed inset-0 bg-black bg-opacity-25" />
          </TransitionChild>
          <div class="fixed inset-0 overflow-y-auto">
            <div class="flex min-h-full items-center justify-center p-4">
              <TransitionChild
                as="template"
                enter="duration-300 ease-out"
                enter-from="opacity-0 scale-95"
                enter-to="opacity-100 scale-100"
                leave="duration-200 ease-in"
                leave-from="opacity-100 scale-100"
                leave-to="opacity-0 scale-95"
              >
                <DialogPanel
                  class="w-full max-w-md transform overflow-hidden rounded-2xl bg-white p-6 text-left align-middle shadow-xl transition-all"
                >
                  <DialogTitle
                    as="h3"
                    class="text-lg font-medium leading-6 text-gray-900 mb-4"
                  >
                    Commission — {{ commissionMarketer?.firstName }}
                    {{ commissionMarketer?.lastName }}
                  </DialogTitle>
                  <div class="space-y-4">
                    <div>
                      <label
                        class="block text-sm font-medium text-gray-700 mb-1"
                        >Commission Type</label
                      >
                      <select
                        v-model="commissionForm.commissionType"
                        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                      >
                        <option value="PERCENTAGE">Percentage</option>
                        <option value="FIXED">Fixed Amount</option>
                        <option value="PERCENTAGE_AND_FIXED">
                          Percentage + Fixed
                        </option>
                      </select>
                    </div>
                    <div
                      v-if="
                        commissionForm.commissionType === 'PERCENTAGE' ||
                        commissionForm.commissionType === 'PERCENTAGE_AND_FIXED'
                      "
                    >
                      <label
                        class="block text-sm font-medium text-gray-700 mb-1"
                        >Percentage (%)</label
                      >
                      <input
                        v-model.number="commissionForm.percentageValue"
                        type="number"
                        min="0"
                        max="100"
                        step="0.1"
                        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                      />
                    </div>
                    <div
                      v-if="
                        commissionForm.commissionType === 'FIXED' ||
                        commissionForm.commissionType === 'PERCENTAGE_AND_FIXED'
                      "
                    >
                      <label
                        class="block text-sm font-medium text-gray-700 mb-1"
                        >Fixed Amount</label
                      >
                      <input
                        v-model.number="commissionForm.fixedAmountValue"
                        type="number"
                        min="0"
                        step="0.01"
                        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                      />
                    </div>
                    <div>
                      <label
                        class="block text-sm font-medium text-gray-700 mb-1"
                        >Cap Amount (optional)</label
                      >
                      <input
                        v-model.number="commissionForm.capAmount"
                        type="number"
                        min="0"
                        step="0.01"
                        placeholder="No cap"
                        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                      />
                    </div>
                    <div
                      v-if="commissionError"
                      class="p-3 bg-red-50 border border-red-200 rounded-lg"
                    >
                      <p class="text-sm text-red-600">{{ commissionError }}</p>
                    </div>
                    <div class="flex gap-3">
                      <button
                        type="button"
                        @click="showCommissionModal = false"
                        class="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                      >
                        Cancel
                      </button>
                      <button
                        v-if="!commissionConfig?.isGlobalDefault"
                        type="button"
                        @click="handleDeleteCommission"
                        class="px-4 py-2 text-red-600 hover:text-red-800 text-sm"
                      >
                        Reset to Global
                      </button>
                      <button
                        type="button"
                        @click="handleSaveCommission"
                        :disabled="commissionSubmitting"
                        class="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50"
                      >
                        {{ commissionSubmitting ? "Saving..." : "Save" }}
                      </button>
                    </div>
                  </div>
                </DialogPanel>
              </TransitionChild>
            </div>
          </div>
        </Dialog>
      </TransitionRoot>
    </div>
  </DashboardLayout>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, nextTick } from "vue";
import {
  TransitionRoot,
  TransitionChild,
  Dialog,
  DialogPanel,
  DialogTitle,
} from "@headlessui/vue";
import apiService from "@/services/apiService";
import {
  marketerService,
  type CommissionConfig,
  type MarketerSettings,
  type MarketerPerformance,
  type MarketerOrder,
} from "@/services/marketers";
import DashboardLayout from "@/layouts/DashboardLayout.vue";
import { useCurrency } from "@/composables/useCurrency";

const { formatCurrency } = useCurrency();

const activeTab = ref<
  "applications" | "active" | "assignments" | "performance"
>("applications");
const loading = ref(false);
const processing = ref(false);

const applications = ref<any[]>([]);
const activeMarketers = ref<any[]>([]);
const assignments = ref<any[]>([]);
const customers = ref<any[]>([]);

const showAssignmentModal = ref(false);
const assignmentForm = ref({
  customerId: "",
  marketerId: "",
});

const pendingCount = computed(() => {
  return applications.value.filter((app) => app.status === "PENDING").length;
});

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const fetchApplications = async () => {
  loading.value = true;
  try {
    const response = await marketerService.getApplications();
    applications.value = response;
  } catch (error) {
    console.error("Error fetching applications:", error);
  } finally {
    loading.value = false;
  }
};

const fetchActiveMarketers = async () => {
  loading.value = true;
  try {
    const response = await marketerService.getMarketers();
    activeMarketers.value = response;
  } catch (error) {
    console.error("Error fetching active marketers:", error);
  } finally {
    loading.value = false;
  }
};

const fetchAssignments = async () => {
  loading.value = true;
  try {
    const response = await apiService.get("/customer-assignment/all");
    assignments.value = response;
  } catch (error) {
    console.error("Error fetching assignments:", error);
  } finally {
    loading.value = false;
  }
};

const fetchCustomers = async () => {
  try {
    const response = await apiService.get(
      "/customer-assignment/available-customers",
    );
    customers.value = response;
  } catch (error) {
    console.error("Error fetching customers:", error);
  }
};

const approveApplication = async (applicationId: string) => {
  processing.value = true;
  try {
    await marketerService.reviewApplication(applicationId, "APPROVED");
    await fetchApplications();
    await fetchActiveMarketers();
  } catch (error) {
    console.error("Error approving application:", error);
  } finally {
    processing.value = false;
  }
};

const rejectApplication = async (applicationId: string) => {
  processing.value = true;
  try {
    await marketerService.reviewApplication(applicationId, "REJECTED");
    await fetchApplications();
  } catch (error) {
    console.error("Error rejecting application:", error);
  } finally {
    processing.value = false;
  }
};

const deactivateMarketer = async (userId: string) => {
  if (!confirm("Are you sure you want to deactivate this marketer?")) return;

  processing.value = true;
  try {
    await marketerService.revokeMarketer(userId);
    await fetchActiveMarketers();
  } catch (error) {
    console.error("Error deactivating marketer:", error);
  } finally {
    processing.value = false;
  }
};

const createAssignment = async () => {
  processing.value = true;
  try {
    await apiService.post(
      `/customer-assignment/marketer/${assignmentForm.value.marketerId}/assign`,
      {
        customerId: assignmentForm.value.customerId,
      },
    );
    showAssignmentModal.value = false;
    assignmentForm.value = { customerId: "", marketerId: "" };
    await fetchAssignments();
  } catch (error) {
    console.error("Error creating assignment:", error);
  } finally {
    processing.value = false;
  }
};

const removeAssignment = async (assignmentId: string) => {
  if (!confirm("Are you sure you want to remove this assignment?")) return;
  // Find the assignment to get marketer and customer IDs
  const assignment = assignments.value.find((a: any) => a.id === assignmentId);
  if (!assignment) return;

  processing.value = true;
  try {
    await apiService.delete(
      `/customer-assignment/marketer/${assignment.marketerId}/unassign`,
      {
        data: { customerId: assignment.customerId },
      },
    );
    await fetchAssignments();
  } catch (error) {
    console.error("Error removing assignment:", error);
  } finally {
    processing.value = false;
  }
};

// ─── Global Commission Settings ───
const showGlobalCommissionModal = ref(false);
const globalSettingsLoading = ref(false);
const globalSettingsSaving = ref(false);
const globalSettingsError = ref("");
const globalSettingsSuccess = ref("");
const globalSettingsCardLoading = ref(false);
const globalSettingsCardError = ref("");
const currentGlobalSettings = ref<MarketerSettings | null>(null);
const globalCommissionForm = ref<MarketerSettings>({
  approvalMode: "MANUAL",
  commissionType: "PERCENTAGE",
  commissionPercentage: 5,
  commissionFixedAmount: 0,
  commissionCapAmount: undefined,
});

const fetchGlobalSettingsSummary = async () => {
  globalSettingsCardLoading.value = true;
  globalSettingsCardError.value = "";

  try {
    const settings = await marketerService.getSettings();
    currentGlobalSettings.value = settings;
  } catch (error: any) {
    globalSettingsCardError.value =
      error.response?.data?.message || "Failed to load global settings";
  } finally {
    globalSettingsCardLoading.value = false;
  }
};

const openGlobalCommissionModal = async () => {
  showGlobalCommissionModal.value = true;
  globalSettingsLoading.value = true;
  globalSettingsError.value = "";
  globalSettingsSuccess.value = "";

  try {
    const settings = await marketerService.getSettings();
    globalCommissionForm.value = {
      approvalMode: settings.approvalMode,
      commissionType: settings.commissionType ?? "PERCENTAGE",
      commissionPercentage: settings.commissionPercentage ?? 5,
      commissionFixedAmount: settings.commissionFixedAmount ?? 0,
      commissionCapAmount: settings.commissionCapAmount ?? undefined,
    };
  } catch (error: any) {
    globalSettingsError.value =
      error.response?.data?.message || "Failed to load global settings";
  } finally {
    globalSettingsLoading.value = false;
  }
};

const saveGlobalCommissionSettings = async () => {
  globalSettingsSaving.value = true;
  globalSettingsError.value = "";
  globalSettingsSuccess.value = "";

  try {
    const payload: MarketerSettings = {
      approvalMode: globalCommissionForm.value.approvalMode,
      commissionType: globalCommissionForm.value.commissionType,
      commissionPercentage:
        globalCommissionForm.value.commissionType === "FIXED"
          ? 0
          : (globalCommissionForm.value.commissionPercentage ?? 0),
      commissionFixedAmount:
        globalCommissionForm.value.commissionType === "PERCENTAGE"
          ? 0
          : (globalCommissionForm.value.commissionFixedAmount ?? 0),
      commissionCapAmount:
        globalCommissionForm.value.commissionCapAmount != null
          ? globalCommissionForm.value.commissionCapAmount
          : undefined,
    };

    const updatedSettings = await marketerService.updateSettings(payload);
    currentGlobalSettings.value = updatedSettings;
    globalSettingsSuccess.value = "Global commission settings updated.";
  } catch (error: any) {
    globalSettingsError.value =
      error.response?.data?.message || "Failed to save global settings";
  } finally {
    globalSettingsSaving.value = false;
  }
};

// ─── Register Marketer ───
const showRegisterModal = ref(false);
const registerSubmitting = ref(false);
const registerError = ref("");
const registerSuccess = ref("");
const registerForm = ref({
  username: "",
  email: "",
  firstName: "",
  lastName: "",
  phone: "",
  tinNumber: "",
  address: "",
  vrn: "",
});

const handleRegisterMarketer = async () => {
  registerSubmitting.value = true;
  registerError.value = "";
  registerSuccess.value = "";
  try {
    const result = await marketerService.registerMarketer({
      username: registerForm.value.username,
      email: registerForm.value.email,
      firstName: registerForm.value.firstName,
      lastName: registerForm.value.lastName || undefined,
      phone: registerForm.value.phone || undefined,
      tinNumber: registerForm.value.tinNumber || undefined,
      address: registerForm.value.address || undefined,
      vrn: registerForm.value.vrn || undefined,
    });
    registerSuccess.value = `Marketer registered! Verification email sent to ${result.email}.`;
    registerForm.value = {
      username: "",
      email: "",
      firstName: "",
      lastName: "",
      phone: "",
      tinNumber: "",
      address: "",
      vrn: "",
    };
    await fetchActiveMarketers();
  } catch (error: any) {
    registerError.value =
      error.response?.data?.message || "Failed to register marketer";
  } finally {
    registerSubmitting.value = false;
  }
};

// ─── Commission Override ───
const showCommissionModal = ref(false);
const commissionSubmitting = ref(false);
const commissionError = ref("");
const commissionMarketer = ref<any>(null);
const commissionConfig = ref<CommissionConfig | null>(null);
const commissionForm = ref({
  commissionType: "PERCENTAGE" as string,
  percentageValue: 5.0,
  fixedAmountValue: 0,
  capAmount: null as number | null,
});

const openCommissionModal = async (marketer: any) => {
  commissionMarketer.value = marketer;
  commissionError.value = "";
  showCommissionModal.value = true;
  try {
    const config = await marketerService.getCommissionConfig(marketer.id);
    commissionConfig.value = config;
    commissionForm.value = {
      commissionType: config.commissionType,
      percentageValue: config.percentageValue ?? 5.0,
      fixedAmountValue: config.fixedAmountValue ?? 0,
      capAmount: config.capAmount,
    };
  } catch (error: any) {
    commissionError.value =
      error.response?.data?.message || "Failed to load commission config";
  }
};

const handleSaveCommission = async () => {
  if (!commissionMarketer.value) return;
  commissionSubmitting.value = true;
  commissionError.value = "";
  try {
    await marketerService.setCommission(commissionMarketer.value.id, {
      commissionType: commissionForm.value.commissionType as any,
      percentageValue: commissionForm.value.percentageValue,
      fixedAmountValue: commissionForm.value.fixedAmountValue,
      capAmount: commissionForm.value.capAmount ?? undefined,
    });
    showCommissionModal.value = false;
  } catch (error: any) {
    commissionError.value =
      error.response?.data?.message || "Failed to save commission";
  } finally {
    commissionSubmitting.value = false;
  }
};

const handleDeleteCommission = async () => {
  if (!commissionMarketer.value) return;
  if (!confirm("Reset this marketer to global commission defaults?")) return;
  try {
    await marketerService.deleteCommission(commissionMarketer.value.id);
    showCommissionModal.value = false;
  } catch (error: any) {
    commissionError.value =
      error.response?.data?.message || "Failed to reset commission";
  }
};

// ─── Performance ───
const selectedMarketer = ref<any>(null);
const perfLoading = ref(false);
const perfStartDate = ref("");
const perfEndDate = ref("");
const performance = ref<MarketerPerformance>({
  totalOrders: 0,
  totalRevenue: 0,
  totalCommissionEarned: 0,
  avgOrderValue: 0,
  assignedCustomers: 0,
});
const perfOrders = ref<MarketerOrder[]>([]);
const selectedMarketerCommission = ref<CommissionConfig | null>(null);

const commissionTypeLabel = (type: string) => {
  switch (type) {
    case "PERCENTAGE":
      return "Percentage";
    case "FIXED":
      return "Fixed Amount";
    case "PERCENTAGE_AND_FIXED":
      return "Percentage + Fixed";
    default:
      return type;
  }
};

const viewPerformance = async (marketer: any) => {
  if (!marketer?.id) {
    console.warn("Cannot load performance: marketer id is missing", marketer);
    return;
  }

  selectedMarketer.value = marketer;
  activeTab.value = "performance";

  await nextTick();
  await fetchPerformance();
};

const fetchPerformance = async () => {
  if (!selectedMarketer.value?.id) return;
  perfLoading.value = true;
  try {
    const params: { startDate?: string; endDate?: string } = {};
    if (perfStartDate.value) params.startDate = perfStartDate.value;
    if (perfEndDate.value) params.endDate = perfEndDate.value;
    const [perf, orders, commission] = await Promise.all([
      marketerService.getPerformance(selectedMarketer.value.id, params),
      marketerService.getOrders(selectedMarketer.value.id, {
        ...params,
        limit: 50,
      }),
      marketerService.getCommissionConfig(selectedMarketer.value.id),
    ]);
    performance.value = perf;
    perfOrders.value = orders.items;
    selectedMarketerCommission.value = commission;
  } catch (error) {
    console.error("Error fetching performance:", error);
  } finally {
    perfLoading.value = false;
  }
};

onMounted(async () => {
  await Promise.all([
    fetchApplications(),
    fetchActiveMarketers(),
    fetchCustomers(),
    fetchGlobalSettingsSummary(),
  ]);
});
</script>
