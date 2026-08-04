//PersonalInformationForm.vue
<template>
  <q-form ref="formRef" class="personal-info-form">
    <div class="form-header q-mb-xl">
      <div class="text-h4 text-primary text-center q-mb-sm">Personal Information</div>
      <div class="text-subtitle1 text-grey-7 text-center">
        Please fill out all required fields to complete your application
      </div>
      <q-linear-progress :value="formProgress" color="primary" class="q-mt-md" rounded size="8px" />
      <div class="text-caption text-center q-mt-xs text-grey-6">
        {{ Math.round(formProgress * 100) }}% Complete
      </div>
    </div>

    <q-banner
      v-if="showErrorSummary && errorFields.length > 0"
      class="bg-negative text-white q-mb-lg"
      rounded
    >
      <template v-slot:avatar>
        <q-icon name="warning" />
      </template>
      <div class="text-weight-medium">Please fix the following errors:</div>
      <ul class="q-mt-sm q-mb-none">
        <li v-for="error in errorFields" :key="error">{{ error }}</li>
      </ul>
    </q-banner>

    <q-card class="form-section q-mb-lg" flat bordered>
      <q-card-section>
        <div class="section-header">
          <q-icon name="person" size="24px" color="primary" class="q-mr-sm" />
          <span class="text-h6 text-primary">Identity Information</span>
        </div>
        <q-separator class="q-my-md" />

        <div class="row q-col-gutter-md">
          <div class="col-12 col-md-6 col-lg-4">
            <q-select
              outlined
              label="How did you hear about us?"
              v-model="form.respondentTo"
              :options="respondentOptions"
              :rules="[requiredRule('respondentTo')]"
              @blur="touched.respondentTo = true"
              clearable
              hint="Select how you found this opportunity"
            >
              <template v-slot:prepend>
                <q-icon name="campaign" />
              </template>
            </q-select>
          </div>

          <div class="col-12 col-md-6 col-lg-4" v-if="form.respondentTo === 'Referral'">
            <q-input
              outlined
              label="Name of Referral Person"
              v-model="form.referralPerson"
              :rules="[requiredRule('referralPerson')]"
              @blur="touched.referralPerson = true"
              clearable
            >
              <template v-slot:prepend>
                <q-icon name="person_add" />
              </template>
            </q-input>
          </div>
        </div>

        <div class="row q-col-gutter-md q-mt-md">
          <div class="col-12 col-md-6 col-lg-4">
            <q-input
              outlined
              label="Last Name"
              v-model="form.lastName"
              :rules="[requiredRule('lastName'), nameRule]"
              @blur="touched.lastName = true"
              clearable
            >
              <template v-slot:prepend>
                <q-icon name="badge" />
              </template>
            </q-input>
          </div>

          <div class="col-12 col-md-6 col-lg-4">
            <q-input
              outlined
              label="First Name"
              v-model="form.firstName"
              :rules="[requiredRule('firstName'), nameRule]"
              @blur="touched.firstName = true"
              clearable
            >
              <template v-slot:prepend>
                <q-icon name="badge" />
              </template>
            </q-input>
          </div>

          <div class="col-12 col-md-6 col-lg-4">
            <q-input
              outlined
              label="Middle Name"
              v-model="form.middleName"
              :rules="[nameRule]"
              clearable
              hint="Optional"
            >
              <template v-slot:prepend>
                <q-icon name="badge" />
              </template>
            </q-input>
          </div>

          <div class="col-12 col-md-6 col-lg-4">
            <q-input
              outlined
              label="Name Extension"
              v-model="form.nameExtension"
              clearable
              hint="Jr., Sr., III, etc. (Optional)"
            >
              <template v-slot:prepend>
                <q-icon name="badge" />
              </template>
            </q-input>
          </div>

          <div class="col-12 col-md-6 col-lg-4">
            <q-select
              outlined
              label="Civil Status"
              v-model="form.civilStatus"
              :options="civilStatusOptions"
              :rules="[requiredRule('civilStatus')]"
              @blur="touched.civilStatus = true"
              clearable
            >
              <template v-slot:prepend>
                <q-icon name="favorite" />
              </template>
            </q-select>
          </div>

          <div class="col-12 col-md-6 col-lg-4">
            <q-input
              outlined
              label="Date of Birth"
              v-model="form.dateOfBirth"
              :rules="[requiredRule('dateOfBirth'), dateOfBirthRule]"
              @blur="touched.dateOfBirth = true"
              readonly
              @click="showDatePicker = true"
            >
              <template v-slot:prepend>
                <q-icon name="cake" />
              </template>
              <template v-slot:append>
                <q-icon name="event" class="cursor-pointer" @click="showDatePicker = true" />
              </template>
            </q-input>
          </div>

          <div class="col-12 col-md-6 col-lg-4">
            <q-input
              outlined
              label="Place of Birth"
              v-model="form.placeOfBirth"
              :rules="[requiredRule('placeOfBirth')]"
              @blur="touched.placeOfBirth = true"
              clearable
            >
              <template v-slot:prepend>
                <q-icon name="place" />
              </template>
            </q-input>
          </div>

          <div class="col-12 col-md-6 col-lg-4">
            <q-select
              outlined
              label="Sex"
              v-model="form.sex"
              :options="sexOptions"
              :rules="[requiredRule('sex')]"
              @blur="touched.sex = true"
              clearable
            >
              <template v-slot:prepend>
                <q-icon name="wc" />
              </template>
            </q-select>
          </div>
        </div>
      </q-card-section>
    </q-card>

    <q-card class="form-section q-mb-lg" flat bordered>
      <q-card-section>
        <div class="section-header">
          <q-icon name="contact_phone" size="24px" color="primary" class="q-mr-sm" />
          <span class="text-h6 text-primary">Contact Information</span>
        </div>
        <q-separator class="q-my-md" />

        <div class="row q-col-gutter-md">
          <div class="col-12 col-md-6 col-lg-4">
            <q-input
              outlined
              label="Citizenship"
              v-model="form.citizenship"
              :rules="[requiredRule('citizenship')]"
              @blur="touched.citizenship = true"
              clearable
            >
              <template v-slot:prepend>
                <q-icon name="flag" />
              </template>
            </q-input>
          </div>

          <div class="col-12 col-md-6 col-lg-4">
            <q-input outlined label="Religion" v-model="form.religion" clearable hint="Optional">
              <template v-slot:prepend>
                <q-icon name="church" />
              </template>
            </q-input>
          </div>

          <div class="col-12 col-md-6 col-lg-4">
            <q-input
              outlined
              label="Primary Contact Number"
              v-model="form.contactPrimary"
              type="tel"
              fill-mask
              :rules="form.contactPrimary ? [requiredRule('contactPrimary')] : []"
              @blur="touched.contactPrimary = true"
              clearable
              hint="Format: 09XXXXXXXXX"
            >
              <template v-slot:prepend>
                <q-icon name="phone" />
              </template>
            </q-input>
          </div>

          <div class="col-12 col-md-6 col-lg-4">
            <q-input
              outlined
              label="Secondary Contact Number"
              v-model="form.contactSecondary"
              type="tel"
              fill-mask
              :rules="[phoneRule('contactSecondary', false)]"
              @blur="touched.contactSecondary = true"
              clearable
              hint="Optional - Format: 09XXXXXXXXX"
            >
              <template v-slot:prepend>
                <q-icon name="phone" />
              </template>
            </q-input>
          </div>

          <div class="col-12 col-md-6 col-lg-4">
            <q-input
              outlined
              label="Email Address"
              type="email"
              v-model="form.email"
              :rules="[requiredRule('email'), emailRule]"
              @blur="touched.email = true"
              clearable
              autocomplete="email"
              hint="We'll use this for important updates"
            >
              <template v-slot:prepend>
                <q-icon name="email" />
              </template>
            </q-input>
          </div>

          <div class="col-12 col-md-8">
            <q-input
              outlined
              label="Present Address"
              v-model="form.presentAddress"
              :rules="[requiredRule('presentAddress')]"
              @blur="touched.presentAddress = true"
              clearable
              type="textarea"
              rows="2"
            >
              <template v-slot:prepend>
                <q-icon name="home" />
              </template>
            </q-input>
          </div>

          <div class="col-12 col-md-6 col-lg-4">
            <q-select
              outlined
              label="PWD Status"
              v-model="form.pwdStatus"
              :options="yesNoOptions"
              :rules="[requiredRule('pwdStatus')]"
              @blur="touched.pwdStatus = true"
              clearable
              hint="Person with Disability"
            >
              <template v-slot:prepend>
                <q-icon name="accessible" />
              </template>
            </q-select>
          </div>

          <div class="col-12 col-md-6 col-lg-4">
            <q-input
              outlined
              label="Ethnicity/Indigenous Group"
              v-model="form.ethnicity"
              clearable
              hint="Optional"
            >
              <template v-slot:prepend>
                <q-icon name="groups" />
              </template>
            </q-input>
          </div>
        </div>
      </q-card-section>
    </q-card>

    <q-card class="form-section q-mb-lg" flat bordered>
      <q-card-section>
        <div class="section-header">
          <q-icon name="gavel" size="24px" color="primary" class="q-mr-sm" />
          <span class="text-h6 text-primary">Legal Information</span>
        </div>
        <q-separator class="q-my-md" />

        <div class="row q-col-gutter-md">
          <div class="col-12 col-md-6">
            <q-select
              outlined
              label="Administrative Offense"
              v-model="form.administrativeOffense"
              :options="yesNoOptions"
              :rules="[requiredRule('administrativeOffense')]"
              @blur="touched.administrativeOffense = true"
              clearable
              hint="Have you ever been found guilty of any administrative offense?"
            >
              <template v-slot:prepend>
                <q-icon name="report_problem" />
              </template>
            </q-select>
          </div>

          <div class="col-12" v-if="form.administrativeOffense === 'Yes'">
            <q-input
              outlined
              label="Administrative Offense Details"
              v-model="form.administrativeOffenseDetails"
              :rules="[requiredRule('administrativeOffenseDetails')]"
              @blur="touched.administrativeOffenseDetails = true"
              clearable
              type="textarea"
              rows="3"
              hint="Please provide details about the administrative offense"
            >
              <template v-slot:prepend>
                <q-icon name="description" />
              </template>
            </q-input>
          </div>

          <div class="col-12 col-md-6">
            <q-select
              outlined
              label="Criminal Charges"
              v-model="form.criminallyCharged"
              :options="yesNoOptions"
              :rules="[requiredRule('criminallyCharged')]"
              @blur="touched.criminallyCharged = true"
              clearable
              hint="Have you been criminally charged before any court?"
            >
              <template v-slot:prepend>
                <q-icon name="security" />
              </template>
            </q-select>
          </div>

          <div class="col-12 col-md-6" v-if="form.criminallyCharged === 'Yes'">
            <q-input
              outlined
              label="Criminal Charge Date"
              v-model="form.criminalChargeDate"
              :rules="[requiredRule('criminalChargeDate')]"
              @blur="touched.criminalChargeDate = true"
              readonly
              @click="showCriminalDatePicker = true"
            >
              <template v-slot:prepend>
                <q-icon name="event" />
              </template>
              <template v-slot:append>
                <q-icon
                  name="event"
                  class="cursor-pointer"
                  @click="showCriminalDatePicker = true"
                />
              </template>
            </q-input>
          </div>

          <div class="col-12" v-if="form.criminallyCharged === 'Yes'">
            <q-input
              outlined
              label="Case Status"
              v-model="form.caseStatus"
              :rules="[requiredRule('caseStatus')]"
              @blur="touched.caseStatus = true"
              clearable
              hint="e.g., Pending, Dismissed, Convicted, etc."
            >
              <template v-slot:prepend>
                <q-icon name="assignment" />
              </template>
            </q-input>
          </div>
        </div>
      </q-card-section>
    </q-card>

    <q-card class="form-section q-mb-lg" flat bordered>
      <q-card-section>
        <div class="section-header">
          <q-icon name="people" size="24px" color="primary" class="q-mr-sm" />
          <span class="text-h6 text-primary">Character References</span>
          <q-space />
          <q-chip
            :color="form.references.length >= 2 ? 'positive' : 'warning'"
            text-color="white"
            size="sm"
          >
            {{ form.references.length }}/{{
              form.references.length >= 2 ? form.references.length : '2'
            }}
            Required
          </q-chip>
        </div>
        <q-separator class="q-my-md" />

        <div class="text-body2 text-grey-7 q-mb-md">
          Please provide at least 2 character references who can vouch for your character and work
          ethic.
        </div>

        <q-list>
          <q-expansion-item
            v-for="(reference, idx) in form.references"
            :key="idx"
            :label="`Reference ${idx + 1}`"
            :caption="getReferenceCaption(reference)"
            :header-class="getReferenceHeaderClass(reference)"
            :default-opened="idx < 2"
            class="q-mb-md reference-item"
          >
            <template v-slot:header>
              <q-item-section avatar>
                <q-avatar
                  :color="isReferenceComplete(reference) ? 'positive' : 'grey-5'"
                  text-color="white"
                  size="32px"
                >
                  <q-icon :name="isReferenceComplete(reference) ? 'check' : 'person'" />
                </q-avatar>
              </q-item-section>
              <q-item-section>
                <q-item-label class="text-weight-medium">
                  {{ reference.name || `Reference ${idx + 1}` }}
                </q-item-label>
                <q-item-label caption>
                  {{ getReferenceCaption(reference) }}
                </q-item-label>
              </q-item-section>
              <q-item-section side v-if="form.references.length > 2 && idx >= 2">
                <q-btn
                  flat
                  round
                  color="negative"
                  icon="delete"
                  size="sm"
                  @click.stop="removeReference(idx)"
                />
              </q-item-section>
            </template>

            <q-card flat class="reference-card">
              <q-card-section>
                <div class="row q-col-gutter-md">
                  <div class="col-12 col-md-6">
                    <q-input
                      outlined
                      label="Full Name"
                      v-model="reference.name"
                      :rules="[requiredReference(reference.name)]"
                      clearable
                    >
                      <template v-slot:prepend>
                        <q-icon name="person" />
                      </template>
                    </q-input>
                  </div>

                  <div class="col-12 col-md-6">
                    <q-input
                      outlined
                      label="Job Title"
                      v-model="reference.title"
                      :rules="[requiredReference(reference.title)]"
                      clearable
                    >
                      <template v-slot:prepend>
                        <q-icon name="work" />
                      </template>
                    </q-input>
                  </div>

                  <div class="col-12 col-md-6">
                    <q-input
                      outlined
                      label="Company Name"
                      v-model="reference.company"
                      :rules="[requiredReference(reference.company)]"
                      clearable
                    >
                      <template v-slot:prepend>
                        <q-icon name="business" />
                      </template>
                    </q-input>
                  </div>

                  <div class="col-12 col-md-6">
                    <q-input
                      outlined
                      label="Company Address"
                      v-model="reference.companyAddress"
                      :rules="[requiredReference(reference.companyAddress)]"
                      clearable
                    >
                      <template v-slot:prepend>
                        <q-icon name="location_on" />
                      </template>
                    </q-input>
                  </div>

                  <div class="col-12 col-md-6">
                    <q-input
                      outlined
                      label="Email Address"
                      type="email"
                      v-model="reference.email"
                      :rules="[requiredReference(reference.email), validEmail]"
                      clearable
                    >
                      <template v-slot:prepend>
                        <q-icon name="email" />
                      </template>
                    </q-input>
                  </div>

                  <div class="col-12 col-md-6">
                    <q-input
                      outlined
                      label="Contact Number"
                      v-model="reference.contact"
                      type="tel"
                      fill-mask
                      :rules="[
                        requiredReference(reference.contact),
                        (val) => /^09\d{9}$/.test(val) || 'Use format: 09XXXXXXXXX',
                      ]"
                      clearable
                    >
                      <template v-slot:prepend>
                        <q-icon name="phone" />
                      </template>
                    </q-input>
                  </div>
                </div>
              </q-card-section>
            </q-card>
          </q-expansion-item>
        </q-list>

        <div class="text-center q-mt-md">
          <q-btn
            outline
            color="primary"
            icon="add"
            label="Add Another Reference"
            @click="addReference"
            :disable="form.references.length >= 5"
          />
          <div class="text-caption text-grey-6 q-mt-xs" v-if="form.references.length >= 5">
            Maximum 5 references allowed
          </div>
        </div>
      </q-card-section>
    </q-card>

    <div class="action-bar">
      <div class="row q-col-gutter-md items-center">
        <div class="col-12 col-md-6"></div>
        <div class="col-12 col-md-6 text-right">
          <div class="navigation-buttons">
            <q-btn
              label="Next"
              icon-right="arrow_forward"
              :style="{ backgroundColor: '#262652', color: 'white' }"
              :disable="!isFormValid"
              @click="goToNext"
            />
          </div>
        </div>
      </div>
    </div>

    <q-dialog v-model="showDatePicker">
      <q-date v-model="form.dateOfBirth" :options="dateOptions" mask="YYYY-MM-DD" color="primary">
        <div class="row items-center justify-end">
          <q-btn v-close-popup label="Cancel" color="primary" flat />
          <q-btn v-close-popup label="OK" color="primary" flat />
        </div>
      </q-date>
    </q-dialog>

    <q-dialog v-model="showCriminalDatePicker">
      <q-date v-model="form.criminalChargeDate" mask="YYYY-MM-DD" color="primary">
        <div class="row items-center justify-end">
          <q-btn v-close-popup label="Cancel" color="primary" flat />
          <q-btn v-close-popup label="OK" color="primary" flat />
        </div>
      </q-date>
    </q-dialog>
  </q-form>
