<template>
  <DashboardLayout>
    <template #header>
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold text-gray-900">Settings</h1>
          <p class="mt-1 text-sm text-gray-500">
            Manage your account security and system preferences.
          </p>
        </div>
      </div>
    </template>

    <div class="p-6 max-w-6xl mx-auto">
      <!-- Tab Navigation -->
      <div class="border-b border-gray-200 mb-6">
        <nav class="-mb-px flex space-x-8">
          <button
            v-for="tab in tabs"
            :key="tab.key"
            @click="handleTabChange(tab.key)"
            :class="[
              currentTab === tab.key
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300',
              'whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm flex items-center gap-2'
            ]"
          >
            <i :class="tab.icon"></i>
            {{ tab.name }}
            <span
              v-if="tabHasUnsavedChanges(tab.key)"
              class="w-2 h-2 bg-orange-400 rounded-full"
              title="Unsaved changes"
            ></span>
          </button>
        </nav>
      </div>

      <!-- Tab Content -->
      <div class="bg-white rounded-xl border border-gray-200 shadow-sm">
        <!-- Profile Tab -->
        <div v-if="currentTab === 'profile'" class="p-6">
          <h2 class="text-lg font-medium text-gray-900 mb-4">Profile Information</h2>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label for="username" class="block text-sm font-medium text-gray-700 mb-1">Username</label>
              <input id="username" type="text" :value="user?.username" disabled class="w-full border-gray-300 rounded-md bg-gray-50 text-gray-500">
            </div>
            <div>
              <label for="email" class="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input id="email" type="email" :value="user?.email" disabled class="w-full border-gray-300 rounded-md bg-gray-50 text-gray-500">
            </div>
            <div>
              <label for="role" class="block text-sm font-medium text-gray-700 mb-1">Role</label>
              <input id="role" type="text" :value="user?.role" disabled class="w-full border-gray-300 rounded-md bg-gray-50 text-gray-500">
            </div>
            <div>
              <label for="status" class="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <span id="status" :class="user?.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'" class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium">
                {{ user?.isActive ? 'Active' : 'Inactive' }}
              </span>
            </div>
          </div>
        </div>

        <!-- Business Settings Tab -->
        <div v-if="currentTab === 'business'" class="p-6">
          <h2 class="text-lg font-medium text-gray-900 mb-4">Business Information</h2>
          <p class="text-sm text-gray-500 mb-6">
            Configure your business details. This information will appear on receipts and throughout the application.
          </p>

          <div class="space-y-6">
            <!-- Business Name -->
            <div>
              <label for="business-name" class="block text-sm font-medium text-gray-700 mb-1">
                Business Name <span class="text-red-500">*</span>
              </label>
              <input
                id="business-name"
                v-model="businessForm.name"
                type="text"
                required
                class="w-full border-gray-300 rounded-md"
                @input="markTabAsDirty('business')"
              />
            </div>

            <!-- Logo Upload -->
            <div>
              <label for="logo-upload" class="block text-sm font-medium text-gray-700 mb-2">Business Logo</label>
              <div class="flex items-start gap-4">
                <div class="flex-shrink-0">
                  <div class="w-32 h-32 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center overflow-hidden bg-gray-50">
                    <img
                      v-if="logoPreview || businessForm.logoUrl"
                      :src="logoPreview || businessForm.logoUrl || ''"
                      alt="Business Logo"
                      class="w-full h-full object-contain"
                    />
                    <i v-else class="ti ti-building-store text-4xl text-gray-400"></i>
                  </div>
                </div>
                <div class="flex-1">
                  <input
                    id="logo-upload"
                    type="file"
                    accept="image/*"
                    class="hidden"
                    ref="logoInput"
                    @change="handleLogoSelect"
                  />
                  <button
                    type="button"
                    @click="logoInput?.click()"
                    :disabled="uploadingLogo"
                    class="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
                  >
                    <i v-if="uploadingLogo" class="ti ti-loader animate-spin mr-2"></i>
                    {{ uploadingLogo ? 'Uploading...' : 'Choose Image' }}
                  </button>
                  <p class="text-xs text-gray-500 mt-2">
                    Recommended: Square image, at least 200x200px. PNG or JPG format.
                  </p>
                </div>
              </div>
            </div>

            <!-- Default Product Placeholder Image -->
            <div>
              <label for="placeholder-upload" class="block text-sm font-medium text-gray-700 mb-2">
                Default Product Placeholder Image
              </label>
              <div class="flex items-start gap-4">
                <div class="flex-shrink-0">
                  <div class="w-32 h-32 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center overflow-hidden bg-gray-50">
                    <img
                      v-if="placeholderPreview || businessForm.defaultProductPlaceholderUrl"
                      :src="placeholderPreview || businessForm.defaultProductPlaceholderUrl || ''"
                      alt="Default Product Placeholder"
                      class="w-full h-full object-contain"
                    />
                    <i v-else class="ti ti-photo text-4xl text-gray-400"></i>
                  </div>
                </div>
                <div class="flex-1">
                  <input
                    id="placeholder-upload"
                    ref="placeholderInput"
                    type="file"
                    accept="image/*"
                    class="hidden"
                    @change="handlePlaceholderSelect"
                  />
                  <div class="flex flex-wrap gap-2">
                    <button
                      type="button"
                      @click="placeholderInput?.click()"
                      :disabled="uploadingPlaceholder"
                      class="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
                    >
                      <i v-if="uploadingPlaceholder" class="ti ti-loader animate-spin mr-2"></i>
                      {{ uploadingPlaceholder ? 'Uploading...' : 'Choose Image' }}
                    </button>
                    <button
                      v-if="businessForm.defaultProductPlaceholderUrl"
                      type="button"
                      @click="clearPlaceholderImage"
                      class="px-4 py-2 border border-red-300 rounded-md text-sm font-medium text-red-600 bg-white hover:bg-red-50"
                    >
                      Remove
                    </button>
                  </div>
                  <p class="text-xs text-gray-500 mt-2">
                    Optional. Used when products have no image. Leave empty to use generated initials.
                  </p>
                </div>
              </div>
            </div>

            <div>
              <div class="flex items-start justify-between rounded-lg border border-gray-200 p-4">
                <div class="pr-4">
                  <label for="allow-bulk-product-image-update" class="text-sm font-medium text-gray-900">
                    Enable Bulk Product Image Override
                  </label>
                  <p class="mt-1 text-sm text-gray-500">
                    Show the bulk image action in Product Inventory so Admin can apply one generic image to selected products.
                  </p>
                </div>
                <label for="allow-bulk-product-image-update" class="relative inline-flex items-center cursor-pointer">
                  <input
                    id="allow-bulk-product-image-update"
                    v-model="businessForm.allowBulkProductImageUpdate"
                    type="checkbox"
                    class="sr-only peer"
                    @change="markTabAsDirty('business')"
                  />
                  <div class="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:bg-blue-600 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-blue-500 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border after:border-gray-300 after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full peer-checked:after:border-white"></div>
                </label>
              </div>
            </div>

            <!-- Address -->
            <div>
              <label for="business-address" class="block text-sm font-medium text-gray-700 mb-1">Address</label>
              <textarea
                id="business-address"
                v-model="businessForm.address"
                rows="3"
                class="w-full border-gray-300 rounded-md"
                @input="markTabAsDirty('business')"
              ></textarea>
            </div>

            <!-- Phone and Email -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label for="business-phone" class="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                <input
                  id="business-phone"
                  v-model="businessForm.phone"
                  type="tel"
                  class="w-full border-gray-300 rounded-md"
                  @input="markTabAsDirty('business')"
                />
              </div>
              <div>
                <label for="business-email" class="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  id="business-email"
                  v-model="businessForm.email"
                  type="email"
                  class="w-full border-gray-300 rounded-md"
                  @input="markTabAsDirty('business')"
                />
              </div>
            </div>

            <!-- Tax ID and VAT -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label for="business-tax-id" class="block text-sm font-medium text-gray-700 mb-1">Tax ID / Registration Number</label>
                <input
                  id="business-tax-id"
                  v-model="businessForm.taxId"
                  type="text"
                  class="w-full border-gray-300 rounded-md"
                  @input="markTabAsDirty('business')"
                />
              </div>
              <div>
                <label for="business-vat" class="block text-sm font-medium text-gray-700 mb-1">VAT Percentage (%)</label>
                <input
                  id="business-vat"
                  v-model.number="businessForm.vatPercentage"
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  class="w-full border-gray-300 rounded-md"
                  @input="markTabAsDirty('business')"
                />
              </div>
            </div>

            <!-- Receipt Paper Size -->
            <div>
              <label for="receipt-paper-size" class="block text-sm font-medium text-gray-700 mb-1">Receipt Paper Size</label>
              <select
                id="receipt-paper-size"
                v-model="businessForm.receiptPaperSize"
                class="w-full border-gray-300 rounded-md"
                @change="markTabAsDirty('business')"
              >
                <option value="58mm">58mm (Mobile Printer)</option>
                <option value="80mm">80mm (Standard POS)</option>
                <option value="A4">A4 (210mm x 297mm)</option>
                <option value="Letter">Letter (8.5" x 11")</option>
              </select>
              <p class="text-xs text-gray-500 mt-1">Select the paper size for printed receipts.</p>
            </div>

            <!-- Markup Calculation Mode -->
            <div>
              <label for="markup-calculation-mode" class="block text-sm font-medium text-gray-700 mb-1">Markup Calculation Behavior</label>
              <select
                id="markup-calculation-mode"
                v-model="businessForm.markupCalculationMode"
                class="w-full border-gray-300 rounded-md"
                @change="markTabAsDirty('business')"
              >
                <option value="cost_based">Cost-Based (Requires cost price)</option>
                <option value="flexible">Flexible (Use cost if available)</option>
                <option value="price_based">Price-Based (Ignore cost price)</option>
              </select>
              <p class="text-xs text-gray-500 mt-1">
                Controls how markup is calculated when adding products:
                <br><strong>Cost-Based:</strong> Markup requires cost price to be entered.
                <br><strong>Flexible:</strong> Uses cost price when available, otherwise uses current selling price.
                <br><strong>Price-Based:</strong> Always calculates from current selling price, ignores cost.
              </p>
            </div>

            <!-- Receipt Footer -->
            <div>
              <label for="receipt-footer" class="block text-sm font-medium text-gray-700 mb-1">Receipt Footer</label>
              <textarea
                id="receipt-footer"
                v-model="businessForm.receiptFooter"
                rows="2"
                placeholder="Thank you for your business!"
                class="w-full border-gray-300 rounded-md"
                @input="markTabAsDirty('business')"
              ></textarea>
              <p class="text-xs text-gray-500 mt-1">This message will appear at the bottom of all receipts.</p>
            </div>
          </div>
        </div>

        <!-- Appearance Tab (TASK-210, TASK-211) -->
        <div v-if="currentTab === 'appearance'" class="p-6">
          <h2 class="text-lg font-medium text-gray-900 mb-4">Appearance Settings</h2>
          <p class="text-sm text-gray-500 mb-6">
            Customize the look and feel of your POS interface.
          </p>

          <div class="space-y-6">
            <!-- Theme Mode -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-3" for="theme-mode-group">Theme Mode</label>
              <div id="theme-mode-group" class="flex gap-4" role="radiogroup" aria-label="Theme Mode">
                <button
                  @click="businessForm.themeMode = 'light'; markTabAsDirty('appearance')"
                  :class="[
                    'flex-1 py-3 px-4 rounded-lg border-2 transition-all',
                    businessForm.themeMode === 'light'
                      ? 'border-primary-500 bg-primary-50 text-primary-700'
                      : 'border-gray-200 hover:border-gray-300'
                  ]"
                >
                  <i class="ti ti-sun text-xl mb-1"></i>
                  <div class="text-sm font-medium">Light</div>
                </button>
                <button
                  @click="businessForm.themeMode = 'dark'; markTabAsDirty('appearance')"
                  :class="[
                    'flex-1 py-3 px-4 rounded-lg border-2 transition-all',
                    businessForm.themeMode === 'dark'
                      ? 'border-primary-500 bg-primary-50 text-primary-700'
                      : 'border-gray-200 hover:border-gray-300'
                  ]"
                >
                  <i class="ti ti-moon text-xl mb-1"></i>
                  <div class="text-sm font-medium">Dark</div>
                </button>
                <button
                  @click="businessForm.themeMode = 'system'; markTabAsDirty('appearance')"
                  :class="[
                    'flex-1 py-3 px-4 rounded-lg border-2 transition-all',
                    businessForm.themeMode === 'system'
                      ? 'border-primary-500 bg-primary-50 text-primary-700'
                      : 'border-gray-200 hover:border-gray-300'
                  ]"
                >
                  <i class="ti ti-device-desktop text-xl mb-1"></i>
                  <div class="text-sm font-medium">System</div>
                </button>
              </div>
            </div>

            <!-- Primary Color -->
            <div>
              <label for="primary-color" class="block text-sm font-medium text-gray-700 mb-2">
                Primary Brand Color
              </label>
              <div class="flex items-center gap-3">
                <input
                  id="primary-color"
                  v-model="businessForm.primaryColor"
                  type="color"
                  class="w-12 h-10 rounded border border-gray-300 cursor-pointer"
                  @change="markTabAsDirty('appearance')"
                />
                <input
                  v-model="businessForm.primaryColor"
                  type="text"
                  maxlength="7"
                  class="w-32 border-gray-300 rounded-md text-sm"
                  @input="markTabAsDirty('appearance')"
                />
              </div>
            </div>

            <!-- Accent Color -->
            <div>
              <label for="accent-color" class="block text-sm font-medium text-gray-700 mb-2">
                Accent Color
              </label>
              <div class="flex items-center gap-3">
                <input
                  id="accent-color"
                  v-model="businessForm.accentColor"
                  type="color"
                  class="w-12 h-10 rounded border border-gray-300 cursor-pointer"
                  @change="markTabAsDirty('appearance')"
                />
                <input
                  v-model="businessForm.accentColor"
                  type="text"
                  maxlength="7"
                  class="w-32 border-gray-300 rounded-md text-sm"
                  @input="markTabAsDirty('appearance')"
                />
              </div>
            </div>
          </div>
        </div>

        <!-- Receipt Tab (TASK-212, TASK-213, TASK-214, TASK-215) -->
        <div v-if="currentTab === 'receipt'" class="p-6">
          <h2 class="text-lg font-medium text-gray-900 mb-4">Receipt Settings</h2>
          <p class="text-sm text-gray-500 mb-6">
            Customize receipt design, numbering, and display options.
          </p>

          <div class="space-y-6">
            <!-- Receipt Design Template -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-3" for="receipt-design-group">Receipt Design Template</label>
              <div id="receipt-design-group" class="grid grid-cols-1 md:grid-cols-3 gap-4" role="radiogroup" aria-label="Receipt Design Template">
                <button
                  @click="businessForm.receiptDesign = 'modern'; markTabAsDirty('receipt')"
                  :class="[
                    'p-4 rounded-lg border-2 transition-all text-left',
                    businessForm.receiptDesign === 'modern'
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-gray-200 hover:border-gray-300'
                  ]"
                >
                  <div class="font-medium mb-1">Modern</div>
                  <div class="text-sm text-gray-500">Clean, contemporary design with bold headers</div>
                </button>
                <button
                  @click="businessForm.receiptDesign = 'classic'; markTabAsDirty('receipt')"
                  :class="[
                    'p-4 rounded-lg border-2 transition-all text-left',
                    businessForm.receiptDesign === 'classic'
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-gray-200 hover:border-gray-300'
                  ]"
                >
                  <div class="font-medium mb-1">Classic</div>
                  <div class="text-sm text-gray-500">Traditional receipt layout with borders</div>
                </button>
                <button
                  @click="businessForm.receiptDesign = 'minimal'; markTabAsDirty('receipt')"
                  :class="[
                    'p-4 rounded-lg border-2 transition-all text-left',
                    businessForm.receiptDesign === 'minimal'
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-gray-200 hover:border-gray-300'
                  ]"
                >
                  <div class="font-medium mb-1">Minimal</div>
                  <div class="text-sm text-gray-500">Simple, compact design with minimal styling</div>
                </button>
              </div>
            </div>

            <!-- Receipt Number Prefix -->
            <div>
              <label for="receipt-prefix" class="block text-sm font-medium text-gray-700 mb-1">
                Receipt Number Prefix
              </label>
              <input
                id="receipt-prefix"
                v-model="businessForm.receiptNumberPrefix"
                type="text"
                maxlength="10"
                class="w-full md:w-48 border-gray-300 rounded-md"
                @input="markTabAsDirty('receipt')"
              />
              <p class="text-xs text-gray-500 mt-1">
                Example: {{ businessForm.receiptNumberPrefix }}001, {{ businessForm.receiptNumberPrefix }}002
              </p>
            </div>

            <!-- Salesperson Label Info -->
            <div class="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div class="flex items-start gap-3">
                <i class="ti ti-info-circle text-blue-500 mt-0.5"></i>
                <div>
                  <p class="text-sm font-medium text-blue-900">Receipt Label</p>
                  <p class="text-sm text-blue-700">
                    Receipts will display "Salesperson" instead of "Served by" for the staff member who processed the order.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Security Tab -->
        <div v-if="currentTab === 'security'" class="p-6">
          <h2 class="text-lg font-medium text-gray-900 mb-4">Security Settings</h2>
          
          <!-- MFA Status -->
          <div class="mb-6">
            <div class="flex items-center justify-between mb-4">
              <div class="flex items-center gap-3">
                <div class="p-2 rounded-lg" :class="mfaEnabled ? 'bg-green-100' : 'bg-gray-100'">
                  <i :class="mfaEnabled ? 'ti ti-shield-check text-green-600' : 'ti ti-shield text-gray-400'" class="text-xl"></i>
                </div>
                <div>
                  <p class="text-sm font-medium text-gray-900">
                    {{ mfaEnabled ? 'Two-factor authentication is enabled' : 'Two-factor authentication is disabled' }}
                  </p>
                  <p class="text-xs text-gray-500">
                    {{ mfaEnabled ? 'Your account is protected with 2FA' : 'Enable 2FA to secure your account' }}
                  </p>
                </div>
              </div>
              <button
                v-if="!mfaEnabled"
                @click="startMfaSetup"
                class="bg-primary-600 text-white hover:bg-primary-700 px-4 py-2 rounded-md text-sm font-medium transition-colors"
              >
                Enable 2FA
              </button>
              <button
                v-else
                @click="showDisableMfaModal = true"
                class="border border-red-300 text-red-600 hover:bg-red-50 px-4 py-2 rounded-md text-sm font-medium transition-colors"
              >
                Disable 2FA
              </button>
            </div>

            <!-- MFA Setup Steps -->
            <div v-if="showMfaSetup" class="border-t border-gray-200 pt-6">
              <!-- Step 1: QR Code -->
              <div v-if="mfaStep === 1" class="text-center">
                <h3 class="text-lg font-medium text-gray-900 mb-4">Step 1: Scan QR Code</h3>
                <p class="text-sm text-gray-500 mb-6">Scan this QR code with your authenticator app (Google Authenticator, Authy, etc.)</p>
                
                <div v-if="mfaLoading" class="py-8">
                  <i class="ti ti-loader animate-spin text-3xl text-gray-400"></i>
                </div>
                <div v-else-if="mfaQrCode" class="mb-6">
                  <img :src="mfaQrCode" alt="MFA QR Code" class="mx-auto rounded-lg border border-gray-200 shadow-sm">
                  <p class="text-xs text-gray-500 mt-3">Or enter this code manually: <code class="bg-gray-100 px-2 py-1 rounded">{{ mfaSecret }}</code></p>
                </div>
                
                <button @click="mfaStep = 2" :disabled="!mfaQrCode" class="bg-primary-600 text-white hover:bg-primary-700 px-6 py-2 rounded-md text-sm font-medium transition-colors disabled:opacity-50">
                  Next Step
                </button>
              </div>

              <!-- Step 2: Verify Token -->
              <div v-if="mfaStep === 2" class="text-center">
                <h3 class="text-lg font-medium text-gray-900 mb-4">Step 2: Verify Setup</h3>
                <p class="text-sm text-gray-500 mb-6">Enter the 6-digit code from your authenticator app to verify setup</p>
                
                <div class="flex justify-center mb-6">
                  <input
                    v-model="mfaVerifyToken"
                    type="text"
                    maxlength="6"
                    class="w-40 text-center text-2xl font-mono tracking-widest border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                    placeholder="000000"
                    @input="mfaVerifyToken = mfaVerifyToken.replace(/\D/g, '')"
                  >
                </div>
                
                <div v-if="mfaBackupCodes.length > 0" class="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6 text-left">
                  <h4 class="text-sm font-medium text-yellow-800 mb-2">Backup Codes</h4>
                  <p class="text-xs text-yellow-700 mb-3">Save these codes in a safe place. You can use them to access your account if you lose your authenticator device.</p>
                  <div class="grid grid-cols-2 gap-2">
                    <code v-for="(code, i) in mfaBackupCodes" :key="i" class="bg-yellow-100 px-2 py-1 rounded text-xs font-mono">{{ code }}</code>
                  </div>
                </div>
                
                <div class="flex justify-center gap-3">
                  <button @click="mfaStep = 1" class="border border-gray-300 text-gray-700 hover:bg-gray-50 px-4 py-2 rounded-md text-sm font-medium transition-colors">
                    Back
                  </button>
                  <button @click="verifyAndEnableMfa" :disabled="mfaVerifyToken.length !== 6 || mfaLoading" class="bg-primary-600 text-white hover:bg-primary-700 px-6 py-2 rounded-md text-sm font-medium transition-colors disabled:opacity-50">
                    {{ mfaLoading ? 'Verifying...' : 'Verify & Enable' }}
                  </button>
                </div>
                
                <p v-if="mfaError" class="text-red-600 text-sm mt-4">{{ mfaError }}</p>
              </div>
            </div>
          </div>

          <!-- PIN Section (Cashiers only) -->
          <div v-if="user?.role === 'CASHIER' || user?.role === 'ADMIN'" class="border-t border-gray-200 pt-6">
            <h3 class="text-md font-medium text-gray-900 mb-4">PIN Authentication</h3>
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm font-medium text-gray-900">
                  {{ pinSet ? 'PIN is set' : 'PIN is not set' }}
                </p>
                <p class="text-xs text-gray-500">Quick login for point-of-sale operations</p>
              </div>
              <button
                v-if="!pinSet"
                @click="showPinSetupModal = true"
                class="bg-primary-600 text-white hover:bg-primary-700 px-4 py-2 rounded-md text-sm font-medium transition-colors"
              >
                Set PIN
              </button>
              <button
                v-else
                @click="showPinChangeModal = true"
                class="border border-gray-300 text-gray-700 hover:bg-gray-50 px-4 py-2 rounded-md text-sm font-medium transition-colors"
              >
                Change PIN
              </button>
            </div>
          </div>
        </div>

        <!-- Currency Tab -->
        <div v-if="currentTab === 'currency'" class="p-6">
          <h2 class="text-lg font-medium text-gray-900 mb-4">Currency Settings</h2>
          
          <div class="space-y-6">
            <!-- Current Currency Display -->
            <div>
              <div class="block text-sm font-medium text-gray-700 mb-2">
                Current Currency
              </div>
              <div class="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                <span class="text-2xl">{{ currencySymbol }}</span>
                <div>
                  <p class="font-semibold text-gray-900">
                    {{ activeCurrency?.name }}
                  </p>
                  <p class="text-sm text-gray-500">{{ activeCurrency?.code }}</p>
                </div>
              </div>
            </div>

            <!-- Currency Selector -->
            <div>
              <label for="currency-select" class="block text-sm font-medium text-gray-700 mb-2">
                Select Currency
              </label>
              <select
                id="currency-select"
                v-model="currencyForm.selectedCurrency"
                class="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                :disabled="loading"
                @change="markTabAsDirty('currency')"
              >
                <option value="">Choose a currency...</option>
                <optgroup
                  v-for="region in groupedCurrencies"
                  :key="region.name"
                  :label="region.name"
                >
                  <option
                    v-for="currency in region.currencies"
                    :key="currency.code"
                    :value="currency.code"
                  >
                    {{ currency.symbol }} {{ currency.name }} ({{ currency.code }})
                  </option>
                </optgroup>
              </select>
              <p class="mt-2 text-sm text-gray-500">
                Select the currency to be used for all pricing and transactions
              </p>
            </div>

            <!-- Preview Section -->
            <div v-if="currencyForm.selectedCurrency && currencyForm.selectedCurrency !== currencySettings.activeCurrency">
              <h3 class="text-sm font-medium text-gray-700 mb-3">Preview</h3>
              <div class="space-y-2 p-4 bg-blue-50 rounded-lg">
                <div class="flex justify-between">
                  <span class="text-gray-700">Sample Product Price:</span>
                  <span class="font-semibold">{{ formatPrice(99.99, currencyForm.selectedCurrency) }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-gray-700">Order Total:</span>
                  <span class="font-semibold">{{ formatPrice(1234.56, currencyForm.selectedCurrency) }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-gray-700">Daily Sales:</span>
                  <span class="font-semibold">{{ formatPrice(9876.54, currencyForm.selectedCurrency) }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Payment Tab -->
        <div v-if="currentTab === 'payment'" class="p-6">
          <PaymentSettings />
        </div>

        <!-- Danger Zone Tab -->
        <div v-if="currentTab === 'danger'" class="p-6">
          <div class="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <h3 class="text-lg font-medium text-red-900 mb-2">Danger Zone</h3>
            <p class="text-sm text-red-700">These actions are irreversible and may impact your system.</p>
          </div>

          <div class="space-y-6">
            <!-- Sign out all devices -->
            <div class="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
              <div>
                <p class="text-sm font-medium text-gray-900">Sign out of all devices</p>
                <p class="text-xs text-gray-500">This will sign you out everywhere, including this device</p>
              </div>
              <button @click="logoutAll" class="border border-red-300 text-red-600 hover:bg-red-50 px-4 py-2 rounded-md text-sm font-medium transition-colors">
                Sign Out All
              </button>
            </div>

            <!-- Sample Data Management (Admin only) -->
            <div v-if="user?.role === 'ADMIN'" class="flex items-start justify-between p-4 border border-gray-200 rounded-lg">
              <div>
                <p class="text-sm font-medium text-gray-900">Sample Data Management</p>
                <p class="text-xs text-gray-500 mt-1">
                  Remove seeded demo users, categories, products and discounts in one click.
                </p>
                <p v-if="sampleDataLoading" class="text-xs text-gray-500 mt-2">Loading sample data status...</p>
                <p v-else-if="sampleDataStatus?.hasSampleData" class="text-xs text-amber-700 mt-2">
                  Seed batch {{ sampleDataStatus.batchId }} ·
                  {{ sampleDataStatus.counts.users }} users,
                  {{ sampleDataStatus.counts.categories }} categories,
                  {{ sampleDataStatus.counts.products }} products,
                  {{ sampleDataStatus.counts.discounts }} discounts
                </p>
                <p v-else class="text-xs text-green-700 mt-2">No tracked sample data found.</p>
              </div>
              <button
                @click="clearSampleData"
                :disabled="sampleDataClearing || !sampleDataStatus?.hasSampleData"
                class="border border-red-300 text-red-600 hover:bg-red-50 px-4 py-2 rounded-md text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {{ sampleDataClearing ? 'Clearing...' : 'Clear Sample Data' }}
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Tab Actions -->
      <div v-if="currentTab !== 'profile' && currentTab !== 'security' && currentTab !== 'payment' && currentTab !== 'danger'" class="mt-6 flex justify-end gap-3">
        <button
          v-if="tabHasUnsavedChanges(currentTab)"
          @click="discardTabChanges(currentTab)"
          class="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
        >
          Discard Changes
        </button>
        <button
          v-if="currentTab === 'business' || currentTab === 'appearance' || currentTab === 'receipt'"
          @click="saveBusinessSettings"
          :disabled="!tabHasUnsavedChanges(currentTab) || saving"
          class="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <i v-if="saving" class="ti ti-loader animate-spin mr-2"></i>
          {{ saving ? 'Saving...' : 'Save Changes' }}
        </button>
        <button
          v-if="currentTab === 'currency'"
          @click="saveCurrencySettings"
          :disabled="!tabHasUnsavedChanges('currency') || saving"
          class="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <i v-if="saving" class="ti ti-loader animate-spin mr-2"></i>
          {{ saving ? 'Saving...' : 'Save Changes' }}
        </button>
      </div>
    </div>

    <!-- Tab Change Warning Modal -->
    <div v-if="showTabChangeWarning" class="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50" @click.self="cancelTabChange">
      <div class="bg-white rounded-lg p-6 max-w-md w-full mx-4">
        <h3 class="text-lg font-medium text-gray-900 mb-4">Unsaved Changes</h3>
        <p class="text-sm text-gray-500 mb-6">
          You have unsaved changes on the {{ getTabName(currentTab) }} tab. If you continue, these changes will be discarded. Would you like to save your changes first?
        </p>
        
        <div class="flex justify-end gap-3">
          <button @click="discardAndContinue" class="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50">
            Discard & Continue
          </button>
          <button @click="saveAndContinue" class="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700">
            Save & Continue
          </button>
          <button @click="cancelTabChange" class="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50">
            Cancel
          </button>
        </div>
      </div>
    </div>

    <!-- Success Message -->
    <div v-if="showSuccess" class="fixed bottom-4 right-4 bg-green-50 border border-green-200 rounded-lg p-4 shadow-lg">
      <div class="flex">
        <i class="ti ti-check text-green-400"></i>
        <div class="ml-3">
          <h3 class="text-sm font-medium text-green-800">Settings Saved</h3>
          <div class="mt-1 text-sm text-green-700">
            Your changes have been successfully saved.
          </div>
        </div>
      </div>
    </div>

    <!-- All existing modals -->
    <!-- Disable MFA Modal -->
    <div v-if="showDisableMfaModal" class="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50" @click.self="showDisableMfaModal = false">
      <div class="bg-white rounded-lg p-6 max-w-sm w-full mx-4">
        <h3 class="text-lg font-medium text-gray-900 mb-4">Disable Two-Factor Authentication?</h3>
        <p class="text-sm text-gray-500 mb-6">Your account will be less secure without 2FA. Are you sure you want to disable it?</p>
        
        <div class="flex justify-end gap-3">
          <button @click="showDisableMfaModal = false" class="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50">Cancel</button>
          <button @click="disableMfa" class="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700">Disable 2FA</button>
        </div>
      </div>
    </div>

    <!-- PIN Setup Modal -->
    <div v-if="showPinSetupModal" class="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50" @click.self="showPinSetupModal = false">
      <PinSetupModal @close="showPinSetupModal = false" @success="handlePinSet" />
    </div>

    <!-- PIN Change Modal -->
    <div v-if="showPinChangeModal" class="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50" @click.self="showPinChangeModal = false">
      <PinChangeModal @close="showPinChangeModal = false" @success="handlePinChanged" />
    </div>
  </DashboardLayout>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import DashboardLayout from '@/layouts/DashboardLayout.vue'
import { useAuth } from '@/composables/useAuth'
import { mfaService } from '@/services/mfa'
import { adminToolsService, type SampleDataStatus } from '@/services/admin-tools'
import { currencyService, type Currency, type CurrencySettings } from '@/services/currency'
import { settingsService, type BusinessSettings } from '@/services/settings'
import PaymentSettings from './admin/settings/Payment.vue'
import { SUPPORTED_CURRENCIES } from '@/services/currency'
import PinSetupModal from '@/components/PinSetupModal.vue'
import PinChangeModal from '@/components/PinChangeModal.vue'

const { user, logout } = useAuth()

// Tab management
const tabs = [
  { key: 'profile', name: 'Profile', icon: 'ti ti-user' },
  { key: 'business', name: 'Business', icon: 'ti ti-building-store' },
  { key: 'appearance', name: 'Appearance', icon: 'ti ti-palette' },
  { key: 'receipt', name: 'Receipt', icon: 'ti ti-receipt' },
  { key: 'security', name: 'Security', icon: 'ti ti-shield' },
  { key: 'currency', name: 'Currency', icon: 'ti ti-currency' },
  { key: 'payment', name: 'Payment', icon: 'ti ti-credit-card' },
  { key: 'danger', name: 'Danger Zone', icon: 'ti ti-alert-triangle' },
]

const currentTab = ref('profile')
const pendingTab = ref<string | null>(null)
const showTabChangeWarning = ref(false)
const unsavedChanges = ref<Record<string, boolean>>({})
const saving = ref(false)
const showSuccess = ref(false)

const normalizeImageUrl = (url: string | null | undefined): string | null => {
  if (!url) return null

  try {
    const parsed = new URL(url)
    parsed.search = ''
    parsed.hash = ''
    return parsed.toString()
  } catch {
    return url
  }
}

// Currency state
const currencySettings = ref<CurrencySettings>({ activeCurrency: 'USD' })
const activeCurrency = ref<Currency | null>(null)
const supportedCurrencies = ref<Currency[]>([])
const loading = ref(true)

const currencyForm = ref({
  selectedCurrency: '',
})

// MFA state
const mfaEnabled = ref(false)
const showMfaSetup = ref(false)
const mfaStep = ref(1)
const mfaLoading = ref(false)
const mfaQrCode = ref('')
const mfaSecret = ref('')
const mfaVerifyToken = ref('')
const mfaBackupCodes = ref<string[]>([])
const mfaError = ref('')
const showDisableMfaModal = ref(false)

// PIN state
const pinSet = ref(false)
const showPinSetupModal = ref(false)
const showPinChangeModal = ref(false)

// Sample data state
const sampleDataStatus = ref<SampleDataStatus | null>(null)
const sampleDataLoading = ref(false)
const sampleDataClearing = ref(false)

// Business settings state
const businessSettings = ref<BusinessSettings>({
  name: 'Tenda POS',
  address: '',
  logoUrl: null,
  defaultProductPlaceholderUrl: null,
  phone: '',
  email: '',
  taxId: '',
  receiptFooter: '',
  vatPercentage: 0,
  receiptPaperSize: '80mm',
  markupCalculationMode: 'flexible',
  // Theme settings
  themeMode: 'light',
  primaryColor: '#4F46E5',
  accentColor: '#10B981',
  // Receipt settings
  receiptDesign: 'modern',
  receiptNumberPrefix: 'REC-',
  allowBulkProductImageUpdate: false,
})
const businessForm = ref({
  name: '',
  address: '',
  logoUrl: null as string | null,
  defaultProductPlaceholderUrl: null as string | null,
  phone: '',
  email: '',
  taxId: '',
  receiptFooter: '',
  vatPercentage: 0,
  receiptPaperSize: '80mm',
  markupCalculationMode: 'flexible',
  // Theme settings
  themeMode: 'light' as 'light' | 'dark' | 'system',
  primaryColor: '#4F46E5',
  accentColor: '#10B981',
  // Receipt settings
  receiptDesign: 'modern' as 'modern' | 'classic' | 'minimal',
  receiptNumberPrefix: 'REC-',
  allowBulkProductImageUpdate: false,
})
const logoFile = ref<File | null>(null)
const logoPreview = ref<string | null>(null)
const uploadingLogo = ref(false)
const logoInput = ref<HTMLInputElement | null>(null)
const placeholderPreview = ref<string | null>(null)
const uploadingPlaceholder = ref(false)
const placeholderInput = ref<HTMLInputElement | null>(null)

// Computed properties
const currencySymbol = computed(() => {
  return activeCurrency.value?.symbol || '$'
})

const groupedCurrencies = computed(() => {
  const groups = [
    {
      name: 'Major Currencies',
      currencies: supportedCurrencies.value.filter(c => 
        ['USD', 'EUR', 'GBP', 'JPY'].includes(c.code)
      )
    },
    {
      name: 'Americas',
      currencies: supportedCurrencies.value.filter(c => 
        ['CAD', 'BRL', 'MXN'].includes(c.code)
      )
    },
    {
      name: 'Europe',
      currencies: supportedCurrencies.value.filter(c => 
        ['CHF', 'SEK', 'NOK', 'DKK', 'PLN', 'RUB'].includes(c.code)
      )
    },
    {
      name: 'Asia & Middle East',
      currencies: supportedCurrencies.value.filter(c => 
        ['CNY', 'INR', 'THB', 'VND', 'IDR', 'MYR', 'PHP', 'SGD', 'HKD', 'KRW', 'ILS', 'SAR', 'AED'].includes(c.code)
      )
    },
    {
      name: 'Africa',
      currencies: supportedCurrencies.value.filter(c => 
        ['NGN', 'KES', 'TZS', 'UGX', 'GHS', 'EGP', 'MAD', 'ZAR'].includes(c.code)
      )
    },
    {
      name: 'Oceania',
      currencies: supportedCurrencies.value.filter(c => 
        ['AUD', 'NZD'].includes(c.code)
      )
    }
  ].filter(group => group.currencies.length > 0)

  return groups
})

// Methods
const tabHasUnsavedChanges = (tabKey: string) => {
  return unsavedChanges.value[tabKey] || false
}

const markTabAsDirty = (tabKey: string) => {
  unsavedChanges.value[tabKey] = true
}

const markTabAsClean = (tabKey: string) => {
  unsavedChanges.value[tabKey] = false
}

const getTabName = (tabKey: string) => {
  return tabs.find(t => t.key === tabKey)?.name || tabKey
}

const handleTabChange = (tabKey: string) => {
  if (tabKey === currentTab.value) return

  if (tabHasUnsavedChanges(currentTab.value)) {
    pendingTab.value = tabKey
    showTabChangeWarning.value = true
  } else {
    currentTab.value = tabKey
  }
}

const cancelTabChange = () => {
  pendingTab.value = null
  showTabChangeWarning.value = false
}

const discardAndContinue = () => {
  discardTabChanges(currentTab.value)
  if (pendingTab.value) {
    currentTab.value = pendingTab.value
    pendingTab.value = null
  }
  showTabChangeWarning.value = false
}

const saveAndContinue = async () => {
  if (currentTab.value === 'currency') {
    await saveCurrencySettings()
  } else if (currentTab.value === 'business' || currentTab.value === 'appearance' || currentTab.value === 'receipt') {
    await saveBusinessSettings()
  }
  
  if (pendingTab.value) {
    currentTab.value = pendingTab.value
    pendingTab.value = null
  }
  showTabChangeWarning.value = false
}

const discardTabChanges = (tabKey: string) => {
  if (tabKey === 'currency') {
    currencyForm.value.selectedCurrency = currencySettings.value.activeCurrency
  } else if (tabKey === 'business' || tabKey === 'appearance' || tabKey === 'receipt') {
    businessForm.value = {
      name: businessSettings.value.name,
      address: businessSettings.value.address || '',
      logoUrl: normalizeImageUrl(businessSettings.value.logoUrl),
      defaultProductPlaceholderUrl: normalizeImageUrl(businessSettings.value.defaultProductPlaceholderUrl),
      phone: businessSettings.value.phone || '',
      email: businessSettings.value.email || '',
      taxId: businessSettings.value.taxId || '',
      receiptFooter: businessSettings.value.receiptFooter || '',
      vatPercentage: businessSettings.value.vatPercentage,
      receiptPaperSize: businessSettings.value.receiptPaperSize || '80mm',
      markupCalculationMode: businessSettings.value.markupCalculationMode || 'flexible',
      themeMode: businessSettings.value.themeMode || 'light',
      primaryColor: businessSettings.value.primaryColor || '#4F46E5',
      accentColor: businessSettings.value.accentColor || '#10B981',
      receiptDesign: businessSettings.value.receiptDesign || 'modern',
      receiptNumberPrefix: businessSettings.value.receiptNumberPrefix || 'REC-',
      allowBulkProductImageUpdate: businessSettings.value.allowBulkProductImageUpdate ?? false,
    }
    logoPreview.value = businessForm.value.logoUrl
    placeholderPreview.value = businessForm.value.defaultProductPlaceholderUrl
  }
  markTabAsClean(tabKey)
}

const formatPrice = (amount: number, currencyCode: string): string => {
  const currency = supportedCurrencies.value.find(c => c.code === currencyCode)
  if (!currency) return `$${amount.toFixed(2)}`

  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency.code,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount)
  } catch (error) {
    console.warn('Currency formatting failed:', error)
    return `${currency.symbol}${amount.toFixed(2)}`
  }
}

// Business settings methods
const loadBusinessSettings = async () => {
  try {
    businessSettings.value = await settingsService.getBusinessSettings()
    businessForm.value = {
      name: businessSettings.value.name,
      address: businessSettings.value.address || '',
      logoUrl: normalizeImageUrl(businessSettings.value.logoUrl),
      defaultProductPlaceholderUrl: normalizeImageUrl(businessSettings.value.defaultProductPlaceholderUrl),
      phone: businessSettings.value.phone || '',
      email: businessSettings.value.email || '',
      taxId: businessSettings.value.taxId || '',
      receiptFooter: businessSettings.value.receiptFooter || '',
      vatPercentage: businessSettings.value.vatPercentage,
      receiptPaperSize: businessSettings.value.receiptPaperSize || '80mm',
      markupCalculationMode: businessSettings.value.markupCalculationMode || 'flexible',
      themeMode: businessSettings.value.themeMode || 'light',
      primaryColor: businessSettings.value.primaryColor || '#4F46E5',
      accentColor: businessSettings.value.accentColor || '#10B981',
      receiptDesign: businessSettings.value.receiptDesign || 'modern',
      receiptNumberPrefix: businessSettings.value.receiptNumberPrefix || 'REC-',
      allowBulkProductImageUpdate: businessSettings.value.allowBulkProductImageUpdate ?? false,
    }
    if (businessForm.value.logoUrl) {
      logoPreview.value = businessForm.value.logoUrl
    }
    placeholderPreview.value = businessForm.value.defaultProductPlaceholderUrl
  } catch (error) {
    console.error('Failed to load business settings:', error)
  }
}

const handleLogoSelect = async (event: Event) => {
  const input = event.target as HTMLInputElement
  if (!input.files || !input.files[0]) return

  const file = input.files[0]
  logoFile.value = file

  // Create preview
  const reader = new FileReader()
  reader.onload = (e) => {
    logoPreview.value = e.target?.result as string
  }
  reader.readAsDataURL(file)

  // Upload immediately
  try {
    uploadingLogo.value = true
    const result = await settingsService.uploadBusinessLogo(file)
    const normalizedLogoUrl = normalizeImageUrl(result.url)
    businessForm.value.logoUrl = normalizedLogoUrl
    // Update preview to show the uploaded URL
    logoPreview.value = normalizedLogoUrl
    markTabAsDirty('business')
  } catch (error: any) {
    alert(error?.response?.data?.message || 'Failed to upload logo')
    logoPreview.value = businessForm.value.logoUrl
  } finally {
    uploadingLogo.value = false
  }
}

const handlePlaceholderSelect = async (event: Event) => {
  const input = event.target as HTMLInputElement
  if (!input.files || !input.files[0]) return

  const file = input.files[0]

  const reader = new FileReader()
  reader.onload = (e) => {
    placeholderPreview.value = e.target?.result as string
  }
  reader.readAsDataURL(file)

  try {
    uploadingPlaceholder.value = true
    const result = await settingsService.uploadBusinessPlaceholder(file)
    const normalizedPlaceholderUrl = normalizeImageUrl(result.url)
    businessForm.value.defaultProductPlaceholderUrl = normalizedPlaceholderUrl
    placeholderPreview.value = normalizedPlaceholderUrl
    markTabAsDirty('business')
  } catch (error: any) {
    alert(error?.response?.data?.message || error?.message || 'Failed to upload placeholder image')
    placeholderPreview.value = businessForm.value.defaultProductPlaceholderUrl
  } finally {
    uploadingPlaceholder.value = false
    input.value = ''
  }
}

const clearPlaceholderImage = () => {
  businessForm.value.defaultProductPlaceholderUrl = null
  placeholderPreview.value = null
  markTabAsDirty('business')
}

const saveBusinessSettings = async () => {
  if (!businessForm.value.name) {
    alert('Business name is required')
    return
  }

  try {
    saving.value = true
    await settingsService.updateBusinessSettings(businessForm.value)
    businessSettings.value = { ...businessForm.value }
    
    // Refresh the global business settings store to update branding throughout the app
    const { useBusinessSettingsStore } = await import('@/stores/businessSettings')
    const businessSettingsStore = useBusinessSettingsStore()
    await businessSettingsStore.fetchBusinessSettings()
    
    markTabAsClean('business')
    showSuccess.value = true
    setTimeout(() => {
      showSuccess.value = false
    }, 3000)
  } catch (error: any) {
    alert(error?.response?.data?.message || 'Failed to update business settings')
  } finally {
    saving.value = false
  }
}

// Currency methods
const loadCurrencySettings = async () => {
  try {
    loading.value = true
    currencySettings.value = await currencyService.getSettings()
    activeCurrency.value = await currencyService.getActiveCurrency()
    supportedCurrencies.value = SUPPORTED_CURRENCIES
  } catch (error) {
    console.error('Failed to load currency settings:', error)
    supportedCurrencies.value = SUPPORTED_CURRENCIES
  } finally {
    loading.value = false
  }
}

const saveCurrencySettings = async () => {
  if (!currencyForm.value.selectedCurrency || currencyForm.value.selectedCurrency === currencySettings.value.activeCurrency) {
    return
  }

  try {
    saving.value = true
    await currencyService.updateSettings({ activeCurrency: currencyForm.value.selectedCurrency })
    currencySettings.value.activeCurrency = currencyForm.value.selectedCurrency
    activeCurrency.value = await currencyService.getActiveCurrency()
    
    markTabAsClean('currency')
    showSuccess.value = true
    setTimeout(() => {
      showSuccess.value = false
    }, 3000)
  } catch (error) {
    console.error('Failed to update currency:', error)
    alert('Failed to update currency. Please try again.')
  } finally {
    saving.value = false
  }
}

// MFA methods
const checkMfaStatus = async () => {
  try {
    mfaEnabled.value = await mfaService.isEnabled()
  } catch (error) {
    console.error('Failed to check MFA status:', error)
  }
}

const startMfaSetup = async () => {
  try {
    mfaLoading.value = true
    mfaError.value = ''
    const setup = await mfaService.setup()
    mfaQrCode.value = setup.qrCode
    mfaSecret.value = setup.secret
    showMfaSetup.value = true
  } catch (error: any) {
    mfaError.value = error.response?.data?.message || 'Failed to setup MFA'
  } finally {
    mfaLoading.value = false
  }
}

const verifyAndEnableMfa = async () => {
  try {
    mfaLoading.value = true
    mfaError.value = ''
    const result = await mfaService.verifyAndEnable(mfaVerifyToken.value)
    if (result.backupCodes) {
      mfaBackupCodes.value = result.backupCodes
    }
    mfaEnabled.value = true
    showMfaSetup.value = false
    mfaStep.value = 1
    mfaVerifyToken.value = ''
    showSuccess.value = true
    setTimeout(() => {
      showSuccess.value = false
    }, 3000)
  } catch (error: any) {
    mfaError.value = error.response?.data?.message || 'Invalid verification code'
  } finally {
    mfaLoading.value = false
  }
}

const disableMfa = async () => {
  try {
    await mfaService.disable()
    mfaEnabled.value = false
    showDisableMfaModal.value = false
    showSuccess.value = true
    setTimeout(() => {
      showSuccess.value = false
    }, 3000)
  } catch (error: any) {
    alert(error.response?.data?.message || 'Failed to disable MFA')
  }
}

// PIN methods
const checkPinStatus = () => {
  // The pinEnabled status is already included in the user object from JWT
  pinSet.value = user.value?.pinEnabled || false
}

const handlePinSet = () => {
  pinSet.value = true
  showPinSetupModal.value = false
  showSuccess.value = true
  setTimeout(() => {
    showSuccess.value = false
  }, 3000)
}

const handlePinChanged = () => {
  showPinChangeModal.value = false
  showSuccess.value = true
  setTimeout(() => {
    showSuccess.value = false
  }, 3000)
}

// Sample data methods
const loadSampleDataStatus = async () => {
  if (user.value?.role !== 'ADMIN') return
  
  try {
    sampleDataLoading.value = true
    sampleDataStatus.value = await adminToolsService.getSampleDataStatus()
  } catch (error) {
    console.error('Failed to load sample data status:', error)
  } finally {
    sampleDataLoading.value = false
  }
}

const clearSampleData = async () => {
  if (!confirm('Are you sure you want to clear all sample data? This action cannot be undone.')) {
    return
  }

  try {
    sampleDataClearing.value = true
    await adminToolsService.clearSampleData()
    await loadSampleDataStatus()
    showSuccess.value = true
    setTimeout(() => {
      showSuccess.value = false
    }, 3000)
  } catch (error: any) {
    alert(error.response?.data?.message || 'Failed to clear sample data')
  } finally {
    sampleDataClearing.value = false
  }
}

// Other methods
const logoutAll = async () => {
  if (!confirm('Are you sure you want to sign out of all devices?')) {
    return
  }
  
  try {
    // This would be an API call to invalidate all sessions
    await logout()
  } catch (error) {
    console.error('Failed to logout all devices:', error)
  }
}

// Initialize
onMounted(async () => {
  checkMfaStatus()
  checkPinStatus()
  await Promise.all([
    loadBusinessSettings(),
    loadCurrencySettings(),
    loadSampleDataStatus(),
  ])
})
</script>
