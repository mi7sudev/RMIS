// HomeJobPosting.vue
<template>
  <q-page class="q-pa-md" style="font-family: 'Inter', sans-serif">
    <div class="row justify-center q-mb-md q-pt-lg">
      <div class="text-h2 text-center page-title">Find Your Dream Job Here</div>
    </div>
    <div class="row justify-center q-mb-md">
      <q-input
        outlined
        v-model="searchQuery"
        placeholder="Search by job title, salary range, employment type, or description..."
        class="col-12 col-sm-10 col-md-8 col-lg-6 text-center"
        @input="filterJobs"
        @clear="onSearchClear"
        clearable
        hint="Try: 'permanent', '25586', 'METALS TECHNOLOGIST', 'TDD', 'college'"
      >
        <template v-slot:prepend>
          <q-icon name="search" />
        </template>
      </q-input>
    </div>

    <!-- Search Results Counter -->
    <div v-if="searchQuery" class="row justify-center q-mb-md">
      <q-chip
        outline
        color="primary"
        :label="`${filteredJobPostings.length} job${filteredJobPostings.length === 1 ? '' : 's'} found`"
        icon="work"
      />
    </div>

    <div class="row q-col-gutter-md">
      <div class="col-12 col-md-4 col-lg-3">
        <q-card class="job-list-card">
          <div>
            <q-card
              v-for="job in filteredJobPostings"
              :key="job.id"
              :class="[
                'q-mb-md',
                selectedJob && selectedJob.documentId === job.documentId ? 'selected-job-card' : '',
                isApplied(job) ? 'applied-job-card' : '',
              ]"
              @click="selectJob(job)"
              clickable
            >
              <!-- Inside your v-for="job in filteredJobPostings" -->
              <q-card-section>
                <div class="text-h6" style="font-weight: bold">
                  {{
                    job.postions && job.postions[0]?.position_title
                      ? job.postions[0].position_title
                      : 'N/A'
                  }}
                </div>
                <q-chip
                  v-if="isApplied(job)"
                  dense
                  color="positive"
                  text-color="white"
                  icon="check_circle"
                  class="q-mt-xs q-mb-sm"
                  >Applied</q-chip
                >
                <div>
                  <strong>Place of Assignment:</strong>
                  {{
                    job.postions &&
                    job.postions.length > 0 &&
                    job.postions[0]?.place_of_assignment?.name
                      ? job.postions[0].place_of_assignment.name
                      : job.postions && job.postions.length > 0 && job.postions[0]?.division
                        ? job.postions[0].division
                        : 'N/A'
                  }}
                </div>
                <div>
                  <strong>Item Number:</strong>
                  {{
                    job.postions && job.postions[0]?.item_number
                      ? job.postions[0].item_number
                      : 'N/A'
                  }}
                </div>
                <div>
                  <strong>No. of Vacancy:</strong>
                  {{ job.number_of_vacancy ? job.number_of_vacancy : 'N/A' }}
                  <span v-if="job.postions && job.postions[0]?.position_status">
                    ({{ job.postions[0].position_status }})</span
                  >
                </div>
                <div>
                  <strong>Salary Grade/Step:</strong>
                  {{
                    job.postions && job.postions[0]?.position_salary_grade
                      ? job.postions[0].position_salary_grade
                      : 'N/A'
                  }}
                  <span v-if="job.postions && job.postions[0]?.position_salary_step"
                    >-{{ job.postions[0].position_salary_step }}</span
                  >
                </div>
                <div>
                  <strong>Monthly Basic Salary:</strong>
                  <span v-if="job.postions && job.postions[0]?.position_salary_amount">
                    ₱
                    {{
                      Number(job.postions[0].position_salary_amount).toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                      })
                    }}
                  </span>
                  <span v-else>N/A</span>
                </div>
              </q-card-section>
            </q-card>
          </div>
        </q-card>
      </div>
      <div class="col-12 col-md-8 col-lg-9" v-if="selectedJob">
        <q-card class="job-details-card q-mb-md">
          <!-- Header Section - Fixed -->
          <q-card-section class="job-header bg-primary text-white">
            <div class="text-h5" style="font-weight: bold">
              {{
                selectedJob.postions && selectedJob.postions[0]?.position_title
                  ? selectedJob.postions[0].position_title
                  : 'N/A'
              }}
            </div>
            <div class="text-subtitle1">
              <q-icon name="location_on" class="q-mr-xs" />
              {{
                selectedJob.postions &&
                selectedJob.postions.length > 0 &&
                selectedJob.postions[0]?.place_of_assignment?.name
                  ? selectedJob.postions[0].place_of_assignment.name
                  : selectedJob.postions &&
                      selectedJob.postions.length > 0 &&
                      selectedJob.postions[0]?.division
                    ? selectedJob.postions[0].division
                    : 'N/A'
              }}
            </div>
          </q-card-section>

          <!-- Scrollable Content -->
          <div class="job-content-scroll">
            <!-- Job Summary Cards -->
            <div class="row q-col-gutter-sm q-pa-md">
              <div class="col-6 col-sm-6 col-md-3">
                <q-card class="summary-card text-center">
                  <q-card-section class="q-pa-sm">
                    <q-icon name="badge" size="md" color="primary" />
                    <div class="text-caption text-grey-7">Item Number</div>
                    <div class="text-body2 text-weight-medium">
                      {{
                        selectedJob.postions && selectedJob.postions[0]?.item_number
                          ? selectedJob.postions[0].item_number
                          : 'N/A'
                      }}
                    </div>
                  </q-card-section>
                </q-card>
              </div>
              <div class="col-6 col-sm-6 col-md-3">
                <q-card class="summary-card text-center">
                  <q-card-section class="q-pa-sm">
                    <q-icon name="people" size="md" color="primary" />
                    <div class="text-caption text-grey-7">Vacancies</div>
                    <div class="text-body2 text-weight-medium">
                      {{ selectedJob.number_of_vacancy ? selectedJob.number_of_vacancy : 'N/A' }}
                    </div>
                  </q-card-section>
                </q-card>
              </div>
              <div class="col-6 col-sm-6 col-md-3">
                <q-card class="summary-card text-center">
                  <q-card-section class="q-pa-sm">
                    <q-icon name="grade" size="md" color="primary" />
                    <div class="text-caption text-grey-7">Salary Grade</div>
                    <div class="text-body2 text-weight-medium">
                      {{
                        selectedJob.postions && selectedJob.postions[0]?.position_salary_grade
                          ? selectedJob.postions[0].position_salary_grade
                          : 'N/A'
                      }}
                      <span
                        v-if="selectedJob.postions && selectedJob.postions[0]?.position_salary_step"
                        >-{{ selectedJob.postions[0].position_salary_step }}</span
                      >
                    </div>
                  </q-card-section>
                </q-card>
              </div>
              <div class="col-6 col-sm-6 col-md-3">
                <q-card class="summary-card text-center">
                  <q-card-section class="q-pa-sm">
                    <div class="text-h5 text-primary">₱</div>
                    <div class="text-caption text-grey-7">Monthly Salary</div>
                    <div class="text-body2 text-weight-medium">
                      <span
                        v-if="
                          selectedJob.postions && selectedJob.postions[0]?.position_salary_amount
                        "
                      >
                        ₱{{
                          Number(selectedJob.postions[0].position_salary_amount).toLocaleString(
                            undefined,
                            {
                              minimumFractionDigits: 2,
                            },
                          )
                        }}
                      </span>
                      <span v-else>N/A</span>
                    </div>
                  </q-card-section>
                </q-card>
              </div>
            </div>

            <!-- Important Dates -->
            <q-card-section>
              <div class="row q-col-gutter-md">
                <div class="col-12 col-sm-6">
                  <div class="date-info">
                    <q-icon name="calendar_today" class="q-mr-sm" color="positive" />
                    <strong>Published:</strong>
                    <span class="q-ml-sm">
                      {{
                        selectedJob.publish_date
                          ? new Date(selectedJob.publish_date).toLocaleDateString()
                          : 'N/A'
                      }}
                    </span>
                  </div>
                </div>
                <div class="col-12 col-sm-6">
                  <div class="date-info">
                    <q-icon name="schedule" class="q-mr-sm" color="negative" />
                    <strong>Deadline:</strong>
                    <span class="q-ml-sm">
                      {{
                        selectedJob.deadline_date
                          ? new Date(selectedJob.deadline_date).toLocaleDateString()
                          : 'N/A'
                      }}
                    </span>
                  </div>
                </div>
              </div>
            </q-card-section>
            <q-card-section>
              <div>
                <strong>Minimum Requirements:</strong>
                <div class="q-mt-sm">
                  <div class="q-mb-sm">
                    <strong>Education:</strong>
                    <div class="q-ml-md text-body2">
                      {{
                        selectedJob.postions && selectedJob.postions[0]?.csc_education
                          ? selectedJob.postions[0].csc_education
                          : 'N/A'
                      }}
                    </div>
                  </div>
                  <div class="q-mb-sm">
                    <strong>Experience:</strong>
                    <div class="q-ml-md text-body2">
                      {{
                        selectedJob.postions && selectedJob.postions[0]?.csc_work_experience
                          ? selectedJob.postions[0].csc_work_experience
                          : 'N/A'
                      }}
                    </div>
                  </div>
                  <div class="q-mb-sm">
                    <strong>Training:</strong>
                    <div class="q-ml-md text-body2">
                      {{
                        selectedJob.postions && selectedJob.postions[0]?.csc_training_requirements
                          ? selectedJob.postions[0].csc_training_requirements
                          : 'N/A'
                      }}
                    </div>
                  </div>
                  <div class="q-mb-sm">
                    <strong>Eligibility:</strong>
                    <div class="q-ml-md text-body2">
                      {{
                        selectedJob.postions && selectedJob.postions[0]?.csc_eligibility_group
                          ? selectedJob.postions[0].csc_eligibility_group
                          : 'N/A'
                      }}
                    </div>
                  </div>
                </div>
              </div>
            </q-card-section>
            <q-card-section>
              <div>
                <strong>Description:</strong>
                <div v-html="selectedJob.brief_description_richtext"></div>
              </div>
              <div>
                <strong>Compensation Package:</strong>
                <div v-html="selectedJob.compensation_package_richtext"></div>
              </div>
              <div>
                <strong>Duties & Responsibilities:</strong>
                <div v-html="selectedJob.duties_responsibilities"></div>
              </div>
              <div>
                <strong>Other Qualifications:</strong>
                <div v-html="selectedJob.other_qualifications_richtext"></div>
              </div>
            </q-card-section>
            <q-card-actions>
              <q-btn
                :label="isApplied(selectedJob) ? 'Applied' : 'Apply Now'"
                :color="isApplied(selectedJob) ? 'positive' : 'primary'"
                :disabled="isApplied(selectedJob)"
                @click="applyForJob"
                :loading="isApplying"
              />
            </q-card-actions>
          </div>
        </q-card>
      </div>
    </div>
  </q-page>
  <MirdcFooter />
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import {
  fetchJobPostings,
  getCurrentUser,
  createApplication,
  fetchJobPostingsAuth,
} from 'src/api/fetchUsers.js'
import MirdcFooter from 'src/components/MirdcFooter.vue'
import { LocalStorage, useQuasar } from 'quasar' // ✅ Import useQuasar
import { useRouter } from 'vue-router'
import axios from 'axios'

