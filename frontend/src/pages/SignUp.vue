<template>
  <span :style="{ color: '#053A6B' }" class="q-gutter-md q-ml-lg text-subtitle1">
    Recruitment Management Information System (RMIS)
  </span>

  <q-page
    class="flex flex-center bg-white column justify-between signup-page"
    style="min-height: 100vh"
  >
    <div class="signup-form-container q-pa-xl self-center">
      <div class="text-center">
        <q-btn
          label="REGISTER"
          flat
          :style="{ backgroundColor: '#fce4ec', color: '#053A6B' }"
          size="sm"
        />
        <h2 class="q-mt-md text-weight-bolder" style="color: #053a6b">Registration</h2>
        <p class="text-caption q-mt-sm">
          Please accept the Data Privacy Notice. Then, click the "Submit Registration" button to
          continue.
        </p>
      </div>

      <div class="q-my-md row items-center">
        <q-toggle v-model="acceptedPrivacy" color="primary" size="sm" />
        <span class="q-ml-sm">
          I accept the
          <q-btn
            flat
            size="sm"
            label="Privacy Notice."
            @click="viewPrivacy"
            style="color: #46d9d1"
          />
        </span>
      </div>

      <q-input
        v-model="username"
        type="text"
        placeholder="UserName"
        dense
        rounded
        outlined
        :disable="usernameDisabled"
        class="q-mt-md"
        :style="{ color: '#053A6B' }"
      />

      <q-input
        v-model="password"
        :type="showPassword ? 'text' : 'password'"
        placeholder="Password"
        dense
        rounded
        outlined
        :disable="passwordDisabled"
        class="q-mt-md"
        :style="{ color: '#053A6B' }"
        :rules="[(val) => (val && val.length >= 6) || 'Password must be at least 6 characters']"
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

      <q-btn
        label="SUBMIT REGISTRATION"
        :disable="!acceptedPrivacy || !username || !password || password.length < 6"
        class="full-width q-mt-lg"
        :style="{ backgroundColor: '#46D9D1', color: 'white' }"
        unelevated
        rounded
        @click="submitRegistration"
      />
    </div>

    <!-- OTP Dialog -->
    <q-dialog v-model="showOtpDialog" persistent>
      <q-card class="q-pa-md otp-dialog">
        <q-card-section class="text-center">
          <div class="text-h6" style="font-weight: bold; color: #053a6b">
            Enter One-Time-Password
          </div>
          <div class="text-body2 q-mt-xs">Please enter the OTP sent to your email:</div>
          <div class="text-body1 text-weight-medium q-mb-sm">{{ userEmail }}</div>
        </q-card-section>

        <q-card-section class="row justify-center q-gutter-sm q-mt-sm">
          <q-input
            v-for="(digit, index) in otpDigits"
            :key="index"
            v-model="otpDigits[index]"
            :ref="(el) => setRef(el, index)"
            maxlength="1"
            type="text"
            outlined
            dense
            class="otp-box q-mx-xs"
            input-class="text-center text-h5"
            style="width: 40px"
            @keydown="(e) => handleKeydown(e, index)"
            @keyup.backspace="() => handleBackspace(index)"
          />
        </q-card-section>
        <q-banner v-if="errorMessage" class="bg-red text-white q-mt-md">
          {{ errorMessage }}
        </q-banner>
        <q-card-section class="text-center q-mt-sm">
          <div class="text-caption">
            Did not receive code?
            <q-btn flat label="RESEND" :disable="resendDisabled" @click="resendOtp" />
            <span v-if="resendDisabled">({{ resendTimer }} sec)</span>
          </div>
          <div class="text-caption q-mt-xs">
            You only have {{ attemptsLeft }} attempts to enter the OTP.
          </div>
        </q-card-section>

        <q-card-actions align="center" class="q-mt-md">
          <!-- <q-btn flat label="Cancel" @click="cancelOtp" /> -->
          <q-btn
            :style="{ backgroundColor: '#46D9D1', color: 'white' }"
            class="full-width q-mt-lg"
            label="Submit"
            @click="verifyOtp"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
  <MirdcFooter />
</template>

