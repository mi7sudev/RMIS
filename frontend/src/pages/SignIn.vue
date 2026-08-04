<template>
  <q-page
    class="flex flex-center bg-white column justify-between signin-page"
    style="min-height: 100vh"
  >
    <!-- Login Form Centered -->
    <div class="signin-form-container q-pa-xl self-center">
      <div class="text-center">
        <q-btn
          label="SIGN IN"
          flat
          :style="{ backgroundColor: '#fce4ec', color: '#053A6B' }"
          size="sm"
        />
        <h2 class="q-mt-md text-weight-bolder" style="color: #053a6b; font-weight: bold">
          Welcome
        </h2>
      </div>

      <q-form @submit.prevent="login">
        <q-input
          v-model="email"
          placeholder="Email or Username"
          dense
          rounded
          outlined
          class="q-mt-lg rounded-borders"
          input-class="text-left "
          :style="{ color: '#053A6B' }"
          @keyup.enter="login"
        />
        <q-input
          v-model="password"
          :type="showPassword ? 'text' : 'password'"
          placeholder="Password"
          dense
          rounded
          outlined
          class="q-mt-md"
          input-class="text-left   rounded outlined"
          :style="{ color: '#053A6B' }"
          @keyup.enter="login"
        >
          <template v-slot:append>
            <q-icon
              :name="showPassword ? 'visibility_off' : 'visibility'"
              @click="togglePassword"
              class="cursor-pointer"
              :style="{ color: '#828282' }"
            />
          </template>
        </q-input>
        <div class="row items-center q-my-md">
          <q-btn
            flat
            label="Forgot Password?"
            @click="onForgotPassword"
            size="sm"
            style="color: #46d9d1"
          />
        </div>

        <q-btn
          label="SUBMIT"
          :style="{ backgroundColor: '#46D9D1', color: 'white' }"
          unelevated
          rounded
          outlined
          class="full-width q-mb-md"
          type="submit"
        />

        <div v-if="errorMessage" class="text-negative text-caption q-mt-sm">
          {{ errorMessage }}
        </div>
        <div class="text-center text-caption">
          <span style="color: #828282">I DON'T HAVE AN ACCOUNT YET.</span>
          <q-btn
            flat
            label="SIGN ME UP"
            size="sm"
            style="color: #46d9d1"
            :to="{ path: '/email-verification' }"
          />
        </div>
      </q-form>
    </div>
  </q-page>
  <MirdcFooter />
</template>
<script setup>
import { ref } from 'vue'
import axios from 'axios'
import { useRouter } from 'vue-router'
import { LocalStorage } from 'quasar'
import MirdcFooter from 'src/components/MirdcFooter.vue'
const router = useRouter()
const email = ref('')
const password = ref('')
// const remember = ref(false)
const showPassword = ref(false)
const errorMessage = ref('')
// const appURL = 'http://localhost:1338'
// const appURL = 'http://localhost:1338'

const togglePassword = () => {
  showPassword.value = !showPassword.value
}

const onForgotPassword = () => {
  router.push('/forgot-password') // adjust the route path as needed
}

const login = async () => {
  errorMessage.value = ''

  try {
    const response = await axios.post(
      'http://localhost:1338/api/login',
      { identifier: email.value, password: password.value },
      { withCredentials: true }, // ✅ required
    )

    const user = response.data.user

    // store user info only
    LocalStorage.setItem('user', user)

    email.value = ''
    password.value = ''

    router.push('/home').then(() => {
      window.location.reload()
    })
  } catch (err) {
    console.error('Login error:', err.response?.data || err)
    errorMessage.value = 'Invalid credentials. Please try again.'
  }
}
</script>

<style scoped>
/* Form Container */
.signin-form-container {
  width: 100%;
  max-width: 500px;
}

/* Responsive Styles */
@media (max-width: 768px) {
  .signin-form-container {
    max-width: 100%;
    padding: 24px !important;
  }

  .footer-logo {
    width: 50px;
    margin-bottom: 12px;
  }

  .footer-right {
    margin: 0 !important;
    align-items: center !important;
  }

  .footer-nav {
    flex-wrap: wrap;
    justify-content: center;
    gap: 8px;
  }

  .footer-nav .q-btn {
    font-size: 0.7rem;
    padding: 4px 8px;
  }

  .footer-title {
    font-size: 0.9rem;
  }

  .footer-subtitle {
    font-size: 0.75rem;
  }
}

@media (max-width: 600px) {
  .signin-form-container {
    padding: 16px !important;
  }

  .signin-page h2 {
    font-size: 1.5rem;
  }

  .footer-logo {
    width: 40px;
  }

  .footer-title {
    font-size: 0.8rem;
  }

  .footer-subtitle {
    font-size: 0.7rem;
  }

  .footer-nav .q-btn {
    font-size: 0.65rem;
  }
}
</style>
