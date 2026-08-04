//UserProfile.vue Parent Component
<template>
  <div class="user-profile-page">
    <div class="profile-container">
      <div class="row q-col-gutter-lg">
        <!-- Left Column (30%) -->
        <div class="col-12 col-md-4 col-lg-3">
          <q-card class="sidebar-card" flat bordered>
            <q-card-section>
              <div v-if="isLoadingUser" class="loading-state">
                <q-spinner-dots size="50px" color="primary" />
                <div class="loading-text">Loading user data...</div>
              </div>
              <div v-else class="user-profile-info">
                <div class="avatar-container">
                  <q-avatar size="120px" class="user-avatar">
                    <img
                      v-if="hasUserImage()"
                      :src="getUserAvatar()"
                      :alt="getFullName() + ' Photo'"
                      @error="handleImageError"
                    />
                    <q-icon v-else name="account_circle" size="120px" color="primary" />
                  </q-avatar>
                  <div class="online-indicator"></div>
                </div>
                <div class="user-details">
                  <div class="user-name">{{ getFullName() }}</div>
                  <div class="user-location">
                    <q-icon name="location_on" size="16px" class="q-mr-xs" />
                    {{ getUserLocation() }}
                  </div>
                </div>
              </div>
              <div v-if="!isLoadingUser" class="contact-info">
                <div class="position-info" v-if="currentUser?.postion">
                  <q-icon name="work" class="q-mr-xs" color="primary" />
                  {{ currentUser.postion }}
                </div>

                <div class="contact-item">
                  <q-icon name="email" color="primary" class="q-mr-sm" />
                  <span class="contact-label">Email:</span>
                  <span class="contact-value">{{
                    currentUser?.email || currentUser?.applicant_id?.email_address || 'Not provided'
                  }}</span>
                </div>
                <div class="contact-item" v-if="currentUser?.applicant_id?.contact_number">
                  <q-icon name="phone" color="primary" class="q-mr-sm" />
                  <span class="contact-label">Contact:</span>
                  <span class="contact-value">{{ currentUser.applicant_id.contact_number }}</span>
                </div>
              </div>
            </q-card-section>
            <!-- <q-separator class="q-my-md" /> -->
            <q-card-section class="menu-section">
              <!-- <div class="menu-title">Quick Actions</div>
              <q-list class="menu-list"> -->
              <!-- <q-item clickable class="menu-item">
                  <q-item-section avatar>
                    <q-icon name="notifications" color="primary" />
                  </q-item-section>
                  <q-item-section>Notifications</q-item-section>
                  <q-item-section side>
                    <q-badge color="red" floating>3</q-badge>
                  </q-item-section>
                </q-item>
                <q-item clickable class="menu-item">
                  <q-item-section avatar>
                    <q-icon name="settings" color="primary" />
                  </q-item-section>
                  <q-item-section>Settings</q-item-section>
                </q-item>
                <q-item clickable class="menu-item">
                  <q-item-section avatar>
                    <q-icon name="help" color="primary" />
                  </q-item-section>
                  <q-item-section>User Guide</q-item-section>
                </q-item>
                <q-item clickable class="menu-item">
                  <q-item-section avatar>
                    <q-icon name="help_outline" color="primary" />
                  </q-item-section>
                  <q-item-section>Help</q-item-section>
                </q-item> -->
              <q-separator class="q-my-sm" />
              <q-item clickable class="menu-item logout-item" @click="logout">
                <q-item-section avatar>
                  <q-icon name="logout" color="negative" />
                </q-item-section>
                <q-item-section>Logout</q-item-section>
              </q-item>
              <!-- </q-list> -->
            </q-card-section>
          </q-card>
        </div>

        <!-- Right Column (70%) -->
        <div class="col-12 col-md-8 col-lg-9">
          <q-card class="main-card" flat bordered>
            <!-- Summary View -->
            <template v-if="currentUser?.applicant_id?.is_fillouted && !editMode">
              <q-card-section class="summary-header">
                <div class="summary-title">
                  <q-icon name="summarize" size="24px" class="q-mr-sm" />
                  <span class="text-h5">Application Summary</span>
                </div>
                <q-btn
                  label="Edit Profile"
                  icon="edit"
                  color="primary"
                  unelevated
                  class="edit-btn"
                  @click="startEdit"
                />
              </q-card-section>

              <q-separator />

              <q-card-section>
                <SummaryForm :user="currentUser" :applicant-id="applicantDocumentId" />
              </q-card-section>
            </template>

            <!-- Form Tabs -->
            <template v-else>
              <q-card-section class="tabs-section">
                <q-tabs
                  v-model="activeTab"
                  class="custom-tabs"
                  align="left"
                  dense
                  :active-color="'primary'"
                  :inactive-color="'grey-6'"
                >
                  <q-tab
                    v-for="tab in tabs"
                    :key="tab.name"
                    :name="tab.name"
                    :label="tab.label"
                    class="custom-tab"
                    :class="{
                      'active-tab': activeTab === tab.name,
                      'disabled-tab': isTabDisabled(),
                    }"
                    :disable="isTabDisabled()"
                  />
                </q-tabs>
              </q-card-section>

              <q-separator />

              <q-card-section>
                <div v-if="activeTab === 'personal'">
                  <PersonalInformationForm
                    ref="personalFormRef"
                    @update-form="onPersonalFormUpdate"
                    @validity-change="isPersonalFormValid = $event"
                    @dirty-change="isPersonalFormDirty = $event"
                    @next-step="goToNextTab"
                    @previous-step="goToPreviousTab"
                  />
                </div>

                <div v-if="activeTab === 'eligibility'">
                  <EligibilityForm
                    :user="currentUser"
                    :applicant-id="applicantDocumentId"
                    :initial-eligibilities="eligibilityData"
                  />
                </div>

                <div v-if="activeTab === 'education'">
                  <EducationForm :user="currentUser" :applicantDocumentId="applicantDocumentId" />
                </div>

                <div v-if="activeTab === 'work'">
                  <WorkExperienceForm
                    :user="currentUser"
                    :applicantDocumentId="applicantDocumentId"
                  />
                </div>

                <div v-if="activeTab === 'trainings'">
                  <TrainingForm :user="currentUser" :applicantDocumentId="applicantDocumentId" />
                </div>

                <div v-if="activeTab === 'awards'">
                  <AwardsForm :user="currentUser" :applicantDocumentId="applicantDocumentId" />
                </div>

                <div v-if="activeTab === 'attachments'">
                  <AttachmentFile
                    :user="currentUser"
                    :applicantDocumentId="applicantDocumentId"
                    @file-uploaded="uploadedFileId = $event"
                    @file-removed="uploadedFileId = null"
                    @declaration-changed="declarationAgreed = $event"
                  />
                </div>
              </q-card-section>

              <q-card-section v-if="activeTab !== 'personal'" class="row justify-between">
                <q-btn
                  label="Previous"
                  icon="arrow_back"
                  :style="{ backgroundColor: '#262652', color: 'white' }"
                  :disable="activeTab === tabs[0].name"
                  @click="goToPreviousTab"
                />
                <q-btn
                  v-if="activeTab !== 'attachments'"
                  label="Next"
                  icon-right="arrow_forward"
                  :style="{ backgroundColor: '#262652', color: 'white' }"
                  @click="goToNextTab"
                />
                <q-btn
                  v-else
                  label="Submit"
                  icon-right="send"
                  :style="{ backgroundColor: '#262652', color: 'white' }"
                  :disable="!declarationAgreed"
                  @click="submitData"
                />
              </q-card-section>
            </template>
          </q-card>
        </div>
      </div>
    </div>

    <!-- Footer -->
    <MirdcFooter />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getCurrentUser, updateApplicantByDocumentId } from 'src/api/fetchUsers.js'
