<template>
  <div class="eligibility-form">
    <div class="form-header q-mb-xl">
      <div class="text-h4 text-white text-center q-mb-sm">
        <q-icon name="verified" size="32px" class="q-mr-sm" />
        Government & Professional Examinations
      </div>
      <div class="text-subtitle1 text-white text-center">
        Add your professional qualifications and examination results
      </div>
      <q-linear-progress :value="formProgress" color="white" class="q-mt-md" rounded size="8px" />
      <div class="text-caption text-center q-mt-xs text-white">
        {{ eligibilities.length }} eligibilit{{ eligibilities.length === 1 ? 'y' : 'ies' }} added
      </div>
    </div>

    <q-card class="form-section q-mb-lg" flat bordered>
      <q-card-section>
        <q-form ref="eligibilityForm" @submit.prevent="submitEligibility">
          <div class="row q-col-gutter-md">
            <div class="col-12 col-md-6">
              <q-select
                outlined
                label="Title of Eligibility"
                v-model="eligibility.title"
                :options="eligibilityTitles"
                option-label="name"
                option-value="documentId"
                emit-value
                map-options
                :rules="[requiredRule]"
                clearable
                hint="Select your professional examination"
              >
                <template v-slot:prepend>
                  <q-icon name="verified" />
                </template>
              </q-select>
            </div>

            <div class="col-12 col-md-6">
              <q-input
                outlined
                label="Rating"
                v-model="formattedRating"
                type="text"
                @blur="onRatingBlur"
                @focus="onRatingFocus"
                :rules="[requiredRule, ratingRule]"
                clearable
                hint="Enter your examination score (0-100)"
              >
                <template v-slot:prepend>
                  <q-icon name="grade" />
                </template>
              </q-input>
            </div>

            <div class="col-12 col-md-6">
              <q-input
                outlined
                label="Date of Examination"
                v-model="eligibility.examDate"
                :rules="[requiredRule]"
                readonly
                @click="showExamDatePicker = true"
                hint="When did you take the exam?"
              >
                <template v-slot:prepend>
                  <q-icon name="event" />
                </template>
                <template v-slot:append>
                  <q-icon
                    name="calendar_today"
                    class="cursor-pointer"
                    @click="showExamDatePicker = true"
                  />
                </template>
              </q-input>
            </div>

            <div class="col-12 col-md-6">
              <q-input
                outlined
                label="Place of Examination"
                v-model="eligibility.examPlace"
                :rules="[requiredRule]"
                clearable
                hint="City or region where you took the exam"
              >
                <template v-slot:prepend>
                  <q-icon name="location_on" />
                </template>
              </q-input>
            </div>

            <div class="col-12 col-md-6">
              <q-input
                outlined
                label="License Number"
                v-model="eligibility.license"
                clearable
                hint="Optional - if applicable"
              >
                <template v-slot:prepend>
                  <q-icon name="badge" />
                </template>
              </q-input>
            </div>

            <div class="col-12 col-md-6">
              <q-input
                outlined
                label="Date of Validity"
                v-model="eligibility.validityDate"
                readonly
                @click="showValidityDatePicker = true"
                clearable
                hint="Optional - license expiration date"
              >
                <template v-slot:prepend>
                  <q-icon name="schedule" />
                </template>
                <template v-slot:append>
                  <q-icon
                    name="calendar_today"
                    class="cursor-pointer"
                    @click="showValidityDatePicker = true"
                  />
                </template>
              </q-input>
            </div>
          </div>

          <div class="text-center q-mt-lg">
            <q-btn
              :loading="isSubmitting"
              :disable="isSubmitting"
              unelevated
              color="primary"
              label="Add Eligibility"
              icon="add"
              @click="submitEligibility"
              size="md"
            />
          </div>
        </q-form>
      </q-card-section>
    </q-card>

    <q-card class="form-section" flat bordered>
      <q-card-section>
        <div class="section-header">
          <q-icon name="list_alt" size="24px" color="primary" class="q-mr-sm" />
          <span class="text-h6 text-primary">Your Eligibilities</span>
          <q-space />
          <q-chip
            :color="eligibilities.length > 0 ? 'positive' : 'grey-5'"
            text-color="white"
            size="sm"
          >
            {{ eligibilities.length }} Record{{ eligibilities.length === 1 ? '' : 's' }}
          </q-chip>
        </div>
        <q-separator class="q-my-md" />

        <q-banner v-if="eligibilities.length === 0" dense class="bg-blue-1 text-primary q-mb-md">
          <template v-slot:avatar>
            <q-icon name="info" color="primary" />
          </template>
          <strong>Sample Data:</strong> The table below shows example eligibility records. Add your
          own eligibilities to replace this sample data.
        </q-banner>

        <q-table
          :rows="displayRows"
          :columns="columns"
          row-key="id"
          flat
          bordered
          :pagination="{ rowsPerPage: 10 }"
          class="eligibility-table"
        >
          <template v-slot:body-cell-rating="props">
            <q-td :props="props">
              <q-chip :color="getRatingColor(props.value)" text-color="white" size="sm">
                {{ props.value }}%
              </q-chip>
            </q-td>
          </template>

          <template v-slot:body-cell-actions="props">
            <q-td :props="props">
              <q-btn
                v-if="!props.row.isSample"
                flat
                round
                color="negative"
                icon="delete"
                @click="removeEligibility(props.row)"
                size="sm"
              >
                <q-tooltip>Remove this eligibility</q-tooltip>
              </q-btn>
              <span v-else class="text-grey-5">Sample</span>
            </q-td>
          </template>

          <template v-slot:no-data>
            <div class="full-width row flex-center text-grey-7 q-gutter-sm">
              <q-icon size="2em" name="school" />
              <span>No eligibilities added yet</span>
            </div>
          </template>
        </q-table>
      </q-card-section>
      <q-separator />
      <q-card-section>
        <div class="section-header">
          <q-icon name="attach_file" size="24px" color="primary" class="q-mr-sm" />
          <span class="text-subtitle1 text-primary">Eligibility Attachment</span>
        </div>

        <!-- Important Notice -->
        <q-banner class="bg-orange-1 text-orange-8 q-mb-md" dense rounded>
          <template v-slot:avatar>
            <q-icon name="info" color="orange" />
          </template>
          <div class="text-body2">
            <strong>Important:</strong> You can only upload once, so please combine all your
            eligibility documents into a single PDF file.
            <br />
            <strong>Maximum file size:</strong> 50MB combined for all eligibility attachments.
          </div>
        </q-banner>

        <!-- File Upload Section -->
        <div class="attachment-upload-section">
          <div class="row q-col-gutter-md">
            <div class="col-12">
              <q-file
                v-model="eligibilityFile"
                outlined
                :disable="isUploadingAttachment"
                accept=".pdf,application/pdf"
                label="Upload combined eligibility documents (PDF)"
                hint="Select a single PDF file containing all your eligibility certificates and results"
                :clearable="true"
                :error="fileError !== null"
                :error-message="fileError"
                @update:model-value="validateFileSize"
                class="file-input-enhanced"
              >
                <template v-slot:prepend>
                  <q-icon name="picture_as_pdf" color="red-6" />
                </template>
                <template v-slot:append>
                  <q-icon
                    v-if="eligibilityFile && !fileError"
                    name="check_circle"
                    color="positive"
                  />
                </template>
              </q-file>
            </div>
          </div>

          <!-- File Info Display -->
          <div v-if="eligibilityFile && !fileError" class="file-info-card q-mt-md">
            <q-card flat bordered class="bg-blue-1">
              <q-card-section class="q-pa-md">
                <div class="row items-center q-gutter-md">
                  <q-icon name="description" size="32px" color="primary" />
                  <div class="col">
                    <div class="text-subtitle2 text-primary">{{ eligibilityFile.name }}</div>
                    <div class="text-caption text-grey-7">
                      Size: {{ formatFileSize(eligibilityFile.size) }} | Type:
                      {{ eligibilityFile.type || 'PDF Document' }}
                    </div>
                  </div>
                  <q-circular-progress
                    v-if="isUploadingAttachment"
                    indeterminate
                    size="32px"
                    color="primary"
                  />
                </div>
              </q-card-section>
            </q-card>
          </div>

          <!-- Submit Button Section -->
          <div class="text-center q-mt-lg">
            <q-btn
              color="primary"
              unelevated
              size="lg"
              :loading="isUploadingAttachment"
              :disable="!eligibilityFile || isUploadingAttachment || fileError !== null"
              label="Submit Eligibility Attachment"
              icon="cloud_upload"
              @click="submitEligibilityAttachment"
              class="submit-attachment-btn"
            >
              <template v-slot:loading>
                <q-spinner-hourglass class="on-left" />
                Uploading...
              </template>
            </q-btn>
          </div>
        </div>
      </q-card-section>
    </q-card>

    <!-- Date Picker Dialogs -->
    <q-dialog v-model="showExamDatePicker">
      <q-date v-model="eligibility.examDate" mask="YYYY-MM-DD" color="primary">
        <div class="row items-center justify-end">
          <q-btn v-close-popup label="Cancel" color="primary" flat />
          <q-btn v-close-popup label="OK" color="primary" flat />
        </div>
      </q-date>
    </q-dialog>

    <q-dialog v-model="showValidityDatePicker">
      <q-date v-model="eligibility.validityDate" mask="YYYY-MM-DD" color="primary">
        <div class="row items-center justify-end">
          <q-btn v-close-popup label="Cancel" color="primary" flat />
          <q-btn v-close-popup label="OK" color="primary" flat />
        </div>
      </q-date>
    </q-dialog>

    <q-dialog v-model="showDeleteDialog" persistent>
      <q-card>
        <q-card-section class="row items-center">
          <q-avatar icon="warning" color="negative" text-color="white" />
          <span class="q-ml-sm">Are you sure you want to delete this eligibility?</span>
        </q-card-section>
        <q-card-actions align="right">
          <q-btn flat label="Cancel" color="primary" v-close-popup />
          <q-btn
            flat
            label="Delete"
            color="negative"
            @click="deleteEligibility"
            :loading="isDeletingEligibility"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, computed } from 'vue'