</template>

<script setup>
import { reactive, computed, onMounted, watch, shallowRef, ref } from 'vue'
import { getCurrentUser } from 'src/api/fetchUsers.js'
import { LocalStorage } from 'quasar'

const emit = defineEmits([
  'update-form',
  'validity-change',
  'dirty-change',
  'next-step',
  'previous-step',
])

const formRef = ref(null)
const showDatePicker = ref(false)
const showCriminalDatePicker = ref(false)
const showErrorSummary = ref(false)
const touched = reactive({})

const respondentOptions = ['Walk-in', 'Jobstreet Posting', 'Website', 'Referral']
const civilStatusOptions = ['Single', 'Married', 'Widowed', 'Separated', 'Divorced']
const sexOptions = ['Male', 'Female']
const yesNoOptions = ['Yes', 'No']

const dateOptions = (date) => {
  const today = new Date()
  const selectedDate = new Date(date)
  return selectedDate <= today && selectedDate.getFullYear() >= 1900
}

const requiredRule = (field) => (val) => (touched[field] && !val ? 'This field is required' : true)

const nameRule = (val) => {
  if (!val) return true
  return /^[A-Za-z\s\-']+$/.test(val) || 'Only letters, spaces, hyphen, and apostrophe allowed'
}

const phoneRule =
  (field, required = true) =>
  (val) => {
    if (!touched[field]) return true
    if (!val || val.length === 0) return required ? 'This field is required' : true
    const re = /^09\d{9}$/
    return re.test(val) || 'Use format: 09XXXXXXXXX'
  }

const dateOfBirthRule = (val) => {
  if (!val) return true
  const today = new Date()
  const sel = new Date(val)
  if (sel > today) return 'Date cannot be in the future'
  const year = sel.getFullYear()
  if (year < 1900) return 'Please enter a valid year (>= 1900)'
  return true
}

const emailRule = (val) => {
  if (!touched.email) return true
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(val) ? true : 'Invalid email address'
}

const validEmail = (val) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return val && !emailRegex.test(val) ? 'Invalid email address' : true
}