import { useQuasar, LocalStorage } from 'quasar'
import { useRouter } from 'vue-router'

import EligibilityForm from 'src/components/EligibilityForm.vue'
import MirdcFooter from 'src/components/MirdcFooter.vue'
import PersonalInformationForm from 'src/components/PersonalInformationForm.vue'
import EducationForm from 'src/components/EducationForm.vue'
import WorkExperienceForm from 'src/components/WorkExperienceForm.vue'
import TrainingForm from 'src/components/TrainingForm.vue'
import AwardsForm from 'src/components/AwardsForm.vue'
import AttachmentFile from 'src/components/AttachmentFile.vue'
import SummaryForm from 'src/components/SummaryForm.vue'

const $q = useQuasar()
const editMode = ref(false)
const router = useRouter()

function startEdit() {
  editMode.value = true
  activeTab.value = 'personal'
}
const logout = () => {
  LocalStorage.remove('user')
  LocalStorage.remove('token')

  router.push('/sign-in').then(() => {
    window.location.reload()
  })
}
function getFullName() {
  if (!currentUser.value) return 'Loading...'

  const applicant = currentUser.value.applicant_id
  if (applicant) {
    const firstName = applicant.first_name || ''
    const middleName = applicant.middle_name || ''
    const lastName = applicant.last_name || ''
    const extension = applicant.extension_name || ''

    return `${firstName} ${middleName} ${lastName} ${extension}`.trim().replace(/\s+/g, ' ')
  }

  const firstName = currentUser.value.first_name || ''
  const middleName = currentUser.value.middle_name || ''
  const lastName = currentUser.value.last_name || ''

  return (
    `${firstName} ${middleName} ${lastName}`.trim().replace(/\s+/g, ' ') ||
    currentUser.value.username ||
    'User'
  )
}