const $q = useQuasar() // ✅ Initialize Quasar Notify
const router = useRouter() // ✅ Initialize Vue Router

const jobPostings = ref([])
const filteredJobPostings = ref([])
const selectedJob = ref(null)
const searchQuery = ref('')
const user = ref(null)
const currentApplicantId = ref(null)
const users = ref([]) // ✅ all users from API

// Watch for search query changes and filter jobs
watch(searchQuery, () => {
  // console.log('🔍 Search query changed, filtering jobs...')
  filterJobs()
})

// Handle search field clear button
const onSearchClear = () => {
  // console.log('🔍 Search field cleared, showing all jobs...')
  searchQuery.value = ''
  filterJobs()
}

const getCurrentUserData = async () => {
  try {
    const currentUser = await getCurrentUser(LocalStorage)

    if (currentUser) {
      // Store the full user data if needed
      users.value = [currentUser] // Keep as array for compatibility

      if (currentUser.applicant_id) {
        currentApplicantId.value = currentUser.applicant_id.documentId
      } else {
        currentApplicantId.value = null
      }
    }
  } catch (error) {
    console.error('Error fetching current user:', error)
  }
}
const selectJob = (job) => {
  selectedJob.value = job
}
const isApplying = ref(false)
// 1. Siguraduhin na may ref para sa loading sa iyong setup/script