const requiredReference = (val) => (!val ? 'This field is required' : true)


const form = reactive({
  respondentTo: '',
  referralPerson: '',
  lastName: '',
  middleName: '',
  firstName: '',
  nameExtension: '',
  civilStatus: '',
  dateOfBirth: '',
  placeOfBirth: '',
  sex: '',
  citizenship: '',
  contactPrimary: '',
  contactSecondary: '',
  email: '',
  presentAddress: '',
  pwdStatus: '',
  administrativeOffense: '',
  administrativeOffenseDetails: '',
  ethnicity: '',
  religion: '',
  criminallyCharged: '',
  criminalChargeDate: '',
  caseStatus: '',
  references: [
    { name: '', title: '', company: '', companyAddress: '', email: '', contact: '' },
    { name: '', title: '', company: '', companyAddress: '', email: '', contact: '' },
  ],
})

const formProgress = computed(() => {
  const requiredFields = [
    'respondentTo',
    'lastName',
    'firstName',
    'civilStatus',
    'dateOfBirth',
    'placeOfBirth',
    'sex',
    'citizenship',
    'contactPrimary',
    'email',
    'presentAddress',
    'pwdStatus',
    'administrativeOffense',
    'criminallyCharged',
  ]

  let filledFields = 0
  let totalFields = requiredFields.length

  // Count basic required fields
  requiredFields.forEach((field) => {
    if (form[field]) filledFields++
  })

  // Add conditional fields
  if (form.respondentTo === 'Referral') {
    totalFields++
    if (form.referralPerson) filledFields++
  }

  if (form.administrativeOffense === 'Yes') {
    totalFields++
    if (form.administrativeOffenseDetails) filledFields++
  }

  if (form.criminallyCharged === 'Yes') {
    totalFields += 2
    if (form.criminalChargeDate) filledFields++
    if (form.caseStatus) filledFields++
  }

  // Count references (minimum 2 required)
  const completeReferences = form.references.filter(
    (ref) => ref.name && ref.title && ref.company && ref.companyAddress && ref.email && ref.contact,
  ).length

  totalFields += 2 // minimum 2 references
  filledFields += Math.min(completeReferences, 2)

  return Math.min(filledFields / totalFields, 1)
})

