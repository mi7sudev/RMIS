<template>
  <q-page class="flex flex-center bg-white column justify-between" style="min-height: 100vh">
    <!-- Title -->
    <div style="width: 100%; max-width: 500px" class="q-pa-xl self-center">
      <div class="text-center q-mb-lg">
        <h3 class="text-weight-bolder" style="color: #053a6b">E-mail<br />Verification</h3>
      </div>

      <!-- Email Input -->
      <q-input
        v-model="email"
        type="email"
        label="Email"
        dense
        outlined
        rounded
        input-class="text-left"
        :style="{ color: '#053A6B' }"
        class="q-mb-md"
        :rules="[
          (val) => !!val || 'Email is required',
          (val) => /.+@.+\..+/.test(val) || 'Invalid email',
        ]"
      />

      <!-- Privacy Notice -->
      <div class="text-caption q-mb-sm" style="color: #053a6b">
        Please accept the Data Privacy Notice. Then, click the "Send an email" button to continue.
        Thank you.
      </div>
      <div class="row items-center q-my-sm">
        <q-toggle
          v-model="acceptPrivacy"
          @update:model-value="
            (val) => {
              if (val) showDialog = true
            }
          "
          color="primary"
          :style="{ '--q-primary': '#053A6B' }"
        />
        <span class="text-caption q-ml-sm" style="color: #053a6b">
          I accept the
          <q-btn
            flat
            label="Privacy Notice"
            @click="showDialog = true"
            class="text-caption text-capitalize q-ml-xs"
            style="min-height: auto; padding: 0"
          />

          <!-- Dialog Component -->
          <q-dialog v-model="showDialog" persistent>
            <q-card style="max-width: 700px; width: 90vw; color: #053a6b">
              <q-card-section class="row items-center q-pb-none">
                <div class="text-h6">Privacy Notice</div>
                <q-space />
                <q-btn icon="close" flat round dense v-close-popup />
              </q-card-section>

              <q-card-section>
                <q-scroll-area style="height: 400px">
                  <div class="q-pa-sm">
                    <p>
                      <b>Introduction</b><br /><br />
                      This Privacy Notice details what information we collect, why we collect it,
                      and what we do with it.<br />
                      Before you enter any personal information, please make sure that you have read
                      and fully understood this Notice.<br /><br />

                      <b>Data Collection</b><br /><br />
                      The Metals Industry Research and Development Center (MIRDC) remains committed
                      to fulfilling its mission...
                      <!-- Truncated for brevity, insert full text here as in your original -->
                    </p>

                    <b>List of Data Collected</b>
                    <ul>
                      <li>Personal Data Sheet</li>
                      <li>Educational Background</li>
                      <li>Employment Information</li>
                      <li>Government and Professional Examinations/Passed</li>
                      <li>Trainings Attended</li>
                      <li>Awards and Recognition</li>
                    </ul>

                    <p>
                      <b>Access and Correction </b><br /><br />
                      All information we collect are treated with utmost confidentiality. Only
                      authorized MIRDC personnel have access to the personal information collected.
                      You have the right to ask for a copy of any personal information the MIRDC
                      holds about you, as well as the right to ask for its correction, if found
                      erroneous, or deletion on reasonable grounds.<br /><br />

                      This is to allow the MIRDC to collect, use, disclose, and process my personal
                      information set out in its official forms and/or otherwise provided by me or
                      possessed by the MIRDC in the course of the implementation of its programs
                      such as: <br />

                      a. additional directory of MIRDC <br />
                      b. issuance of certificates; <br />
                      c. conduct of impact assessment; <br />
                      d. uploading of photos to the MIRDC media; and <br />
                      e. training and seminars.<br />
                      f. for the conduct of Certification<br />
                    </p>
                  </div>
                </q-scroll-area>
              </q-card-section>

              <q-card-actions align="right"> </q-card-actions>
            </q-card>
          </q-dialog>
        </span>
      </div>

      <!-- Submit Button -->
      <q-btn
        label="SEND AN EMAIL"
        :disable="!acceptPrivacy"
        :style="{ backgroundColor: '#46D9D1', color: 'white' }"
        unelevated
        rounded
        outlined
        class="full-width q-mt-md"
        @click="registerEmail"
      />
    </div>
    {{ errorMessage }}
  </q-page>
  <MirdcFooter />
</template>

<script setup>
import { ref } from 'vue'
import axios from 'axios'
import { Dialog, Loading } from 'quasar'
import { useRouter } from 'vue-router'
import MirdcFooter from 'src/components/MirdcFooter.vue'
const privateKey = process.env.STRAPI_API_KEY
const appURL = 'http://localhost:1338'
// const route = useRoute()
// console.log('APP_URL', appURL)
const router = useRouter() // ✅ this is for navigation

const email = ref('')
const acceptPrivacy = ref(false)
const showDialog = ref(false)
const errorMessage = ref('')

const registerEmail = async () => {
  try {
    Loading.show({
      message: 'Registering email...',
    })
    await axios.post(
      `${appURL}/api/register-email`,
      { email: email.value },
      {
        headers: {
          Authorization: `Bearer ${privateKey}`,
          'Content-Type': 'application/json',
        },
      },
    )

    Loading.hide()

    Dialog.create({
      title: 'Success',
      message: 'Email registered successfully! Please check your email for the registration link.',
      color: 'green',
      icon: 'check_circle',
    })

    // Wait 3 seconds before redirecting
    setTimeout(() => {
      router.push('/')
    }, 5000)
  } catch (error) {
    Loading.hide()
    let msg = 'An unexpected error occurred.'

    if (error.response?.data?.error?.details) {
      msg = error.response.data.error.details
    } else if (error.message) {
      msg = error.message
    }

    Dialog.create({
      title: 'Registration Failed',
      message: msg,
      color: 'negative',
      icon: 'error',
    })
  }
}
</script>
