<template>
  <q-page class="q-pa-md" style="font-family: 'Inter', sans-serif">
    <q-layout view="hHh lpR fFf">
      <q-page-container>
        <!-- Loading State -->
        <div v-if="loading" class="row justify-center q-mt-xl">
          <q-spinner-dots size="50px" color="primary" />
          <div class="q-ml-md text-h6">Loading your applications...</div>
        </div>

        <!-- No Applications State -->
        <div v-else-if="appliedJobs.length === 0" class="row justify-center q-mt-xl">
          <q-card class="q-pa-xl text-center" style="max-width: 500px">
            <q-icon name="work_off" size="80px" color="grey-5" class="q-mb-md" />
            <div class="text-h5 q-mb-md">No Applications Yet</div>
            <div class="text-body1 text-grey-7 q-mb-lg">
              You haven't applied for any positions yet. Browse available job postings to get
              started.
            </div>
            <q-btn label="Browse Jobs" color="primary" @click="$router.push('/home')" size="lg" />
          </q-card>
        </div>

        <!-- Applications List -->
        <div v-else class="row q-col-gutter-md">
          <div class="col-12">
            <q-card
              class="q-pa-lg q-mb-lg"
              style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white"
            >
              <div class="text-center">
                <q-icon name="work" size="48px" class="q-mb-md" />
                <div class="text-h4 q-mb-sm" style="font-weight: 600">My Job Applications</div>
                <div class="text-h6" style="opacity: 0.9">
                  You have applied for {{ appliedJobs.length }} position{{
                    appliedJobs.length !== 1 ? 's' : ''
                  }}
                </div>
              </div>
            </q-card>
          </div>

          <div
            class="col-12 col-md-6 col-lg-4"
            v-for="application in appliedJobs"
            :key="application.documentId"
          >
            <q-card
              class="full-height application-card"
              style="min-height: 450px; border-radius: 16px; overflow: hidden"
            >
              <q-card-section class="q-pt-md">
                <div
                  class="text-h6 text-primary q-mb-sm"
                  style="font-weight: bold; line-height: 1.3"
                >
                  {{ getPositionTitle(application) }}
                </div>

                <!-- Application quick info -->
                <div class="row items-center q-gutter-sm q-mb-sm">
                  <q-badge :color="getApplicationStatusColor(application)" class="text-weight-bold">
                    {{ getApplicationStatus(application) }}
                  </q-badge>
                  <div class="text-caption text-grey-7">
                    Applied on:
                    <span class="text-weight-medium">{{ getApplicationDate(application) }}</span>
                  </div>
                </div>

                <!-- Job Details Grid -->
                <div class="row q-col-gutter-sm q-mb-md">
                  <div class="col-12">
                    <q-item class="q-pa-none q-mb-xs">
                      <q-item-section avatar class="q-pr-sm">
                        <q-avatar size="24px" color="blue-1" text-color="primary">
                          <q-icon name="location_on" size="14px" />
                        </q-avatar>
                      </q-item-section>
                      <q-item-section>
                        <q-item-label class="text-caption text-grey-6"
                          >Place of Assignment</q-item-label
                        >
                        <q-item-label class="text-weight-medium">{{
                          getDivisionName(application)
                        }}</q-item-label>
                      </q-item-section>
                    </q-item>
                  </div>

                  <div class="col-6">
                    <q-item class="q-pa-none q-mb-xs">
                      <q-item-section avatar class="q-pr-sm">
                        <q-avatar size="24px" color="green-1" text-color="positive">
                          <q-icon size="14px">₱</q-icon>
                        </q-avatar>
                      </q-item-section>
                      <q-item-section>
                        <q-item-label class="text-caption text-grey-6">Salary</q-item-label>
                        <q-item-label class="text-weight-medium text-positive">{{
                          getSalaryAmount(application)
                        }}</q-item-label>
                      </q-item-section>
                    </q-item>
                  </div>

                  <div class="col-6">
                    <q-item class="q-pa-none q-mb-xs">
                      <q-item-section avatar class="q-pr-sm">
                        <q-avatar size="24px" color="purple-1" text-color="purple">
                          <q-icon name="grade" size="14px" />
                        </q-avatar>
                      </q-item-section>
                      <q-item-section>
                        <q-item-label class="text-caption text-grey-6">Grade</q-item-label>
                        <q-item-label class="text-weight-medium">{{
                          getSalaryGrade(application)
                        }}</q-item-label>
                      </q-item-section>
                    </q-item>
                  </div>

                  <div class="col-6">
                    <q-item class="q-pa-none q-mb-xs">
                      <q-item-section avatar class="q-pr-sm">
                        <q-avatar size="24px" color="orange-1" text-color="orange">
                          <q-icon name="people" size="14px" />
                        </q-avatar>
                      </q-item-section>
                      <q-item-section>
                        <q-item-label class="text-caption text-grey-6">Vacancies</q-item-label>
                        <q-item-label class="text-weight-medium">{{
                          application.job?.number_of_vacancy || 'N/A'
                        }}</q-item-label>
                      </q-item-section>
                    </q-item>
                  </div>

                  <div class="col-6">
                    <q-item class="q-pa-none q-mb-xs">
                      <q-item-section avatar class="q-pr-sm">
                        <q-avatar size="24px" color="red-1" text-color="negative">
                          <q-icon name="schedule" size="14px" />
                        </q-avatar>
                      </q-item-section>
                      <q-item-section>
                        <q-item-label class="text-caption text-grey-6">Deadline</q-item-label>
                        <q-item-label
                          class="text-weight-medium"
                          :class="isDeadlinePassed(application) ? 'text-negative' : 'text-dark'"
                        >
                          {{ formatDateUS(application.job?.deadline_date) }}
                        </q-item-label>
                      </q-item-section>
                    </q-item>
                  </div>
                  <div class="col-6">
                    <q-item class="q-pa-none q-mb-xs">
                      <q-item-section avatar class="q-pr-sm">
                        <q-avatar size="24px" color="teal-1" text-color="teal">
                          <q-icon name="calendar_today" size="14px" />
                        </q-avatar>
                      </q-item-section>
                      <q-item-section>
                        <q-item-label class="text-caption text-grey-6">Published</q-item-label>
                        <q-item-label class="text-weight-medium">{{
                          formatDateUS(application.job?.publish_date)
                        }}</q-item-label>
                      </q-item-section>
                    </q-item>
                  </div>
                  <div class="col-6">
                    <q-item class="q-pa-none q-mb-xs">
                      <q-item-section avatar class="q-pr-sm">
                        <q-avatar size="24px" color="indigo-1" text-color="indigo">
                          <q-icon name="event" size="14px" />
                        </q-avatar>
                      </q-item-section>
                      <q-item-section>
                        <q-item-label class="text-caption text-grey-6"
                          >Processing Date</q-item-label
                        >
                        <q-item-label class="text-weight-medium">{{
                          formatDateUS(application.job?.processing_date)
                        }}</q-item-label>
                      </q-item-section>
                    </q-item>
                  </div>
                </div>
              </q-card-section>

              <q-card-section v-if="application.job?.brief_description_richtext">
                <div class="text-subtitle2 q-mb-sm">Description:</div>
                <div
                  class="text-body2 text-grey-7"
                  style="max-height: 100px; overflow-y: auto"
                  v-html="application.job.brief_description_richtext"
                ></div>
              </q-card-section>

              <q-card-actions class="q-pa-md q-pt-none">
                <!-- <q-btn
                  hidden
                  label="View Full Details"
                  color="primary"
                  unelevated
                  @click="viewJobDetails(job)"
                  class="full-width"
                  style="border-radius: 8px; font-weight: 600"
                  icon="visibility"
                /> -->
              </q-card-actions>
            </q-card>
          </div>
        </div>
      </q-page-container>
    </q-layout>

    <!-- Job Details Dialog -->
    <q-dialog v-model="showJobDetails" maximized>
      <q-card v-if="selectedJobDetails">
        <q-card-section class="row items-center q-pb-none">
          <div class="text-h6">{{ getPositionTitle(selectedJobDetails) }}</div>
          <q-space />
          <q-btn icon="close" flat round dense v-close-popup />
        </q-card-section>
      </q-card>
    </q-dialog>
  </q-page>
  <MirdcFooter />
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { fetchJobPostings } from 'src/api/fetchUsers.js'
import MirdcFooter from 'src/components/MirdcFooter.vue'
import { LocalStorage, useQuasar } from 'quasar'
import { useRouter } from 'vue-router'
const applicant_documentId = ref('')
const $q = useQuasar()
const router = useRouter()