import {
  fetchEligibilityTitles,
  fetchApplicantEligibilities,
  submitApplicantEligibility,
  deleteEligibilityByDocumentId,
  uploadEligibilityAttachment,
} from 'src/api/fetchUsers.js'
import { useQuasar } from 'quasar'
const eligibilityForm = ref(null)
const showExamDatePicker = ref(false)
const showValidityDatePicker = ref(false)
const showDeleteDialog = ref(false)
const isDeletingEligibility = ref(false)
const eligibilityToDelete = ref(null)

const props = defineProps({
  user: Object,
  applicantId: String,
})
const isSubmitting = ref(false)
const eligibilityFile = ref(null)
const isUploadingAttachment = ref(false)
const fileError = ref(null)
const MAX_FILE_SIZE = 50 * 1024 * 1024 // 50MB in bytes

const $q = useQuasar()
const eligibilityTitles = ref([])
const eligibilities = ref([])

const requiredRule = (val) =>
  val && val.toString().trim() !== '' ? true : 'This field is required'

const ratingRule = (val) => {
  if (!val) return true
  const num = parseFloat(val.replace('%', ''))
  return (num >= 0 && num <= 100) || 'Rating must be between 0 and 100'
}

const eligibility = ref({
  title: '',
  rating: '',
  examDate: '',
  examPlace: '',
  license: '',
  validityDate: '',
})

