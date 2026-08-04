//SummaryForm.vue
<template>
  <div class="summary-form">
    <q-card flat bordered class="summary-container">
      <q-card-section v-if="loading" class="flex flex-center">
        <q-spinner color="primary" size="2em" />
        <div class="q-ml-sm">Loading applicant details...</div>
      </q-card-section>

      <q-card-section v-else>
        <!-- PERSONAL INFO -->
        <q-card class="summary-section-card q-mb-lg">
          <q-card-section class="section-header">
            <q-icon name="person" size="24px" class="q-mr-sm" />
            <div class="section-title">Personal Information</div>
          </q-card-section>
          <q-separator />
          <q-card-section class="section-content">
            <div class="row q-col-gutter-md">
              <div class="col-12 col-md-6">
                <div class="info-item">
                  <div class="info-label">Full Name</div>
                  <div class="info-value">{{ fullName }}</div>
                </div>
                <div class="info-item">
                  <div class="info-label">Birth Date</div>
                  <div class="info-value">{{ formatDate(applicant.birth_date) }}</div>
                </div>
                <div class="info-item">
                  <div class="info-label">Birth Place</div>
                  <div class="info-value">{{ applicant.birth_place || 'Not provided' }}</div>
                </div>
              </div>
              <div class="col-12 col-md-6">
                <div class="info-item">
                  <div class="info-label">Email Address</div>
                  <div class="info-value">{{ applicant.email_address || 'Not provided' }}</div>
                </div>
                <div class="info-item">
                  <div class="info-label">Contact Number</div>
                  <div class="info-value">{{ applicant.contact_number || 'Not provided' }}</div>
                </div>
                <div class="info-item">
                  <div class="info-label">Present Address</div>
                  <div class="info-value">{{ applicant.present_address || 'Not provided' }}</div>
                </div>
              </div>
            </div>
          </q-card-section>
        </q-card>
        <!-- ELIGIBILITIES -->
        <q-card
          v-if="applicant.applicant_eligibilities?.length"
          class="summary-section-card q-mb-lg"
        >
          <q-card-section class="section-header">
            <q-icon name="verified" size="24px" class="q-mr-sm" />
            <div class="section-title">Eligibilities</div>
          </q-card-section>
          <q-separator />
          <q-card-section class="section-content">
            <div class="row q-col-gutter-lg">
              <div
                v-for="(elig, index) in applicant.applicant_eligibilities"
                :key="elig.id"
                class="col-12 col-md-6"
              >
                <div class="summary-item">
                  <div class="item-title">
                    {{ applicant.specific_eligibilities?.[index]?.name || 'Eligibility' }}
                  </div>
                  <div class="item-details">
                    <div class="detail-row">
                      <span class="detail-label">Rating:</span>
                      <span class="detail-value">{{ elig.rating || 'N/A' }}</span>
                    </div>
                    <div class="detail-row">
                      <span class="detail-label">Exam Date:</span>
                      <span class="detail-value">{{ formatDate(elig.exam_date) }}</span>
                    </div>
                    <div class="detail-row">
                      <span class="detail-label">Exam Place:</span>
                      <span class="detail-value">{{ elig.exam_place || 'N/A' }}</span>
                    </div>
                    <div class="detail-row" v-if="elig.license_number">
                      <span class="detail-label">License No:</span>
                      <span class="detail-value">{{ elig.license_number }}</span>
                    </div>
                    <div class="detail-row" v-if="elig.license_validity">
                      <span class="detail-label">Valid Until:</span>
                      <span class="detail-value">{{ formatDate(elig.license_validity) }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </q-card-section>
        </q-card>

        <!-- EDUCATION -->
        <q-card v-if="applicant.applicant_educations?.length" class="summary-section-card q-mb-lg">
          <q-card-section class="section-header">
            <q-icon name="school" size="24px" class="q-mr-sm" />
            <div class="section-title">Education</div>
          </q-card-section>
          <q-separator />
          <q-card-section class="section-content">
            <div class="row q-col-gutter-lg">
              <div
                v-for="edu in applicant.applicant_educations"
                :key="edu.id"
                class="col-12 col-md-6"
              >
                <div class="summary-item">
                  <div class="item-title">{{ edu.school_name }}</div>
                  <div class="item-subtitle">
                    {{ edu.education_level }} - {{ edu.course }}
                    <q-chip
                      v-if="edu.education_level === 'Post-Graduate' && edu.ongoing"
                      color="deep-orange"
                      text-color="white"
                      size="sm"
                      class="q-ml-sm"
                    >
                      Ongoing
                    </q-chip>
                    <q-chip
                      v-else-if="edu.education_level === 'Post-Graduate' && !edu.ongoing"
                      color="orange"
                      text-color="white"
                      size="sm"
                      class="q-ml-sm"
                    >
                      Graduate
                    </q-chip>
                  </div>
                  <div class="item-details">
                    <div class="detail-row" v-if="edu.year_graduated">
                      <span class="detail-label">Year Graduated:</span>
                      <span class="detail-value">{{ edu.year_graduated }}</span>
                    </div>
                    <div class="detail-row" v-else-if="edu.units_earned">
                      <span class="detail-label">Units Earned:</span>
                      <span class="detail-value">{{ edu.units_earned }}</span>
                    </div>
                    <div class="detail-row" v-if="edu.awards">
                      <span class="detail-label">Awards:</span>
                      <span class="detail-value">{{ edu.awards }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </q-card-section>
        </q-card>

        <!-- WORK EXPERIENCE -->
        <q-card
          v-if="applicant.applicant_work_experiences?.length"
          class="summary-section-card q-mb-lg"
        >
          <q-card-section class="section-header">
            <q-icon name="work" size="24px" class="q-mr-sm" />
            <div class="section-title">Work Experience</div>
          </q-card-section>
          <q-separator />
          <q-card-section class="section-content">
            <div class="row q-col-gutter-lg">
              <div
                v-for="exp in applicant.applicant_work_experiences"
                :key="exp.id"
                class="col-12 col-md-6"
              >
                <div class="summary-item">
                  <div class="item-title">{{ exp.position_title }}</div>
                  <div class="item-subtitle">{{ exp.employer_name }}</div>
                  <div class="item-details">
                    <div class="detail-row">
                      <span class="detail-label">Duration:</span>
                      <span class="detail-value">
                        {{ formatDate(exp.inclusive_date_from) }} -
                        {{ exp.inclusive_date_to ? formatDate(exp.inclusive_date_to) : 'Present' }}
                      </span>
                    </div>
                    <div class="detail-row">
                      <span class="detail-label">Status:</span>
                      <span class="detail-value">{{ exp.status_of_employment }}</span>
                    </div>
                    <div class="detail-row" v-if="exp.is_govt_service !== null">
                      <span class="detail-label">Government Service:</span>
                      <span class="detail-value">{{ exp.is_govt_service ? 'Yes' : 'No' }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </q-card-section>
        </q-card>

        <!-- TRAININGS -->
        <q-card v-if="applicant.applicant_trainings?.length" class="summary-section-card q-mb-lg">
          <q-card-section class="section-header">
            <q-icon name="psychology" size="24px" class="q-mr-sm" />
            <div class="section-title">Trainings</div>
          </q-card-section>
          <q-separator />
          <q-card-section class="section-content">
            <div class="row q-col-gutter-lg">
              <div
                v-for="train in applicant.applicant_trainings"
                :key="train.id"
                class="col-12 col-md-6"
              >
                <div class="summary-item">
                  <div class="item-title">{{ train.title_of_training }}</div>
                  <div class="item-subtitle">
                    {{ train.type_of_training }}
                    <span v-if="train.specify_training"> - {{ train.specify_training }}</span>
                  </div>
                  <div class="item-details">
                    <div class="detail-row">
                      <span class="detail-label">Duration:</span>
                      <span class="detail-value">
                        {{ formatDate(train.inclusive_date_from) }} -
                        {{ formatDate(train.inclusive_date_to) }}
                      </span>
                    </div>
                    <div class="detail-row">
                      <span class="detail-label">Training Hours:</span>
                      <span class="detail-value">{{ train.number_hours }} hours</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </q-card-section>
        </q-card>

        <!-- AWARDS -->
        <q-card v-if="applicant.applicant_awards?.length" class="summary-section-card q-mb-lg">
          <q-card-section class="section-header">
            <q-icon name="emoji_events" size="24px" class="q-mr-sm" />
            <div class="section-title">Awards & Recognitions</div>
          </q-card-section>
          <q-separator />
          <q-card-section class="section-content">
            <div class="row q-col-gutter-lg">
              <div
                v-for="award in applicant.applicant_awards"
                :key="award.id"
                class="col-12 col-md-6"
              >
                <div class="summary-item">
                  <div class="item-title">{{ award.recognition_type }}</div>
                  <div class="item-subtitle">{{ award.recognition_provider }}</div>
                  <div class="item-details">
                    <div class="detail-row">
                      <span class="detail-label">Category:</span>
                      <span class="detail-value">{{ award.recognition_category }}</span>
                    </div>
                    <div class="detail-row" v-if="award.recognition_subcategory">
                      <span class="detail-label">Subcategory:</span>
                      <span class="detail-value">{{ award.recognition_subcategory }}</span>
                    </div>
                    <div class="detail-row">
                      <span class="detail-label">Scope:</span>
                      <span class="detail-value">{{ award.recognition_scope }}</span>
                    </div>
                    <div class="detail-row" v-if="award.date_granted">
                      <span class="detail-label">Date Granted:</span>
                      <span class="detail-value">{{ formatDate(award.date_granted) }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </q-card-section>
        </q-card>
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { Notify, LocalStorage } from 'quasar'
import { fetchApplicantByDocumentId, getCurrentUser } from '../api/fetchUsers.js'

const route = useRoute()
const applicant = ref({})
const loading = ref(true)

const fullName = computed(() =>
  `${applicant.value.first_name || ''} ${applicant.value.middle_name || ''} ${applicant.value.last_name || ''}`.trim(),
)

function formatDate(date) {
  if (!date) return '-'
  return new Date(date).toLocaleDateString()
}

onMounted(async () => {
  try {
    let applicantDocumentId = route.params.id

    if (!applicantDocumentId) {
      const currentUser = await getCurrentUser(LocalStorage)

      if (currentUser?.applicant_id?.documentId) {
        applicantDocumentId = currentUser.applicant_id.documentId
      } else {
        throw new Error('No applicant profile found for current user')
      }
    }

    const res = await fetchApplicantByDocumentId(applicantDocumentId)
    applicant.value = res.data
  } catch (err) {
    console.error('Error loading applicant data:', err)
    Notify.create({
      type: 'negative',
      message: err.message || 'Failed to load applicant data',
    })
  } finally {
    loading.value = false
  }
})
</script>
<style scoped>
.summary-form {
  padding: 24px;
}

.summary-container {
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  background: white;
  overflow: hidden;
}

.summary-section-card {
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
  border: 1px solid rgba(102, 126, 234, 0.1);
}

.summary-section-card:hover {
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.12);
  transform: translateY(-2px);
}

.section-header {
  background: linear-gradient(135deg, #f8f9ff 0%, #e8eaff 100%);
  padding: 20px 24px;
  display: flex;
  align-items: center;
}

.section-header .q-icon {
  color: #667eea;
}

.section-title {
  font-size: 1.2rem;
  font-weight: 600;
  color: #2d3748;
}

.section-content {
  padding: 24px;
}

/* Personal Information */
.info-item {
  margin-bottom: 16px;
  padding: 16px;
  background: #f8f9ff;
  border-radius: 8px;
  border-left: 4px solid #667eea;
}

.info-label {
  font-size: 0.85rem;
  font-weight: 600;
  color: #667eea;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 6px;
}

.info-value {
  font-size: 1.1rem;
  color: #2d3748;
  font-weight: 500;
  word-break: break-word;
}

/* Summary Items */
.summary-item {
  background: #f8f9ff;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 16px;
  border: 1px solid rgba(102, 126, 234, 0.1);
  transition: all 0.3s ease;
}

.summary-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(102, 126, 234, 0.15);
}

.item-title {
  font-size: 1.2rem;
  font-weight: 600;
  color: #2d3748;
  margin-bottom: 6px;
}

.item-subtitle {
  font-size: 1rem;
  color: #667eea;
  font-weight: 500;
  margin-bottom: 12px;
}

.item-details {
  margin-top: 12px;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 8px;
  padding: 6px 0;
}

.detail-label {
  font-size: 0.9rem;
  font-weight: 600;
  color: #4a5568;
  min-width: 120px;
  flex-shrink: 0;
}

.detail-value {
  font-size: 0.95rem;
  color: #2d3748;
  text-align: right;
  flex: 1;
  margin-left: 12px;
  word-break: break-word;
}

/* Loading state */
.flex.flex-center {
  padding: 60px 0;
}

.q-spinner {
  margin-right: 12px;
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

.summary-section-card {
  animation: fadeInUp 0.6s ease-out;
}

.summary-section-card:nth-child(2) {
  animation-delay: 0.1s;
}
.summary-section-card:nth-child(3) {
  animation-delay: 0.2s;
}
.summary-section-card:nth-child(4) {
  animation-delay: 0.3s;
}
.summary-section-card:nth-child(5) {
  animation-delay: 0.4s;
}
.summary-section-card:nth-child(6) {
  animation-delay: 0.5s;
}
</style>