const errorFields = computed(() => {
  const errors = []
  const requiredFields = [
    { field: 'respondentTo', label: 'How did you hear about us' },
    { field: 'lastName', label: 'Last Name' },
    { field: 'firstName', label: 'First Name' },
    { field: 'civilStatus', label: 'Civil Status' },
    { field: 'dateOfBirth', label: 'Date of Birth' },
    { field: 'placeOfBirth', label: 'Place of Birth' },
    { field: 'sex', label: 'Sex' },
    { field: 'citizenship', label: 'Citizenship' },
    { field: 'contactPrimary', label: 'Primary Contact Number' },
    { field: 'email', label: 'Email Address' },
    { field: 'presentAddress', label: 'Present Address' },
    { field: 'pwdStatus', label: 'PWD Status' },
    { field: 'administrativeOffense', label: 'Administrative Offense' },
    { field: 'criminallyCharged', label: 'Criminal Charges' },
  ]

  requiredFields.forEach(({ field, label }) => {
    if (!form[field]) errors.push(label)
  })

  if (form.respondentTo === 'Referral' && !form.referralPerson) {
    errors.push('Referral Person Name')
  }

  if (form.administrativeOffense === 'Yes' && !form.administrativeOffenseDetails) {
    errors.push('Administrative Offense Details')
  }

  if (form.criminallyCharged === 'Yes') {
    if (!form.criminalChargeDate) errors.push('Criminal Charge Date')
    if (!form.caseStatus) errors.push('Case Status')
  }

  const completeReferences = form.references.filter(
    (ref) => ref.name && ref.title && ref.company && ref.companyAddress && ref.email && ref.contact,
  ).length

  if (completeReferences < 2) {
    errors.push(`Character References (${completeReferences}/2 complete)`)
  }

  return errors
})