const formattedRating = ref('')
watch(
  () => eligibility.value.rating,
  (val) => {
    formattedRating.value = val !== '' ? `${val}%` : ''
  },
  { immediate: true },
)
function onRatingFocus() {
  formattedRating.value = formattedRating.value.replace('%', '')
}
function onRatingBlur() {
  const num = parseFloat(formattedRating.value)
  eligibility.value.rating = isNaN(num) ? '' : num.toString()
  formattedRating.value = eligibility.value.rating ? `${eligibility.value.rating}%` : ''
}

async function fetchEligibilities() {
  const data = await fetchApplicantEligibilities(props.applicantId)
  // data.forEach((item, idx) => {
  //   console.log(`Eligibility #${idx + 1}:`, item)
  // })
  eligibilities.value = data
}

async function submitEligibility() {
  if (isSubmitting.value) return

  const valid = await eligibilityForm.value.validate()

  if (!valid) {
    $q.notify({
      type: 'warning',
      message: 'Please fill in all required fields.',
    })
    return
  }

  isSubmitting.value = true

  try {
    await submitApplicantEligibility(props.applicantId, eligibility.value, eligibilityTitles.value)

    $q.notify({ type: 'positive', message: 'Eligibility added successfully!' })

    // Reset fields
    eligibility.value = {
      title: '',
      rating: '',
      examDate: '',
      examPlace: '',
      license: '',
      validityDate: '',
    }
    formattedRating.value = ''

    // ✅ Clear validation errors
    await eligibilityForm.value.resetValidation()

    // Refresh table
    await fetchEligibilities()
  } catch (err) {
    console.error('Error adding eligibility:', err)
    $q.notify({ type: 'negative', message: 'Failed to add eligibility.' })
  } finally {
    isSubmitting.value = false
  }
}

