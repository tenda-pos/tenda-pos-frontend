<template>
  <div class="full-page-loader">
    <div class="loader-content">
      <img 
        src="/loading_icon.png" 
        alt="Loading" 
        class="loader-icon"
      />
      <p v-if="message" class="loader-message">{{ message }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
interface Props {
  message?: string
}

defineProps<Props>()
</script>

<style scoped>
.full-page-loader {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(255, 255, 255, 0.95);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}

.loader-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.5rem;
}

.loader-icon {
  width: 80px;
  height: 80px;
  -webkit-animation: pulse-rotate 2s ease-in-out infinite;
  animation: pulse-rotate 2s ease-in-out infinite;
}

.loader-message {
  font-size: 1rem;
  color: #374151;
  font-weight: 500;
  margin: 0;
  -webkit-animation: fade-in-out 2s ease-in-out infinite;
  animation: fade-in-out 2s ease-in-out infinite;
}

/* Pulse and rotate animation - widely supported */
@-webkit-keyframes pulse-rotate {
  0% {
    -webkit-transform: scale(1) rotate(0deg);
    transform: scale(1) rotate(0deg);
    opacity: 1;
  }
  50% {
    -webkit-transform: scale(1.1) rotate(180deg);
    transform: scale(1.1) rotate(180deg);
    opacity: 0.8;
  }
  100% {
    -webkit-transform: scale(1) rotate(360deg);
    transform: scale(1) rotate(360deg);
    opacity: 1;
  }
}

@keyframes pulse-rotate {
  0% {
    -webkit-transform: scale(1) rotate(0deg);
    transform: scale(1) rotate(0deg);
    opacity: 1;
  }
  50% {
    -webkit-transform: scale(1.1) rotate(180deg);
    transform: scale(1.1) rotate(180deg);
    opacity: 0.8;
  }
  100% {
    -webkit-transform: scale(1) rotate(360deg);
    transform: scale(1) rotate(360deg);
    opacity: 1;
  }
}

/* Fade in/out animation for message */
@-webkit-keyframes fade-in-out {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}

@keyframes fade-in-out {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}
</style>