function getUserLocation() {
  if (!currentUser.value?.applicant_id) return 'Location not provided'

  const applicant = currentUser.value.applicant_id
  const city = applicant.city || ''
  const province = applicant.province || ''
  const country = applicant.country || ''
  const birthPlace = applicant.birth_place || applicant.place_of_birth || ''
  const presentAddress = applicant.present_address || ''

  if (city && province) {
    return `${city}, ${province}${country ? ', ' + country : ''}`
  } else if (birthPlace) {
    return birthPlace
  } else if (presentAddress) {
    return presentAddress
  }

  return 'Location not provided'
}

function hasUserImage() {
  return !!(currentUser.value?.avatar || currentUser.value?.applicant_id?.image_path)
}

function getUserAvatar() {
  if (currentUser.value?.avatar) {
    return currentUser.value.avatar
  }

  if (currentUser.value?.applicant_id?.image_path) {
    return currentUser.value.applicant_id.image_path
  }

  return null
}

function handleImageError() {
  if (currentUser.value?.avatar) {
    currentUser.value.avatar = null
  }
  if (currentUser.value?.applicant_id?.image_path) {
    currentUser.value.applicant_id.image_path = null
  }
}

const applicantDocumentId = ref(null)
const personalFormData = ref({})
const activeTab = ref('personal')
const personalFormRef = ref(null)
const isPersonalFormValid = ref(false)
const isPersonalFormDirty = ref(false)
const currentUser = ref(null)
const uploadedFileId = ref(null)
const declarationAgreed = ref(false)
const isLoadingUser = ref(true)

function formatToYMD(date) {
  if (!date || typeof date !== 'string' || isNaN(new Date(date))) return ''
  const d = new Date(date)
  return d.toISOString().split('T')[0]
}

function onPersonalFormUpdate(formData) {
  personalFormData.value = formData
}

onMounted(async () => {
  try {
    const myUser = await getCurrentUser(LocalStorage)

    if (myUser) {
      currentUser.value = myUser
      applicantDocumentId.value = myUser.applicant_id?.documentId || null
    } else {
      console.warn('⚠️ User not found')
      $q.notify({
        type: 'negative',
        message: 'Failed to load user data',
        position: 'top',
        timeout: 3000,
      })
    }
  } catch (error) {
    console.error('❌ Failed to load user data:', error)
    $q.notify({
      type: 'negative',
      message: 'Failed to load user data',
      position: 'top',
      timeout: 3000,
    })
  } finally {
    isLoadingUser.value = false
  }
})

async function goToNextTab() {
  if (activeTab.value === 'personal' && isPersonalFormDirty.value && applicantDocumentId.value) {
    try {
      const payload = mapFormToApplicantPayload(personalFormData.value)
      await updateApplicantByDocumentId(applicantDocumentId.value, payload)
    } catch (err) {
      console.error('🔥 Full error from Strapi:', JSON.stringify(err?.response?.data, null, 2))
    }
  }

  const currentIndex = tabs.findIndex((tab) => tab.name === activeTab.value)
  if (currentIndex < tabs.length - 1) {
    const nextTab = tabs[currentIndex + 1].name
    activeTab.value = nextTab
  }
}

function mapFormToApplicantPayload(form) {
  const payload = {
    respondent_to: form.respondentTo?.trim() || '',
    specify_referral: form.referralPerson?.trim() || '',
    last_name: form.lastName?.trim() || '',
    middle_name: form.middleName?.trim() || '',
    first_name: form.firstName?.trim() || '',
    extension_name: form.nameExtension?.trim() || '',
    civil_status: form.civilStatus || '',
    birth_date: formatToYMD(form.dateOfBirth),
    birth_place: form.placeOfBirth?.trim() || '',
    gender: form.sex || '',
    citizenship:
      form.citizenship
        ?.trim()
        ?.toLowerCase()
        .replace(/^\w/, (c) => c.toUpperCase()) || '',
    contact_number: form.contactPrimary?.trim() || '',
    contact_number_secondary: form.contactSecondary?.trim() || '',
    email_address: form.email?.trim() || '',
    present_address: form.presentAddress?.trim() || '',
    isPWD: form.pwdStatus === 'Yes',
    admin_case: form.administrativeOffense === 'Yes',
    admin_case_details: form.administrativeOffenseDetails?.trim() || '',
    ethnicity: form.ethnicity?.trim() || '',
    religion: form.religion?.trim() || '',
    crime_charge: form.criminallyCharged === 'Yes',
    character_reference: JSON.parse(JSON.stringify(form.references)),
  }

  if (form.criminallyCharged === 'Yes') {
    payload.crime_date = formatToYMD(form.criminalChargeDate)
    payload.crime_case_status = form.caseStatus?.trim() || ''
  }

  return payload
}

