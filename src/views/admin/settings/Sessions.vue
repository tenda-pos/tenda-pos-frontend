<template>
  <div class="space-y-6">
    <div>
      <h2 class="text-2xl font-bold text-gray-900">Active Sessions</h2>
      <p class="mt-1 text-sm text-gray-600">
        Manage your active login sessions across different devices.
      </p>
    </div>

    <div v-if="loading" class="text-center py-12">
      <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      <p class="mt-2 text-sm text-gray-500">Loading sessions...</p>
    </div>

    <div v-else-if="sessions.length === 0" class="text-center py-12 bg-gray-50 rounded-lg">
      <i class="ti ti-device-desktop text-4xl text-gray-400"></i>
      <p class="mt-2 text-sm text-gray-500">No active sessions found</p>
    </div>

    <div v-else class="space-y-4">
      <div
        v-for="session in sessions"
        :key="session.id"
        class="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
      >
        <div class="flex items-start justify-between">
          <div class="flex items-start space-x-3">
            <div class="flex-shrink-0">
              <i class="ti ti-device-desktop text-2xl text-gray-400"></i>
            </div>
            <div>
              <h3 class="text-sm font-medium text-gray-900">
                {{ session.isCurrent ? 'Current Session' : 'Active Session' }}
                <span v-if="session.isCurrent" class="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                  This device
                </span>
              </h3>
              <p class="mt-1 text-sm text-gray-500">
                Started: {{ formatDate(session.createdAt) }}
              </p>
              <p class="text-sm text-gray-500">
                Expires: {{ formatDate(session.expiresAt) }}
              </p>
            </div>
          </div>
          <button
            v-if="!session.isCurrent"
            @click="revokeSession(session.id)"
            :disabled="revoking === session.id"
            class="text-sm text-red-600 hover:text-red-700 font-medium disabled:opacity-50"
          >
            {{ revoking === session.id ? 'Revoking...' : 'Revoke' }}
          </button>
        </div>
      </div>
    </div>

    <div v-if="sessions.length > 1" class="pt-4 border-t">
      <button
        @click="revokeAllOtherSessions"
        :disabled="revokingAll"
        class="px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {{ revokingAll ? 'Revoking...' : 'Revoke All Other Sessions' }}
      </button>
      <p class="mt-2 text-xs text-gray-500">
        This will log you out from all other devices except this one.
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { apiService } from '@/services/api'
import { useAuthStore } from '@/stores/auth'

interface Session {
  id: string
  createdAt: string
  expiresAt: string
  isCurrent: boolean
}

const authStore = useAuthStore()
const sessions = ref<Session[]>([])
const loading = ref(true)
const revoking = ref<string | null>(null)
const revokingAll = ref(false)

const fetchSessions = async () => {
  loading.value = true
  try {
    const response = await apiService.get('/auth/sessions')
    sessions.value = response.sessions || []
  } catch (error) {
    console.error('Failed to fetch sessions:', error)
  } finally {
    loading.value = false
  }
}

const revokeSession = async (sessionId: string) => {
  if (!confirm('Are you sure you want to revoke this session?')) return
  
  revoking.value = sessionId
  try {
    await apiService.delete(`/auth/sessions/${sessionId}`)
    sessions.value = sessions.value.filter(s => s.id !== sessionId)
  } catch (error) {
    console.error('Failed to revoke session:', error)
    alert('Failed to revoke session. Please try again.')
  } finally {
    revoking.value = null
  }
}

const revokeAllOtherSessions = async () => {
  if (!confirm('Are you sure you want to revoke all other sessions? You will be logged out from all other devices.')) return
  
  revokingAll.value = true
  try {
    await apiService.delete('/auth/sessions', {
      refreshToken: authStore.refreshToken
    })
    sessions.value = sessions.value.filter(s => s.isCurrent)
  } catch (error) {
    console.error('Failed to revoke sessions:', error)
    alert('Failed to revoke sessions. Please try again.')
  } finally {
    revokingAll.value = false
  }
}

const formatDate = (dateString: string) => {
  const date = new Date(dateString)
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

onMounted(() => {
  fetchSessions()
})
</script>