const formProgress = computed(() => {
  const totalFields = 4 // title, rating, examDate, examPlace are required
  let filledFields = 0

  if (eligibility.value.title) filledFields++
  if (eligibility.value.rating) filledFields++
  if (eligibility.value.examDate) filledFields++
  if (eligibility.value.examPlace) filledFields++

  return filledFields / totalFields
})

const columns = [
  {
    name: 'title',
    required: true,
    label: 'Title of Eligibility',
    align: 'left',
    field: 'title',
    sortable: true,
  },
  {
    name: 'examDate',
    label: 'Date of Examination',
    align: 'left',
    field: 'examDate',
    sortable: true,
    format: (val) => formatDate(val),
  },
  {
    name: 'examPlace',
    label: 'Place of Examination',
    align: 'left',
    field: 'examPlace',
    sortable: true,
  },
  {
    name: 'license',
    label: 'License No.',
    align: 'left',
    field: 'license',
    format: (val) => val || '-',
  },
  {
    name: 'validityDate',
    label: 'Date of Validity',
    align: 'left',
    field: 'validityDate',
    format: (val) => formatDate(val),
  },
  {
    name: 'rating',
    label: 'Rating',
    align: 'center',
    field: 'rating',
    sortable: true,
  },
  {
    name: 'actions',
    label: 'Actions',
    align: 'center',
    field: 'actions',
  },
]

const sampleData = [
  {
    id: 'sample-1',
    title: 'CSE Professional',
    examDate: '2025-03-02',
    examPlace: 'NCR',
    license: '',
    validityDate: '',
    rating: 80.5,
    isSample: true,
  },
  {
    id: 'sample-2',
    title: 'LET',
    examDate: '2024-10-05',
    examPlace: 'Region IV-A',
    license: '',
    validityDate: '',
    rating: 85.0,
    isSample: true,
  },
  {
    id: 'sample-3',
    title: 'BAR Exam',
    examDate: '2023-11-15',
    examPlace: 'Manila',
    license: '',
    validityDate: '',
    rating: 82.3,
    isSample: true,
  },
]

const displayRows = computed(() => {
  if (eligibilities.value.length === 0) {
    return sampleData
  }

  return eligibilities.value
    .map((item, index) => ({
      id: item.documentId || `eligibility-${index}`,
      title: getEligibilityTitle(item.title),
      examDate: item.examDate,
      examPlace: item.examPlace,
      license: item.license || '',
      validityDate: item.validityDate || '',
      rating: parseFloat(item.rating),
      isSample: false,
      ...item,
    }))
    .sort((a, b) => new Date(b.examDate) - new Date(a.examDate))
})

function formatDate(dateStr) {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return `${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}-${date.getFullYear()}`
}

function getEligibilityTitle(titleId) {
  const title = eligibilityTitles.value.find((t) => t.documentId === titleId)
  return title ? title.name : titleId
}

function getRatingColor(rating) {
  if (rating >= 90) return 'positive'
  if (rating >= 80) return 'primary'
  if (rating >= 75) return 'warning'
  return 'negative'
}
async function removeEligibility(item) {
  if (!item) return
  eligibilityToDelete.value = item
  showDeleteDialog.value = true
}

async function deleteEligibility() {
  if (!eligibilityToDelete.value) {
    showDeleteDialog.value = false
    return
  }

  const item = eligibilityToDelete.value
  const parentDocId = item.documentId
  const eligibilityDocIds =
    item.specific_eligibilities?.map((e) => e.documentId).join(', ') || ''

  console.log('Parent documentId:', parentDocId)

  isDeletingEligibility.value = true
  try {
    // 🔒 JWT-authenticated - no applicantId parameter needed
    await deleteEligibilityByDocumentId(parentDocId, eligibilityDocIds)
    $q.notify({ type: 'positive', message: 'Eligibility removed successfully!' })
    await fetchEligibilities()
  } catch (err) {
    console.error('Error deleting eligibility:', err)
    $q.notify({ type: 'negative', message: 'Failed to remove eligibility.' })
  } finally {
    isDeletingEligibility.value = false
    showDeleteDialog.value = false
    eligibilityToDelete.value = null
  }
}
function validateFileSize(file) {
  if (!file) {
    fileError.value = null
    return
  }

  if (file.size > MAX_FILE_SIZE) {
    fileError.value = `File size (${formatFileSize(file.size)}) exceeds the maximum limit of 50MB`
    $q.notify({
      type: 'negative',
      message: 'File too large! Maximum size allowed is 50MB.',
      position: 'top',
    })
  } else {
    fileError.value = null
  }
}