const applyForJob = async () => {
  // Guard Clause: Siguraduhing may data
  if (!selectedJob.value || !currentApplicantId.value) {
    $q.notify({
      type: 'negative',
      message: '❌ Missing Job or Applicant Document ID',
    })
    return
  }

  // Check kung applied na
  if (isApplied(selectedJob.value)) {
    $q.notify({
      type: 'warning',
      message: '⚠️ You have already applied for this job position!',
      position: 'top',
      timeout: 4000,
    })
    return
  }

  // 🔥 Simulan ang Loading
  isApplying.value = true

  try {
    // 🔒 Verify MQR
    const mqrResponse = await axios.post(
      'http://localhost:1338/api/verify-my-mqr',
      { job_posting_document_id: selectedJob.value.documentId },
      { headers: { 'Content-Type': 'application/json' } },
    )

    const results = mqrResponse.data.mqr_results
    const failedCriteria = Object.entries(results)
      .filter(([, value]) => value !== 'Meets the requirements')
      .map(([key]) => key)

    if (failedCriteria.length === 0) {
      // ✅ 1. Update Job Posting sa Backend
      await axios.post(
        'http://localhost:1338/api/apply-to-job',
        { job_posting_document_id: selectedJob.value.documentId },
        { headers: { 'Content-Type': 'application/json' } },
      )

      // ✅ 2. Create Application Record
      try {
        await createApplication(currentApplicantId.value, selectedJob.value.documentId, 'Applied')
      } catch (appErr) {
        console.error('⚠️ Record error:', appErr)
      }

      // 🔥 3. I-update ang Local State
      const updateLocalStatus = (jobObj) => {
        if (!jobObj) return
        if (!Array.isArray(jobObj.applicants)) jobObj.applicants = []

        if (!jobObj.applicants.some((a) => a.documentId === currentApplicantId.value)) {
          jobObj.applicants.push({
            documentId: currentApplicantId.value,
            first_name: user.value?.first_name || 'Current',
            last_name: user.value?.last_name || 'User',
          })
        }
      }

      updateLocalStatus(selectedJob.value)
      updateLocalStatus(
        jobPostings.value.find((j) => j.documentId === selectedJob.value.documentId),
      )
      updateLocalStatus(
        filteredJobPostings.value.find((j) => j.documentId === selectedJob.value.documentId),
      )

      $q.notify({
        type: 'positive',
        message: '🎉 Successfully applied to this job posting!',
        position: 'top',
      })
    } else {
      // ❌ Failed MQR
      $q.notify({
        type: 'warning',
        message: `Requirements not met: ${failedCriteria.join(', ')}`,
        position: 'top',
        timeout: 7000,
        actions: [
          { label: 'Update Profile', color: 'white', handler: () => router.push('/user-profile') },
        ],
      })
    }
  } catch (error) {
    console.error('❌ Error applying:', error)
    $q.notify({
      type: 'negative',
      message: '❌ Error applying for job. Please try again later.',
      position: 'top',
    })
  } finally {
    // 🔥 Tapusin ang Loading (kahit nag-error o nag-success)
    isApplying.value = false
  }
}