<script setup>
import { ref, nextTick, onBeforeUnmount, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { Dialog, Loading } from 'quasar'
import axios from 'axios'
import { decryptNodeEncryptedAES } from '../utils/cryptoUtils'
import MirdcFooter from 'src/components/MirdcFooter.vue'
const $q = useQuasar()
const userEmail = ref('')
const attemptsLeft = ref(2)
const resendDisabled = ref(true)
const resendTimer = ref(180)

let resendInterval = null
const username = ref('')
const password = ref('')
const usernameDisabled = ref(false)
const passwordDisabled = ref(false)
const acceptedPrivacy = ref(false)
const showPassword = ref(false)

const showOtpDialog = ref(false)
const otpDigits = ref(Array(otpLength).fill(''))
const otpRefs = ref([])
const route = useRoute()
const router = useRouter() // ✅ this is for navigation
const userData = ref([])
const errorMessage = ref('')
const maxAttempts = 3
const otpLength = 6
const otpAttempts = ref(0) // reactive counter
const privateKey = process.env.STRAPI_API_KEY
const appURL = 'http://localhost:1338'

const setRef = (el, index) => {
  if (el && el.$el) {
    otpRefs.value[index] = el.$el.querySelector('input')
  }
}

const handleKeydown = (event, index) => {
  const key = event.key

  if (/^[a-zA-Z0-9]$/.test(key)) {
    event.preventDefault()
    otpDigits.value[index] = key

    if (index < otpLength - 1) {
      nextTick(() => {
        otpRefs.value[index + 1]?.focus()
      })
    }
  } else if (key === 'ArrowLeft' && index > 0) {
    otpRefs.value[index - 1]?.focus()
  } else if (key === 'ArrowRight' && index < otpLength - 1) {
    otpRefs.value[index + 1]?.focus()
  }
}

const handleBackspace = (index) => {
  if (otpDigits.value[index] === '' && index > 0) {
    nextTick(() => {
      otpRefs.value[index - 1]?.focus()
    })
  }
}

const startResendTimer = () => {
  resendTimer.value = 180
  resendDisabled.value = true

  if (resendInterval) {
    clearInterval(resendInterval)
  }

  resendInterval = setInterval(() => {
    resendTimer.value--

    if (resendTimer.value <= 0) {
      resendDisabled.value = false
      clearInterval(resendInterval)
      resendInterval = null
    }
  }, 1000)
}
const resendOtp = async () => {
  Loading.show({
    message: 'Sending OTP.....',
  })
  const payload = {
    data: {
      otp: userData.value.otp, // Use entered OTP
      email: userData.value.email,
    },
  }

  try {
    // console.log('Submitting registration with', username.value, password.value)

    await axios.post(`${appURL}/api/register-one-time-password`, payload, {
      headers: {
        Authorization: `Bearer ${privateKey}`, // Replace with real token
        'Content-Type': 'application/json',
      },
    })

    startResendTimer()
    Loading.hide()

    // Show success message or redirect
  } catch (error) {
    console.error('Registration failed ' + error || null)
    errorMessage.value = 'Registration failed. Please try again.'
    return // Prevent running code below on failure
  }

  startResendTimer()
}

const togglePassword = () => {
  showPassword.value = !showPassword.value
}

const viewPrivacy = () => {
  console.log('View Privacy Notice clicked')
}

const submitRegistration = async () => {
  if (!username.value || !password.value) {
    $q.notify({
      type: 'warning',
      message: 'Username and Password are required!',
    })
    return
  }

  if (!acceptedPrivacy.value) {
    $q.notify({
      type: 'warning',
      message: 'Please accept the privacy policy to continue.',
    })
    return
  }
  Loading.show({
    message: 'Submitting registration.....',
  })
  const payload = {
    data: {
      otp: userData.value.otp, // Use entered OTP
      email: userData.value.email,
    },
  }

  try {
    await axios.post(`${appURL}/api/register-one-time-password`, payload, {
      headers: {
        Authorization: `Bearer ${privateKey}`, // Replace with real token
        'Content-Type': 'application/json',
      },
    })

    Loading.hide()
    // Show success message or redirect
  } catch (error) {
    console.error('Registration failed:', error.response?.data || error)
    errorMessage.value = 'Registration failed. Please try again.'
    return // Prevent running code below on failure
  }

  showOtpDialog.value = true

  nextTick(() => {
    otpRefs.value[0]?.focus()
  })

  startResendTimer()
}

const verifyOtp = () => {
  const enteredOtp = otpDigits.value.join('')
  const expectedOtp = userData.value.otp

  Loading.show({
    message: 'Submitting registration..OTP Verification',
  })

  if (enteredOtp === expectedOtp) {
    showOtpDialog.value = false
    errorMessage.value = ''
    otpAttempts.value = 0 // reset counter on success
    registerUser()
    Loading.hide()
  } else {
    otpAttempts.value++
    console.error('Wrong OTP')
    if (otpAttempts.value >= maxAttempts) {
      errorMessage.value = 'Too many failed attempts. Please request a new OTP.'
      // Optional: disable input or close dialog
      showOtpDialog.value = false
      updateOTP()
      Loading.hide()
    } else {
      errorMessage.value = `Wrong OTP. You have ${maxAttempts - otpAttempts.value} attempt(s) left.`
      Loading.hide()
    }
  }
}

const registerUser = async () => {
  try {
    const payload = {
      data: {
        username: username.value,
        password: password.value,
        otp: otpDigits.value.join(''), // use entered OTP
        documentId: userData.value.documentId,
        id: userData.value.id,
      },
    }

    await axios.post(
      `${appURL}/api/register-username-pass`, // replace with your actual endpoint
      payload,
      {
        headers: {
          Authorization: `Bearer ${privateKey}`, // use real token
          'Content-Type': 'application/json',
        },
      },
    )

    Dialog.create({
      title: 'Registration Complete',
      message: 'You have successfully registered! You can now log in.',
      color: 'green',
      icon: 'check_circle',
    })

    setTimeout(() => {
      router.push('/sign-in') // redirect to login page
    }, 3000) // wait 3 seconds before redirect
  } catch (error) {
    console.error('❌ Registration error:', error.response?.data || error)

    // ✅ Check kung may message galing sa backend
    if (error.response && error.response.data && error.response.data.message) {
      errorMessage.value = error.response.data.message
    } else {
      errorMessage.value = 'Registration failed. Please try again.'
    }

    // Optional: Gamitin Quasar Notify para mas visible
    $q.notify({
      type: 'negative',
      message: errorMessage.value,
      position: 'top',
      timeout: 10000,
    })
  }
}

const updateOTP = async () => {
  const userid = {
    data: {
      id: userData.value.id,
    },
  }
  await axios.post(
    `${appURL}/api/otp-update`, // replace with your actual endpoint
    userid,
    {
      headers: {
        Authorization: `Bearer ${privateKey}`, // use real token
        'Content-Type': 'application/json',
      },
    },
  )
}

// Optional: clean up interval when component unmounts
onBeforeUnmount(() => {
  clearInterval(resendInterval)
})
// onBeforeMount(fetchUserData)
onMounted(() => {
  fetchUserData()

  setTimeout(() => {
    // Check if username has already been set
    if (userData.value.no_of_attemps === 3) {
      alert(
        'You have already reached the maximum number of OTP attempts. Please wait 24 hours before trying again.',
      )
      usernameDisabled.value = true
      passwordDisabled.value = true
    }
  }, 300) // adjust delay if fetchUserData needs time
})
async function fetchUserData() {
  const privateKey = process.env.STRAPI_API_KEY
  const secretKey = process.env.STRAPI_SECRET_KEY

  const fullPath = route.fullPath

  const idAfterEncrypted = fullPath.split('user-registration/')[1]?.split('?')[0] || null

  if (!idAfterEncrypted) {
    console.warn('No ID found in fullPath')
    return
  }

  const decryptedId = decryptNodeEncryptedAES(idAfterEncrypted, secretKey)
  if (!decryptedId) {
    console.error('❌ Failed to decrypt ID – check secretKey or encryption setup')
    return
  }

  try {
    const response = await axios.post(
      `${appURL}/api/get-user-partial-details`,
      {
        data: {
          docId: decryptedId,
        },
      },
      {
        headers: {
          Authorization: `Bearer ${privateKey}`,
          'Content-Type': 'application/json',
        },
      },
    )

    userData.value = response.data.data?.user || null
    userEmail.value = userData.value?.email || null

    // ✅ Move the check here
    if (userData.value?.username) {
      alert('You already registered this username.')
      usernameDisabled.value = true
      passwordDisabled.value = true
    }
  } catch (err) {
    console.error('Failed to fetch user data:', err.response?.data || err)
  }
}
</script>

<style scoped>
.otp-box {
  width: 60px;
}

/* Form Container */
.signup-form-container {
  width: 100%;
  max-width: 500px;
}

.otp-dialog {
  min-width: 400px;
  max-width: 450px;
}

/* Responsive Styles */
@media (max-width: 768px) {
  .signup-form-container {
    max-width: 100%;
    padding: 24px !important;
  }

  .otp-dialog {
    min-width: 90vw;
    max-width: 90vw;
  }

  .otp-box {
    width: 50px;
  }
}

@media (max-width: 600px) {
  .signup-form-container {
    padding: 16px !important;
  }

  .signup-page h2 {
    font-size: 1.5rem;
  }

  .signup-page .text-caption {
    font-size: 0.75rem;
  }

  .otp-box {
    width: 40px;
  }

  .otp-dialog .text-h6 {
    font-size: 1.1rem;
  }

  .otp-dialog .text-body2 {
    font-size: 0.8rem;
  }
}
</style>