const isFormValid = computed(() => errorFields.value.length === 0)

const isReferenceComplete = (reference) => {
  return (
    reference.name &&
    reference.title &&
    reference.company &&
    reference.companyAddress &&
    reference.email &&
    reference.contact
  )
}

const getReferenceCaption = (reference) => {
  if (isReferenceComplete(reference)) {
    return `${reference.title} at ${reference.company}`
  }
  return 'Incomplete - please fill all fields'
}

const getReferenceHeaderClass = (reference) => {
  return isReferenceComplete(reference) ? 'text-positive' : 'text-negative'
}

function addReference() {
  if (form.references.length < 5) {
    form.references.push({
      name: '',
      title: '',
      company: '',
      companyAddress: '',
      email: '',
      contact: '',
    })
  }
}

function removeReference(idx) {
  if (form.references.length > 2 && idx >= 2) {
    form.references.splice(idx, 1)
  }
}

function goToNext() {
  if (isFormValid.value) {
    emit('next-step')
  } else {
    showErrorSummary.value = true
    // Scroll to top to show error summary
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

onMounted(() => {
  // Load from draft first
  const savedDraft = LocalStorage.getItem('personalInfoDraft')
  if (savedDraft) {
    Object.assign(form, savedDraft)
  }

  // Then try to load from user data
  getCurrentUser(LocalStorage).then((myUser) => {
    if (myUser?.applicant_id && !savedDraft) {
      fillFormFromApplicant(myUser.applicant_id)
    }
  })
})

function fillFormFromApplicant(applicant) {
  if (!applicant) return
  Object.assign(form, {
    respondentTo: applicant.respondent_to || '',
    referralPerson: applicant.specify_referral || '',
    lastName: applicant.last_name || '',
    middleName: applicant.middle_name || '',
    firstName: applicant.first_name || '',
    nameExtension: applicant.extension_name || '',
    civilStatus: applicant.civil_status || '',
    dateOfBirth: applicant.birth_date || '',
    placeOfBirth: applicant.birth_place || '',
    sex: applicant.gender || '',
    citizenship: applicant.citizenship || '',
    contactPrimary: applicant.contact_number || '',
    contactSecondary: applicant.contact_number_secondary || '',
    email: applicant.email_address || '',
    presentAddress: applicant.present_address || '',
    pwdStatus: applicant.isPWD === true ? 'Yes' : applicant.isPWD === false ? 'No' : '',
    ethnicity: applicant.ethnicity || '',
    religion: applicant.religion || '',
    administrativeOffense:
      applicant.admin_case === true ? 'Yes' : applicant.admin_case === false ? 'No' : '',
    administrativeOffenseDetails: applicant.admin_case_details || '',
    criminallyCharged:
      applicant.crime_charge === true ? 'Yes' : applicant.crime_charge === false ? 'No' : '',
    criminalChargeDate: applicant.crime_date || '',
    caseStatus: applicant.crime_case_status || '',
  })

  if (Array.isArray(applicant.character_reference)) {
    form.references = [...applicant.character_reference]
  }

  // After loading data, reset initial form
  initialForm.value = JSON.stringify(form)
}

const initialForm = shallowRef(JSON.stringify(form))

watch(isFormValid, (val) => emit('validity-change', val))

watch(
  form,
  (newVal) => {
    const current = JSON.stringify(newVal)
    const isDirty = current !== initialForm.value
    emit('update-form', { ...form })
    emit('validity-change', isFormValid.value)
    emit('dirty-change', isDirty)
  },
  { deep: true },
)
</script>

<style scoped>
.personal-info-form {
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px;
}

.form-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 2rem;
  border-radius: 12px;
  margin-bottom: 2rem;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
}

.form-header .text-h4 {
  color: white !important;
}

.form-header .text-subtitle1 {
  color: rgba(255, 255, 255, 0.9) !important;
}

.form-header .text-caption {
  color: rgba(255, 255, 255, 0.8) !important;
}

.form-section {
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
}

.form-section:hover {
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.12);
}