const filterJobs = () => {
  const query = searchQuery.value.toLowerCase().trim()
  // console.log('🔍 Searching for:', query)

  // If no search query, show all active jobs
  if (!query) {
    filteredJobPostings.value = jobPostings.value.filter(isActiveJob)
    // console.log('🔍 Showing all jobs:', filteredJobPostings.value.length)
    return
  }

  // ✅ Start from active (non-expired) jobs only
  const filtered = jobPostings.value.filter(isActiveJob).filter((job) => {
    // Search in job title (position_title)
    const jobTitle = job.postions?.[0]?.position_title?.toLowerCase() || ''

    // Search in employment type (position_status)
    const employmentType = job.postions?.[0]?.position_status?.toLowerCase() || ''

    // Search in salary amount - handle both position_salary_amount and salary_amount
    const positionSalaryAmount = job.postions?.[0]?.position_salary_amount?.toString() || ''
    const salaryAmount = job.postions?.[0]?.salary_amount?.toString() || ''
    const allSalaryText = `${positionSalaryAmount} ${salaryAmount}`.toLowerCase()

    // Search in existing fields
    const positionType = job.position_type?.toLowerCase() || ''
    const description = job.brief_description_richtext?.toLowerCase() || ''
    const documentId = job.documentId?.toLowerCase() || ''

    // Search in place of assignment
    const placeOfAssignment =
      job.postions?.[0]?.place_of_assignment?.name?.toLowerCase() ||
      job.postions?.[0]?.division?.toLowerCase() ||
      ''

    // Search in salary grade
    const salaryGrade =
      job.postions?.[0]?.salary_grade?.toString().toLowerCase() ||
      job.postions?.[0]?.position_salary_grade?.toString().toLowerCase() ||
      ''

    // Search in section/division
    const section = job.postions?.[0]?.section?.toLowerCase() || ''
    const division = job.postions?.[0]?.division?.toLowerCase() || ''

    // Search in item number
    const itemNumber = job.postions?.[0]?.item_number?.toLowerCase() || ''

    // Search in educational requirements
    const education = job.postions?.[0]?.csc_education?.toLowerCase() || ''

    // Search in work experience requirements
    const workExperience = job.postions?.[0]?.csc_work_experience?.toLowerCase() || ''

    // console.log('🔍 Checking job:', jobTitle, '| Query:', query)

    // Check for numeric salary search (e.g., user types "25000")
    const isNumericQuery = !isNaN(query) && query !== ''
    const salaryMatch = isNumericQuery
      ? allSalaryText.includes(query)
      : allSalaryText.includes(query)

    const matches =
      jobTitle.includes(query) ||
      employmentType.includes(query) ||
      salaryMatch ||
      positionType.includes(query) ||
      description.includes(query) ||
      documentId.includes(query) ||
      placeOfAssignment.includes(query) ||
      salaryGrade.includes(query) ||
      section.includes(query) ||
      division.includes(query) ||
      itemNumber.includes(query) ||
      education.includes(query) ||
      workExperience.includes(query)

    if (matches) {
      console.log('✅ Match found for:', jobTitle)
    }

    return matches
  })

  filteredJobPostings.value = filtered
  // console.log('🔍 Filtered results:', filteredJobPostings.value.length)
}

