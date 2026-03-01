<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
    <div class="max-w-md w-full text-center">
      <div class="mb-8">
        <i class="ti ti-error-404 text-9xl text-gray-300"></i>
      </div>
      <h1 class="text-4xl font-bold text-gray-900 mb-4">404</h1>
      <h2 class="text-xl font-medium text-gray-700 mb-4">Page not found</h2>
      <p class="text-gray-500 mb-8">
        Sorry, we couldn't find the page you're looking for.
      </p>
      <router-link
        to="/dashboard"
        class="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700"
      >
        <i class="ti ti-arrow-left mr-2"></i>
        Go back home
      </router-link>
    </div>
  </div>
</template>

<script setup lang="ts">
// No script needed for this component
</script>