.section-header {
  display: flex;
  align-items: center;
  margin-bottom: 1rem;
}

.reference-item {
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  background: #fafafa;
  transition: all 0.3s ease;
}

.reference-item:hover {
  border-color: #1976d2;
  background: #f5f5f5;
}

.reference-card {
  background: white;
  border-radius: 8px;
  margin-top: 8px;
}

.action-bar {
  position: sticky;
  bottom: 0;
  background: white;
  border-top: 1px solid #e0e0e0;
  padding: 16px 24px;
  margin: 24px -24px -24px -24px;
  border-radius: 0 0 12px 12px;
  box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.1);
}

.navigation-buttons {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
}

.q-input,
.q-select {
  margin-bottom: 16px;
}

.q-input .q-field__prepend,
.q-select .q-field__prepend {
  color: #1976d2;
}

.q-expansion-item__header {
  padding: 12px 16px;
}

.q-linear-progress {
  border-radius: 4px;
}

/* Responsive Styles */
@media (max-width: 1024px) {
  .text-h4 {
    font-size: 1.75rem;
  }

  .section-header .text-h6 {
    font-size: 1.1rem;
  }
}

@media (max-width: 768px) {
  .personal-info-form {
    padding: 12px;
  }

  .text-h4 {
    font-size: 1.5rem;
  }

  .text-subtitle1 {
    font-size: 0.9rem;
  }

  .section-header .text-h6 {
    font-size: 1rem;
  }

  .action-bar {
    margin: 16px -16px -16px -16px;
    padding: 16px;
  }

  .action-bar .row {
    flex-direction: column;
    gap: 12px;
  }

  .action-bar .text-right {
    text-align: center !important;
  }

  .navigation-buttons {
    justify-content: center;
    width: 100%;
  }

  .q-field__label {
    font-size: 0.9rem;
  }
}

@media (max-width: 600px) {
  .personal-info-form {
    padding: 8px;
  }

  .text-h4 {
    font-size: 1.25rem;
  }

  .form-header {
    margin-bottom: 24px !important;
  }

  .section-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }

  .q-card {
    margin-bottom: 16px !important;
  }

  .q-btn {
    width: 100%;
  }
}
</style>