// ✅ Helper: Only show jobs whose deadline is today or in the future
const isActiveJob = (job) => {
  if (!job) return false
  // If there's no deadline_date, consider it active
  if (!job.deadline_date) return true
  const today = new Date()
  const deadline = new Date(job.deadline_date)
  // Compare by date (ignore time)
  today.setHours(0, 0, 0, 0)
  deadline.setHours(0, 0, 0, 0)
  return deadline >= today
}
const getJobPostings = async () => {
  try {
    const response = await fetchJobPostings()
    jobPostings.value = response.data
    const activeJobs = jobPostings.value.filter(isActiveJob)
    filteredJobPostings.value = activeJobs

    if (activeJobs.length > 0) {
      selectedJob.value = activeJobs[0]
    }
  } catch (error) {
    console.error('❌ Error fetching job postings:', error)
  }
}

const getJobPostingsAuth = async () => {
  try {
    const response = await fetchJobPostingsAuth()
    jobPostings.value = response.data
    const activeJobs = jobPostings.value.filter(isActiveJob)
    filteredJobPostings.value = activeJobs

    if (activeJobs.length > 0) {
      selectedJob.value = activeJobs[0]
    }
  } catch (error) {
    console.error('❌ Error fetching job postings:', error)
  }
}
// ✅ Helper: check if the current user already applied to a given job
// ededquiban@mirdc.dost.gov.ph
const isApplied = (job) => {
  // console.log('currentApplicantId.value', currentApplicantId.value)

  if (!job || !currentApplicantId.value || !job.applicants) return false

  // Gawing string comparison para siguradong match
  return job.applicants.some(
    (applicant) => String(applicant.documentId) === String(currentApplicantId.value),
  )
}
onMounted(async () => {
  const storedUser = LocalStorage.getItem('user')
  if (storedUser) {
    user.value = storedUser
  }

  // 1. Hintayin munang makuha ang user ID mula sa API
  await getCurrentUserData()

  // 2. Ngayong may currentApplicantId na, tsaka kukunin ang jobs
  // Dito lalabas na ang console.log mo sa isApplied function
  await getJobPostings()
  await isApplied()
  await getJobPostingsAuth()
})
</script>

<style scoped>
.selected-job-card {
  border: 2px solid #0b9cd9 !important;
  background-color: #f0f9ff !important;
  box-shadow: 0 4px 12px rgba(11, 156, 217, 0.2) !important;
}

.selected-job-card .q-card__section {
  background-color: transparent;
}

/* ✅ Highlight cards the user has already applied to */
.applied-job-card {
  border-left: 4px solid #21ba45 !important; /* Quasar positive color */
  background-color: #f6ffed !important; /* subtle green tint */
}

/* Responsive Styles */
.page-title {
  font-size: 2.5rem;
}

.job-list-card {
  height: 80vh;
  overflow-y: auto;
  padding-right: 8px;
}

@media (max-width: 1024px) {
  .page-title {
    font-size: 2rem;
  }

  .job-list-card {
    height: auto;
    max-height: 60vh;
    margin-bottom: 16px;
  }
}

@media (max-width: 768px) {
  .page-title {
    font-size: 1.75rem;
    padding: 0 16px;
  }

  .job-list-card {
    max-height: 50vh;
  }

  .q-card__section {
    padding: 12px;
  }

  .text-h6 {
    font-size: 1rem;
  }

  .text-h5 {
    font-size: 1.25rem;
  }
}

@media (max-width: 600px) {
  .page-title {
    font-size: 1.5rem;
  }

  .job-content-scroll {
    max-height: 70vh;
  }
}
</style>
