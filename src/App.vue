<script setup lang="ts">
import { onMounted } from "vue";
import { RouterView } from "vue-router";
import FullPageLoader from "@/components/FullPageLoader.vue";
import { useFullPageLoader } from "@/composables/useFullPageLoader";
import { useBusinessSettingsStore } from "@/stores/businessSettings";

const { isLoading, loadingMessage } = useFullPageLoader();
const businessSettingsStore = useBusinessSettingsStore();

// Load business settings on app mount for branding
onMounted(() => {
  businessSettingsStore.fetchSettings();
});
</script>

<template>
  <RouterView />
  <FullPageLoader v-if="isLoading" :message="loadingMessage" />
</template>

<style>
/* Global styles are in main.css */
</style>