function formatFileSize(bytes) {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

async function submitEligibilityAttachment() {
  if (!eligibilityFile.value) {
    $q.notify({ type: 'warning', message: 'Please select a PDF file to upload.' })
    return
  }

  if (fileError.value) {
    $q.notify({ type: 'negative', message: 'Please fix the file error before uploading.' })
    return
  }

  try {
    isUploadingAttachment.value = true

    $q.notify({
      type: 'info',
      message: 'Uploading your eligibility attachment...',
      timeout: 2000,
    })

    await uploadEligibilityAttachment(props.applicantId, eligibilityFile.value)

    $q.notify({
      type: 'positive',
      message: 'Eligibility attachment uploaded successfully!',
      actions: [
        {
          label: 'Dismiss',
          color: 'white',
        },
      ],
    })

    eligibilityFile.value = null
    fileError.value = null
  } catch (err) {
    console.error('Error uploading eligibility attachment:', err)
    $q.notify({
      type: 'negative',
      message: 'Failed to upload eligibility attachment. Please try again.',
      actions: [
        {
          label: 'Dismiss',
          color: 'white',
        },
      ],
    })
  } finally {
    isUploadingAttachment.value = false
  }
}

onMounted(async () => {
  eligibilityTitles.value = await fetchEligibilityTitles()
  fetchEligibilities()
})
</script>

<style scoped>
.eligibility-form {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 16px;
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
.q-input,
.q-select {
  margin-bottom: 16px;
}

.q-input:deep(.q-field__control) {
  border-radius: 8px;
}

.q-select:deep(.q-field__control) {
  border-radius: 8px;
}

.eligibility-table {
  border-radius: 8px;
  overflow: hidden;
}

.eligibility-table:deep(.q-table__top) {
  background: #f8f9ff;
}

.eligibility-table:deep(.q-table thead th) {
  background: #e8eaff;
  font-weight: 600;
  color: #2d3748;
}

.eligibility-table:deep(.q-table tbody tr:hover) {
  background: #f7fafc;
}

/* Animation for progress bar */
.q-linear-progress {
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0% {
    opacity: 1;
  }
  50% {
    opacity: 0.8;
  }
  100% {
    opacity: 1;
  }
}

/* Custom chip styling */
.q-chip {
  font-weight: 500;
}

/* Button hover effects */
.q-btn {
  transition: all 0.2s ease;
}

.q-btn:hover {
  transform: translateY(-1px);
}

/* Enhanced Attachment Section Styles */
.attachment-upload-section {
  padding: 1rem;
  background: #fafbfc;
  border-radius: 12px;
  border: 1px solid #e1e5e9;
}

.file-input-enhanced:deep(.q-field__control) {
  border-radius: 8px;
  border: 2px dashed #d1d5db;
  background: white;
  transition: all 0.3s ease;
}

.file-input-enhanced:deep(.q-field__control):hover {
  border-color: #3b82f6;
  background: #f8faff;
}

.file-input-enhanced:deep(.q-field--focused .q-field__control) {
  border-color: #3b82f6;
  border-style: solid;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.file-info-card {
  animation: slideIn 0.3s ease-out;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.submit-attachment-btn {
  min-width: 250px;
  padding: 12px 24px;
  border-radius: 8px;
  font-weight: 600;
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
  transition: all 0.3s ease;
}

.submit-attachment-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(59, 130, 246, 0.4);
}

.submit-attachment-btn:active {
  transform: translateY(0);
}

/* Banner styling enhancements */
.q-banner {
  border-left: 4px solid #f59e0b;
}

/* File size error styling */
.q-field--error:deep(.q-field__control) {
  border-color: #ef4444 !important;
}

/* Loading state enhancements */
.q-btn--loading {
  pointer-events: none;
}

/* Responsive adjustments */
@media (max-width: 600px) {
  .submit-attachment-btn {
    min-width: 100%;
    margin-top: 1rem;
  }

  .attachment-upload-section {
    padding: 0.75rem;
  }
}
</style>
