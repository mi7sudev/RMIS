<template>
  <div style="display: none"></div>
</template>

<script setup>
import { onMounted, onUnmounted } from 'vue'
import { useQuasar } from 'quasar'
import { useRouter } from 'vue-router'
import axios from 'axios' // Ensure axios is installed or use Quasar's $axios if available
const userTokenRaw = localStorage.getItem('token')
let userToken = null

if (userTokenRaw) {
  // Check if the prefix "__q_strn|" exists at the start of the string
  if (userTokenRaw.startsWith('__q_strn|')) {
    // If it exists, remove the prefix to get the clean token
    userToken = userTokenRaw.substring('__q_strn|'.length)
  } else {
    // Otherwise, use the raw string (it's already clean)
    userToken = userTokenRaw
  }
}

const API_URL = `http://localhost:1338/api/check-jwt-expiration`
const CHECK_INTERVAL_MS = 5000 // Check every 60 seconds (1 minute)

// --- Hooks and Variables ---
const $q = useQuasar()
const router = useRouter()
let intervalId = null

// --- Core Logic ---

/**
 * Calls the API to check the token's expiration status.
 */
async function checkTokenExpiration() {
  try {
    const response = await axios.post(API_URL, {
      token: userToken, // <-- Sends the data as { "token": "..." }
    })
    const expiredApi = response.data.expired

    if (expiredApi === true) {
      handleTokenExpired()
    } else {
      // Optional: Log remaining time if needed: response.data.exp
    }
  } catch (error) {
    // If the API call itself fails (network error, server down, etc.)
    console.error('Failed to check token expiration endpoint:', error)

    // Depending on your security needs, you might treat a network error as a failure:
    // handleTokenExpired();
    // Or, simply let the next interval try again.
  }
}

/**
 * Handles the logout and redirects the user.
 */
function handleTokenExpired() {
  // 1. Clear local storage (or Pinia/Vuex state) of the invalid token
  localStorage.removeItem('token')
  localStorage.removeItem('user')

  // 2. Show a notification to the user
  $q.notify({
    type: 'negative',
    message: 'Your session has expired. Please log in again.',
    timeout: 3000,
  })

  // 3. Stop the recurring check
  clearInterval(intervalId)

  // 4. Redirect to the login page
  router.push('/sign-in')
}

// --- Lifecycle Management ---

onMounted(() => {
  // Run the check immediately on mount
  checkTokenExpiration()

  // Set up the recurring check
  intervalId = setInterval(checkTokenExpiration, CHECK_INTERVAL_MS)
})

onUnmounted(() => {
  // Clear the interval when the component is destroyed to prevent memory leaks
  if (intervalId) {
    clearInterval(intervalId)
  }
})
</script>
