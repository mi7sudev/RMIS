<template>
  <q-page class="q-pa-md" style="font-family: 'Inter', sans-serif">
    <q-layout view="hHh lpR fFf">
      <q-page-container>
        <div class="row justify-center q-mb-md q-pt-lg">
          <div class="text-h2 text-center page-title">Find Your Dream Job Here</div>
        </div>
        <div class="row justify-center q-mb-md">
          <q-input
            outlined
            v-model="searchQuery"
            placeholder="Position Type, Description, or Document ID"
            class="col-12 col-sm-10 col-md-8 col-lg-6 text-center"
            @input="filterJobs"
          >
            <template v-slot:prepend>
              <q-icon name="search" />
            </template>
          </q-input>
        </div>
        <q-page class="row q-col-gutter-md">
          <div class="col-12 col-md-4 col-lg-3">
            <q-card class="job-list-card">
              <div>
                <q-card
                  v-for="job in filteredJobPostings"
                  :key="job.id"
                  :class="[
                    'q-mb-md',
                    selectedJob && selectedJob.documentId === job.documentId
                      ? 'selected-job-card'
                      : '',
                  ]"
                  @click="selectJob(job)"
                  clickable
                >
                  <q-card-section>
                    <div class="text-h6" style="font-weight: bold">
                      {{
                        job.postions && job.postions[0]?.position_title
                          ? job.postions[0].position_title
                          : 'N/A'
                      }}
                    </div>
                    <div>
                      <strong>Place of Assignment:</strong>
                      {{
                        job.postions && job.postions[0]?.division?.division_name
                          ? job.postions[0].division.division_name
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
                        job.postions && job.postions[0]?.salary_grade
                          ? job.postions[0].salary_grade
                          : 'N/A'
                      }}
                      <span v-if="job.postions && job.postions[0]?.step_id"
                        >-{{ job.postions[0].step_id }}</span
                      >
                    </div>
                    <div>
                      <strong>Monthly Basic Salary:</strong>
                      <span v-if="job.postions && job.postions[0]?.salary_amount">
                        ₱
                        {{
                          Number(job.postions[0].salary_amount).toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                          })
                        }}
                      </span>
                      <span v-else>N/A</span>
                    </div>
                  </q-card-section>
                  <!-- <q-card-section>
                    <div>
                      <strong>Description:</strong>
                      <span v-html="job.brief_description_richtext"></span>
                    </div>
                  </q-card-section> -->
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
                    selectedJob.postions && selectedJob.postions[0]?.division?.division_name
                      ? selectedJob.postions[0].division.division_name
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
                          {{
                            selectedJob.number_of_vacancy ? selectedJob.number_of_vacancy : 'N/A'
                          }}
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
                            selectedJob.postions && selectedJob.postions[0]?.salary_grade
                              ? selectedJob.postions[0].salary_grade
                              : 'N/A'
                          }}
                          <span v-if="selectedJob.postions && selectedJob.postions[0]?.step_id"
                            >-{{ selectedJob.postions[0].step_id }}</span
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
                            v-if="selectedJob.postions && selectedJob.postions[0]?.salary_amount"
                          >
                            ₱{{
                              Number(selectedJob.postions[0].salary_amount).toLocaleString(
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
                    label="Apply Now"
                    :style="{ backgroundColor: '#0B9CD9', color: 'white' }"
                    @click="applyForJob"
                  />
                </q-card-actions>
              </div>
            </q-card>
          </div>
        </q-page>
      </q-page-container>
    </q-layout>
  </q-page>
  <MirdcFooter />
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'
import qs from 'qs'
import { useRouter } from 'vue-router'
import MirdcFooter from 'src/components/MirdcFooter.vue'

const router = useRouter()
const jobPostings = ref([])
const filteredJobPostings = ref([])
const selectedJob = ref(null)
const searchQuery = ref('')
const goToSignIn = () => {
  router.push('/sign-in')
}
const user = ref(null) // or use your auth composable/store

const fetchJobPostings = async () => {
  const url = 'http://localhost:1338/api/jobpostings'
  const query = qs.stringify({ populate: '*' })

  try {
    const response = await axios.get(`${url}?${query}`)
    jobPostings.value = response.data.data
    filteredJobPostings.value = jobPostings.value
    if (jobPostings.value.length > 0) {
      selectedJob.value = jobPostings.value[0]
    }
  } catch (error) {
    console.error('Error fetching job postings:', error)
  }
}
const selectJob = (job) => {
  selectedJob.value = job
}

const applyForJob = () => {
  if (!user.value) {
    goToSignIn()
    return
  }
  // ...rest of your apply logic if signed in...
}

const filterJobs = () => {
  const query = searchQuery.value.toLowerCase()
  filteredJobPostings.value = jobPostings.value.filter(
    (job) =>
      (job.position_type && job.position_type.toLowerCase().includes(query)) ||
      (job.brief_description_richtext &&
        job.brief_description_richtext.toLowerCase().includes(query)) ||
      (job.documentId && job.documentId.toLowerCase().includes(query)),
  )
}

onMounted(() => {
  fetchJobPostings()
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

.job-details-card {
  height: 80vh;
  display: flex;
  flex-direction: column;
}

.job-header {
  flex-shrink: 0;
}

.job-content-scroll {
  flex: 1;
  overflow-y: auto;
}

.summary-card {
  min-height: 100px;
  transition: all 0.3s ease;
}

.summary-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.date-info {
  display: flex;
  align-items: center;
  padding: 8px 0;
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

  .job-details-card {
    height: auto;
  }

  .job-content-scroll {
    max-height: 70vh;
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
    max-height: 65vh;
  }
}
</style>