const tabs = [
  { name: 'personal', label: 'Personal Information' },
  { name: 'eligibility', label: 'Eligibility' },
  { name: 'education', label: 'Education' },
  { name: 'work', label: 'Work Experience' },
  { name: 'trainings', label: 'Trainings' },
  { name: 'awards', label: 'Awards' },
  { name: 'attachments', label: 'Attachments' },
]

function isTabDisabled() {
  if (currentUser.value?.applicant_id?.is_fillouted === true) {
    return false // All tabs are clickable
  }

  return true // All tabs are disabled for clicking
}

function goToPreviousTab() {
  const currentIndex = tabs.findIndex((tab) => tab.name === activeTab.value)
  if (currentIndex > 0) {
    const previousTab = tabs[currentIndex - 1].name
    // Always allow programmatic navigation via Previous button
    activeTab.value = previousTab
  }
}

async function submitData() {
  if (!declarationAgreed.value) {
    $q.notify({
      type: 'negative',
      message: 'Please confirm the declaration before submitting.',
      position: 'top',
      timeout: 3000,
    })
    return
  }

  try {
    if (!applicantDocumentId.value) {
      console.error('Missing applicantDocumentId')
      $q.notify({
        type: 'negative',
        message: 'Missing applicant information',
        position: 'top',
        timeout: 3000,
      })
      return
    }

    // Update applicant to mark as filled out
    await updateApplicantByDocumentId(applicantDocumentId.value, {
      is_fillouted: true,
    })
    $q.notify({
      type: 'positive',
      message: 'Application submitted successfully!',
      position: 'top',
      timeout: 2000, // show for 2s before refresh
    })

    // ⏳ Refresh after notification disappears
    setTimeout(() => {
      window.location.reload()
    }, 2000)
  } catch (err) {
    console.error('🔥 Failed to submit application:', err.response?.data || err)
    $q.notify({
      type: 'negative',
      message: 'Failed to submit application. Please try again.',
      position: 'top',
      timeout: 3000,
    })
  }
}
</script>

<style scoped>
/* Main Container */
.user-profile-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  padding: 24px;
}

.profile-container {
  max-width: 1500px;
  margin: 0 auto;
  width: 95%;
}

/* Sidebar Card */
.sidebar-card {
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  background: white;
  overflow: hidden;
}

.user-info-section {
  padding: 32px 24px;
}

.loading-state {
  text-align: center;
  padding: 40px 0;
}

.loading-text {
  margin-top: 16px;
  color: #666;
  font-size: 0.9rem;
}

.user-profile-info {
  text-align: center;
}

.avatar-container {
  position: relative;
  display: inline-block;
  margin-bottom: 20px;
}

