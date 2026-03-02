<template>
  <DashboardLayout>
    <template #header>
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold text-gray-900">Cashier Dashboard</h1>
          <p class="mt-1 text-sm text-gray-500">
            Welcome back! Here's a summary of your shift today.
          </p>
        </div>
        <div class="flex items-center gap-3">
          <router-link to="/cashier/pos" class="bg-primary-600 text-white hover:bg-primary-700 px-4 py-2 rounded-md text-sm font-medium transition-colors inline-flex items-center shadow-sm">
            <i class="ti ti-calculator mr-2"></i> Open POS Register
          </router-link>
        </div>
      </div>
    </template>

    <div class="p-6">
      <!-- Shift Stats Grid -->
      <div class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 mb-8">
        <div class="bg-white overflow-hidden shadow-sm border border-gray-100 rounded-xl">
          <div class="p-5">
            <div class="flex items-center">
              <div class="flex-shrink-0 bg-emerald-50 rounded-lg p-3">
                <i class="ti ti-receipt text-emerald-600 text-2xl"></i>
              </div>
              <div class="ml-5 w-0 flex-1">
                <dl>
                  <dt class="text-sm font-medium text-gray-500 truncate">Orders Today</dt>
                  <dd class="flex items-baseline">
                    <div class="text-2xl font-bold text-gray-900">24</div>
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div class="bg-white overflow-hidden shadow-sm border border-gray-100 rounded-xl">
          <div class="p-5">
            <div class="flex items-center">
              <div class="flex-shrink-0 bg-blue-50 rounded-lg p-3">
                <i class="ti ti-currency-dollar text-blue-600 text-2xl"></i>
              </div>
              <div class="ml-5 w-0 flex-1">
                <dl>
                  <dt class="text-sm font-medium text-gray-500 truncate">Shift Revenue</dt>
                  <dd class="flex items-baseline">
                    <div class="text-2xl font-bold text-gray-900">$845.50</div>
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div class="bg-white overflow-hidden shadow-sm border border-gray-100 rounded-xl">
          <div class="p-5">
            <div class="flex items-center">
              <div class="flex-shrink-0 bg-amber-50 rounded-lg p-3">
                <i class="ti ti-clock text-amber-600 text-2xl"></i>
              </div>
              <div class="ml-5 w-0 flex-1">
                <dl>
                  <dt class="text-sm font-medium text-gray-500 truncate">Shift Duration</dt>
                  <dd class="flex items-baseline">
                    <div class="text-2xl font-bold text-gray-900">4h 30m</div>
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Quick Actions and Recent Orders -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- Quick Actions -->
        <div class="lg:col-span-1">
          <h2 class="text-lg font-medium text-gray-900 mb-4">Quick Actions</h2>
          <div class="grid grid-cols-1 gap-4">
            <router-link to="/cashier/pos" class="group bg-white p-5 rounded-xl border border-gray-200 hover:border-primary-500 hover:shadow-md transition-all flex items-center gap-4 cursor-pointer">
              <span class="rounded-lg inline-flex p-3 bg-primary-50 text-primary-700">
                <i class="ti ti-calculator text-xl"></i>
              </span>
              <div>
                <h3 class="text-base font-medium text-gray-900 group-hover:text-primary-600 transition-colors">
                  POS Register
                </h3>
                <p class="text-sm text-gray-500">Process new sales</p>
              </div>
              <i class="ti ti-chevron-right ml-auto text-gray-400 group-hover:text-primary-500"></i>
            </router-link>

            <router-link to="/cashier/orders" class="group bg-white p-5 rounded-xl border border-gray-200 hover:border-primary-500 hover:shadow-md transition-all flex items-center gap-4 cursor-pointer">
              <span class="rounded-lg inline-flex p-3 bg-emerald-50 text-emerald-700">
                <i class="ti ti-receipt text-xl"></i>
              </span>
              <div>
                <h3 class="text-base font-medium text-gray-900 group-hover:text-primary-600 transition-colors">
                  Order History
                </h3>
                <p class="text-sm text-gray-500">View & refund orders</p>
              </div>
              <i class="ti ti-chevron-right ml-auto text-gray-400 group-hover:text-primary-500"></i>
            </router-link>

            <div class="group bg-white p-5 rounded-xl border border-gray-200 hover:border-amber-500 hover:shadow-md transition-all flex items-center gap-4 cursor-pointer">
              <span class="rounded-lg inline-flex p-3 bg-amber-50 text-amber-700">
                <i class="ti ti-logout text-xl"></i>
              </span>
              <div>
                <h3 class="text-base font-medium text-gray-900 group-hover:text-amber-600 transition-colors">
                  End Shift
                </h3>
                <p class="text-sm text-gray-500">Close register & logout</p>
              </div>
              <i class="ti ti-chevron-right ml-auto text-gray-400 group-hover:text-amber-500"></i>
            </div>
          </div>
        </div>

        <!-- Recent Orders -->
        <div class="lg:col-span-2">
          <div class="flex items-center justify-between mb-4">
            <h2 class="text-lg font-medium text-gray-900">Your Recent Orders</h2>
            <router-link to="/cashier/orders" class="text-sm font-medium text-primary-600 hover:text-primary-500">
              View all
            </router-link>
          </div>
          <div class="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
            <div class="overflow-x-auto">
              <table class="min-w-full divide-y divide-gray-200">
                <thead class="bg-gray-50">
                  <tr>
                    <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Order ID
                    </th>
                    <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Time
                    </th>
                    <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Total
                    </th>
                    <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th scope="col" class="relative px-6 py-3">
                      <span class="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody class="bg-white divide-y divide-gray-200">
                  <tr class="hover:bg-gray-50 transition-colors">
                    <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      #ORD-1024
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      10:45 AM
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">
                      $45.50
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap">
                      <span class="px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                        Completed
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <a href="#" class="text-primary-600 hover:text-primary-900">View</a>
                    </td>
                  </tr>
                  <tr class="hover:bg-gray-50 transition-colors">
                    <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      #ORD-1023
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      10:15 AM
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">
                      $12.00
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap">
                      <span class="px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                        Completed
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <a href="#" class="text-primary-600 hover:text-primary-900">View</a>
                    </td>
                  </tr>
                  <tr class="hover:bg-gray-50 transition-colors">
                    <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      #ORD-1022
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      09:30 AM
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">
                      $124.90
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap">
                      <span class="px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                        Completed
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <a href="#" class="text-primary-600 hover:text-primary-900">View</a>
                    </td>
                  </tr>
                  <tr class="hover:bg-gray-50 transition-colors">
                    <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      #ORD-1021
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      09:15 AM
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">
                      $8.50
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap">
                      <span class="px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">
                        Refunded
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <a href="#" class="text-primary-600 hover:text-primary-900">View</a>
                    </td>
                  </tr>
                  <tr class="hover:bg-gray-50 transition-colors">
                    <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      #ORD-1020
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      09:00 AM
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">
                      $35.20
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap">
                      <span class="px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                        Completed
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <a href="#" class="text-primary-600 hover:text-primary-900">View</a>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  </DashboardLayout>
</template>

<script setup lang="ts">
import DashboardLayout from '@/layouts/DashboardLayout.vue'
</script>