const appliedJobs = ref([])
const loading = ref(true)
const user = ref(null)
const showJobDetails = ref(false)
const selectedJobDetails = ref(null)
const currentApplicant = ref(null)

// Helper functions to safely access nested properties from application data
const getPositionTitle = (application) => {
  if (!application || !application.job) {
    console.warn('Application or job data missing:', application)
    return 'N/A'
  }
  return application.job?.postions &&
    application.job.postions.length > 0 &&
    application.job.postions[0]?.position_title
    ? application.job.postions[0].position_title
    : 'N/A'
}

const getDivisionName = (application) => {
  if (!application || !application.job) {
    console.warn('Application or job data missing for getDivisionName:', application)
    return 'MIRDC'
  }

  const job = application.job
  // Check for place_of_assignment first (higher priority)
  if (job?.postions && job.postions.length > 0 && job.postions[0]?.place_of_assignment?.name) {
    return job.postions[0].place_of_assignment.name
  }
  // Fallback to division name
  if (job?.postions && job.postions.length > 0 && job.postions[0]?.division?.name) {
    return job.postions[0].division.name
  }
  // Fallback to division string (if it's just a string)
  if (job?.postions && job.postions.length > 0 && job.postions[0]?.division) {
    return job.postions[0].division
  }
  return 'MIRDC'
}