.user-avatar {
  border: 4px solid #e8eaff;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}

.online-indicator {
  position: absolute;
  bottom: 8px;
  right: 8px;
  width: 20px;
  height: 20px;
  background: #4caf50;
  border: 3px solid white;
  border-radius: 50%;
}

.user-details {
  margin-bottom: 24px;
}

.user-name {
  font-size: 1.3rem;
  font-weight: 600;
  color: #2d3748;
  margin-bottom: 8px;
}

.user-location {
  color: #718096;
  font-size: 0.9rem;
  display: flex;
  align-items: center;
  justify-content: center;
}

.contact-info {
  text-align: left;
  background: #f8f9ff;
  padding: 20px;
  border-radius: 12px;
  margin-top: 20px;
}

.position-info {
  display: flex;
  align-items: center;
  color: #4a5568;
  font-weight: 500;
  margin-bottom: 16px;
  padding: 8px 0;
}

.contact-item {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
  padding: 8px 0;
}

.contact-label {
  font-weight: 500;
  color: #4a5568;
  margin-right: 8px;
  min-width: 60px;
}

.contact-value {
  color: #2d3748;
  flex: 1;
  word-break: break-word;
}

/* Menu Section */
.menu-section {
  padding: 0 24px 24px;
}

.menu-title {
  font-size: 0.9rem;
  font-weight: 600;
  color: #4a5568;
  margin-bottom: 16px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.menu-list {
  padding: 0;
}

.menu-item {
  border-radius: 8px;
  margin-bottom: 4px;
  transition: all 0.2s ease;
}

.menu-item:hover {
  background: #f7fafc;
  transform: translateX(4px);
}

.logout-item:hover {
  background: #fed7d7;
  color: #e53e3e;
}

/* Main Card */
.main-card {
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  background: white;
  overflow: hidden;
}

.summary-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 32px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.summary-title {
  display: flex;
  align-items: center;
  color: white;
  font-weight: 600;
}

.edit-btn {
  border-radius: 8px;
  padding: 12px 24px;
  font-weight: 500;
  background: rgba(255, 255, 255, 0.2) !important;
  border: 2px solid rgba(255, 255, 255, 0.3);
  color: white !important;
  backdrop-filter: blur(10px);
  transition: all 0.3s ease;
}

.edit-btn:hover {
  background: rgba(255, 255, 255, 0.3) !important;
  border-color: rgba(255, 255, 255, 0.5);
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.2);
}

/* Tabs Section */
.tabs-section {
  padding: 24px 32px 0;
  background: linear-gradient(135deg, #f8f9ff 0%, #e8eaff 100%);
}

.custom-tabs {
  background: transparent;
}

.custom-tab {
  border-radius: 12px 12px 0 0;
  margin: 0 4px;
  padding: 12px 20px;
  transition: all 0.3s ease;
  background: rgba(255, 255, 255, 0.7);
  color: #4a5568;
  font-weight: 500;
  border: 1px solid rgba(102, 126, 234, 0.2);
}

.custom-tab:hover {
  background: rgba(255, 255, 255, 0.9);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.15);
}

.active-tab {
  background: white !important;
  color: #667eea !important;
  box-shadow: 0 -2px 8px rgba(102, 126, 234, 0.2);
  border-color: #667eea !important;
}

.disabled-tab {
  opacity: 0.5 !important;
  cursor: not-allowed !important;
  background: #f5f5f5 !important;
  color: #9e9e9e !important;
  border-color: #e0e0e0 !important;
}

.disabled-tab:hover {
  background: #f5f5f5 !important;
  transform: none !important;
  box-shadow: none !important;
}

.active-tab.disabled-tab {
  background: #667eea !important;
  color: white !important;
  border-color: #667eea !important;
  box-shadow: 0 -2px 8px rgba(102, 126, 234, 0.3) !important;
  opacity: 1 !important;
}

.active-tab.disabled-tab:hover {
  background: #667eea !important;
  color: white !important;
  transform: none !important;
  box-shadow: 0 -2px 8px rgba(102, 126, 234, 0.3) !important;
}

/* Responsive Design */
@media (max-width: 1024px) {
  .profile-container {
    width: 100%;
  }

  .tabs-section {
    padding: 16px 16px 0;
  }

  .custom-tab {
    font-size: 0.85rem;
    padding: 10px 16px;
  }
}

@media (max-width: 768px) {
  .user-profile-page {
    padding: 12px;
  }

  .user-avatar {
    width: 100px !important;
    height: 100px !important;
  }

  .sidebar-card {
    margin-bottom: 20px;
  }

  .contact-value {
    font-size: 0.85rem;
  }

  .user-name {
    font-size: 1.1rem;
  }

  .summary-header {
    padding: 20px;
    flex-direction: column;
    gap: 12px;
  }

  .summary-title {
    justify-content: center;
  }

  .edit-btn {
    width: 100%;
  }

  .tabs-section {
    padding: 12px 8px 0;
  }

  .custom-tab {
    font-size: 0.75rem;
    padding: 8px 12px;
    margin: 0 2px;
  }

  .q-card__section {
    padding: 16px;
  }
}

@media (max-width: 600px) {
  .user-profile-page {
    padding: 8px;
  }

  .profile-container {
    padding: 0;
  }

  .user-avatar {
    width: 80px !important;
    height: 80px !important;
  }

  .user-name {
    font-size: 1rem;
  }

  .contact-info {
    padding: 16px;
  }

  .contact-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
  }

  .summary-header {
    padding: 16px;
  }

  .summary-title .text-h5 {
    font-size: 1.25rem;
  }

  .custom-tab {
    font-size: 0.7rem;
    padding: 6px 8px;
  }
}

/* Animation */
@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.sidebar-card,
.main-card {
  animation: fadeInUp 0.6s ease-out;
}

.main-card {
  animation-delay: 0.1s;
}
</style>