const getSalaryGrade = (application) => {
  if (!application || !application.job) {
    console.warn('Application or job data missing for getSalaryGrade:', application)
    return 'N/A'
  }

  const job = application.job
  if (job?.postions && job.postions.length > 0 && job.postions[0]?.position_salary_grade) {
    const grade = job.postions[0].position_salary_grade
    const step = job.postions[0]?.position_salary_step
      ? `-${job.postions[0].position_salary_step}`
      : ''
    return `${grade}${step}`
  }
  return 'N/A'
}

const getSalaryAmount = (application) => {
  if (!application || !application.job) {
    console.warn('Application or job data missing for getSalaryAmount:', application)
    return 'N/A'
  }

  const job = application.job
  if (job?.postions && job.postions.length > 0 && job.postions[0]?.position_salary_amount) {
    return `₱${Number(job.postions[0].position_salary_amount).toLocaleString(undefined, {
      minimumFractionDigits: 2,
    })}`
  }
  return 'N/A'
}

// Format a date string as MM/DD/YYYY (US)
const formatDateUS = (dateString) => {
  if (!dateString) return 'N/A'
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
}

const getApplicationDate = (application) => {
  if (!application) {
    console.warn('Application data missing for getApplicationDate:', application)
    return 'N/A'
  }
  if (application && application.date_applied) {
    // Format as MM/DD/YYYY
    return new Date(application.date_applied).toLocaleDateString('en-US', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    })
  }
  return 'N/A'
}

// Normalize status labels for readability and to fix common typos
const normalizeStatus = (status) => {
  const s = (status || '').toString().trim().toLowerCase()
  const map = {
    applied: 'Applied',
    appliedd: 'Applied',
    pending: 'Pending',
    accepted: 'Accepted',
    approved: 'Approved',
    rejected: 'Rejected',
    declined: 'Declined',
    'under review': 'Under Review',
    reviewing: 'Reviewing',
    shortlisted: 'Shortlisted',
  }
  return map[s] || (s ? s.charAt(0).toUpperCase() + s.slice(1) : 'Applied')
}

const getApplicationStatus = (application) => {
  if (!application) {
    console.warn('Application data missing for getApplicationStatus:', application)
    return 'Applied'
  }
  return normalizeStatus(
    application && application.application_status ? application.application_status : 'Applied',
  )
}

const getApplicationStatusColor = (application) => {
  if (!application) {
    console.warn('Application data missing for getApplicationStatusColor:', application)
    return 'primary'
  }
  const status = (getApplicationStatus(application) || '').toLowerCase()
  switch (status) {
    case 'pending':
      return 'orange'
    case 'applied':
    case 'accepted':
    case 'approved':
      return 'positive'
    case 'rejected':
    case 'declined':
      return 'negative'
    case 'under review':
    case 'reviewing':
      return 'info'
    default:
      return 'primary'
  }
}

const isDeadlinePassed = (application) => {
  if (!application || !application.job) {
    console.warn('Application or job data missing for isDeadlinePassed:', application)
    return false
  }
  const job = application.job
  if (!job?.deadline_date) return false
  const deadline = new Date(job.deadline_date)
  const now = new Date()
  return deadline < now
}

// const viewJobDetails = (job) => {
//   selectedJobDetails.value = job
//   showJobDetails.value = true
// }

const loadAppliedJobs = async () => {
  try {
    loading.value = true

    // 1️⃣ Fetch the applicant using JWT-authenticated endpoint (no token exposed)
    const applicantRes = await fetch(
      'http://localhost:1338/api/my-applicant',
      {
        method: 'GET',
        credentials: 'include', // ✅ Send JWT cookie
        headers: {
          'Content-Type': 'application/json',
        },
      },
    )

    const applicantData = await applicantRes.json()
    const userApplicant = applicantData.data

    if (!userApplicant) {
      console.warn('❌ Applicant not found.')
      appliedJobs.value = []
      return
    }

    currentApplicant.value = userApplicant

    // 2️⃣ Extract job IDs from applicant's jobIds
    const jobIds = userApplicant.jobIds?.map((job) => job.documentId) || []

    if (jobIds.length === 0) {
      console.warn('No job IDs found for this applicant.')
      appliedJobs.value = []
      return
    }

    // 3️⃣ Fetch all job postings with applications
    const jobPostingsResponse = await fetchJobPostings()
    const allJobPostings = jobPostingsResponse.data || []

    // 4️⃣ Filter job postings that match the applicant’s jobIds
    const filteredJobPostings = allJobPostings.filter((job) => jobIds.includes(job.documentId))

    // 5️⃣ Match applications for this applicant
    const userApplications = []
    filteredJobPostings.forEach((job) => {
      if (Array.isArray(job.applications)) {
        job.applications.forEach((application) => {
          const matchesApplicant =
            application.applicant?.documentId === userApplicant.documentId ||
            application.snapshot_profile?.documentId === userApplicant.documentId

          if (matchesApplicant) {
            userApplications.push({
              ...application,
              job,
            })
          }
        })
      }
    })

    // 6️⃣ Assign results to state
    appliedJobs.value =
      userApplications.length > 0 ? userApplications : filteredJobPostings.map((job) => ({ job })) // ✅ wrap jobs to keep structure consistent
  } catch (error) {
    console.error('Error fetching applied jobs:', error)
    $q.notify({
      type: 'negative',
      message: 'Error loading your job applications. Please try again.',
      position: 'top',
    })
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  const storedUser = LocalStorage.getItem('user')

  if (storedUser) {
    applicant_documentId.value = storedUser.applicant_documentId // ✅ FIXED
    user.value = storedUser
    // console.log('applicantRestest', applicant_documentId.value)
    loadAppliedJobs()
  } else {
    loading.value = false
    $q.notify({
      type: 'warning',
      message: 'Please log in to view your job applications.',
      position: 'top',
    })
    router.push('/sign-in')
  }
})
</script>

<style scoped>
.application-card {
  transition: all 0.3s ease;
  border: 2px solid transparent;
}

.application-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
  border-color: #1976d2;
}

.application-status-header {
  position: relative;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
}

.status-pending {
  background: linear-gradient(135deg, #fff3e0 0%, #ffe0b2 100%) !important;
  border-left: 4px solid #ff9800;
}

.status-approved {
  background: linear-gradient(135deg, #e8f5e8 0%, #c8e6c9 100%) !important;
  border-left: 4px solid #4caf50;
}

.status-rejected {
  background: linear-gradient(135deg, #ffebee 0%, #ffcdd2 100%) !important;
  border-left: 4px solid #f44336;
}

.status-reviewing {
  background: linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%) !important;
  border-left: 4px solid #2196f3;
}

/* Responsive adjustments */
@media (max-width: 768px) {
  .application-card {
    min-height: 400px !important;
  }
}

/* Animation for status badges */
.q-badge {
  animation: fadeIn 0.5s ease-in;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: scale(0.8);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

/* Enhanced hover effects for items */
.q-item:hover {
  background-color: rgba(25, 118, 210, 0.04);
  border-radius: 8px;
  transition: background-color 0.2s ease;
}

/* Custom scrollbar for description */
.text-body2::-webkit-scrollbar {
  width: 4px;
}

.text-body2::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 2px;
}

.text-body2::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 2px;
}

.text-body2::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}
</style>
