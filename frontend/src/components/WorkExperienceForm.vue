<template>
  <div class="work-experience-form">
    <div class="form-header q-mb-xl">
      <div class="text-h4 text-white text-center q-mb-sm">
        <q-icon name="work" size="32px" class="q-mr-sm" />
        Work Experience
      </div>
      <div class="text-subtitle1 text-white text-center">
        Include private employment. Start from your current work
      </div>
      <q-linear-progress :value="formProgress" color="white" class="q-mt-md" rounded size="8px" />
      <div class="text-caption text-center q-mt-xs text-white">
        {{ workExperiences.length }} work experience{{ workExperiences.length === 1 ? '' : 's' }}
        added
      </div>
    </div>

    <q-card class="form-section q-mb-lg" flat bordered>
      <q-card-section>
        <q-form ref="workForm" @submit.prevent="addWork">
          <div class="row q-col-gutter-md">
            <div class="col-12 col-md-6">
              <q-input
                outlined
                label="Position Title"
                v-model="work.positionTitle"
                :rules="[requiredRule]"
                clearable
                hint="Write in full, no abbreviations"
              >
                <template v-slot:prepend>
                  <q-icon name="badge" />
                </template>
              </q-input>

              <q-select
                outlined
                label="Status of Employment"
                v-model="work.statusOfEmployment"
                :options="employmentStatuses"
                :rules="[requiredRule]"
                clearable
                hint="Select your employment status"
              >
                <template v-slot:prepend>
                  <q-icon name="assignment_ind" />
                </template>
              </q-select>

              <q-input
                outlined
                label="Date From"
                type="date"
                v-model="work.dateFrom"
                :rules="[requiredRule]"
                hint="Start date of employment"
              >
                <template v-slot:prepend>
                  <q-icon name="event" />
                </template>
              </q-input>
            </div>

            <div class="col-12 col-md-6">
              <q-input
                outlined
                label="Company Name"
                v-model="work.companyName"
                :rules="[requiredRule]"
                clearable
                hint="Full name of the company/organization"
              >
                <template v-slot:prepend>
                  <q-icon name="business" />
                </template>
              </q-input>

              <q-select
                outlined
                label="Government Service"
                v-model="work.governmentService"
                :options="governmentServiceOptions"
                :rules="[requiredRule]"
                clearable
                hint="Is this a government position?"
              >
                <template v-slot:prepend>
                  <q-icon name="account_balance" />
                </template>
              </q-select>

              <q-input
                outlined
                label="Date To"
                type="date"
                v-model="work.dateTo"
                :rules="[requiredRule]"
                hint="End date of employment"
              >
                <template v-slot:prepend>
                  <q-icon name="event" />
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
              label="Add Work Experience"
              icon="add"
              @click="addWork"
              size="md"
            />
          </div>
        </q-form>
      </q-card-section>
    </q-card>

    <!-- Table Section -->
    <q-card class="form-section q-mt-lg" flat bordered>
      <q-card-section>
        <div class="section-header">
          <q-icon name="work_history" size="24px" color="primary" class="q-mr-sm" />
          <span class="text-subtitle1 text-grey-8">Work Experience Records</span>
        </div>
        <q-separator class="q-my-md" />

        <div v-if="loading" class="q-my-xl flex flex-center">
          <q-spinner color="primary" size="lg" />
        </div>

        <q-banner
          v-else-if="sortedWorkExperiences.length === 0"
          dense
          class="bg-blue-1 text-primary q-mb-md"
        >
          <template v-slot:avatar>
            <q-icon name="info" color="primary" />
          </template>
          <strong>Sample Data:</strong> The table below shows example work experience records. Add
          your own experience to replace this sample data.
        </q-banner>

        <q-table
          :rows="displayWorkExperiences"
          :columns="workExperienceColumns"
          row-key="documentId"
          :pagination="{ rowsPerPage: 5 }"
          :loading="loading"
          flat
          bordered
          class="work-experience-table"
        >
          <template v-slot:body-cell-dateFrom="props">
            <q-td :props="props">
              <div class="text-weight-medium">{{ formatDate(props.value) }}</div>
            </q-td>
          </template>

          <template v-slot:body-cell-dateTo="props">
            <q-td :props="props">
              <span v-if="props.value">{{ formatDate(props.value) }}</span>
              <q-chip
                v-else
                flat
                dense
                color="positive"
                text-color="white"
                label="Present"
                size="sm"
              />
            </q-td>
          </template>

          <template v-slot:body-cell-companyName="props">
            <q-td :props="props">
              <div class="text-weight-medium">{{ props.value }}</div>
            </q-td>
          </template>

          <template v-slot:body-cell-governmentService="props">
            <q-td :props="props">
              <q-chip
                :color="props.value === 'Y' ? 'primary' : 'grey-5'"
                text-color="white"
                :label="props.value === 'Y' ? 'Government' : 'Private'"
                flat
                size="sm"
              />
            </q-td>
          </template>

          <template v-slot:body-cell-actions="props">
            <q-td :props="props">
              <q-btn
                v-if="!props.row.isExample"
                flat
                round
                color="negative"
                icon="delete"
                size="sm"
                :loading="isDeleting"
                @click="confirmRemoveWork(props.row)"
              >
                <q-tooltip>Delete work experience</q-tooltip>
              </q-btn>
              <q-chip v-else color="grey-4" text-color="grey-7" label="Sample" size="sm" />
            </q-td>
          </template>

          <template v-slot:no-data>
            <div class="full-width row flex-center text-grey-7 q-gutter-sm">
              <q-icon size="2em" name="work_off" />
              <span>No work experience records found</span>
            </div>
          </template>
        </q-table>
      </q-card-section>
      <q-separator />
      <q-card-section>
        <div class="section-header">
          <q-icon name="attach_file" size="24px" color="primary" class="q-mr-sm" />
          <span class="text-subtitle1 text-primary">Work Experience Attachment</span>
        </div>

        <!-- Important Notice -->
        <q-banner class="bg-orange-1 text-orange-8 q-mb-md" dense rounded>
          <template v-slot:avatar>
            <q-icon name="info" color="orange" />
          </template>
          <div class="text-body2">
            <strong>Important:</strong> You can only upload once, so please combine all your work
            experience documents into a single PDF file.
            <br />
            <strong>Maximum file size:</strong> 50MB combined for all work experience attachments.
            <br />
            <strong>Format Guide:</strong>
            <a
              href="/downloadable/CS Form No. 212 Attachment - Work Experience Sheet.docx"
              download
              class="text-orange-9 text-weight-bold"
              style="text-decoration: underline"
            >
              Download CS Form No. 212 Attachment - Work Experience Sheet.docx
            </a>
            to follow the proper format.
          </div>
        </q-banner>

        <!-- File Upload Section -->
        <div class="attachment-upload-section">
          <div class="row q-col-gutter-md">
            <div class="col-12">
              <q-file
                v-model="workExperienceFile"
                outlined
                :disable="isUploadingAttachment"
                accept=".pdf,application/pdf"
                label="Upload combined work experience documents (PDF)"
                hint="Select a single PDF file containing all your employment certificates and records"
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
                    v-if="workExperienceFile && !fileError"
                    name="check_circle"
                    color="positive"
                  />
                </template>
              </q-file>
            </div>
          </div>

          <!-- File Info Display -->
          <div v-if="workExperienceFile && !fileError" class="file-info-card q-mt-md">
            <q-card flat bordered class="bg-blue-1">
              <q-card-section class="q-pa-md">
                <div class="row items-center q-gutter-md">
                  <q-icon name="description" size="32px" color="primary" />
                  <div class="col">
                    <div class="text-subtitle2 text-primary">{{ workExperienceFile.name }}</div>
                    <div class="text-caption text-grey-7">
                      Size: {{ formatFileSize(workExperienceFile.size) }} | Type:
                      {{ workExperienceFile.type || 'PDF Document' }}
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
              :disable="!workExperienceFile || isUploadingAttachment || fileError !== null"
              label="Submit Work Experience Attachment"
              icon="cloud_upload"
              @click="submitWorkExperienceAttachment"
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

    <q-dialog v-model="showDeleteDialog" persistent>
      <q-card>
        <q-card-section class="row items-center">
          <q-avatar icon="warning" color="negative" text-color="white" />
          <span class="q-ml-sm">Are you sure you want to delete this work experience?</span>
        </q-card-section>
        <q-card-actions align="right">
          <q-btn flat label="Cancel" color="primary" v-close-popup />
          <q-btn flat label="Delete" color="negative" @click="deleteWork" :loading="isDeleting" />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useQuasar } from 'quasar'
import {
  fetchApplicantWorkExperiences,
  addApplicantWorkExperience,
  deleteApplicantWorkExperienceByDocumentId,
  uploadWorkExperienceAttachment,
} from 'src/api/fetchUsers'

const $q = useQuasar()
const loading = ref(false)
const isSubmitting = ref(false)
const isDeleting = ref(false)
const showDeleteDialog = ref(false)
const workToDelete = ref(null)
const workExperienceFile = ref(null)
const isUploadingAttachment = ref(false)
const fileError = ref(null)
const MAX_FILE_SIZE = 50 * 1024 * 1024 // 50MB in bytes

const workExperienceColumns = [
  {
    name: 'dateFrom',
    required: true,
    label: 'Start Date',
    align: 'left',
    field: 'dateFrom',
    sortable: true,
  },
  {
    name: 'dateTo',
    required: true,
    label: 'End Date',
    align: 'left',
    field: 'dateTo',
    sortable: true,
  },
  {
    name: 'positionTitle',
    required: true,
    label: 'Position',
    align: 'left',
    field: 'positionTitle',
    sortable: true,
  },
  {
    name: 'companyName',
    required: true,
    label: 'Company',
    align: 'left',
    field: 'companyName',
    sortable: true,
  },
  {
    name: 'statusOfEmployment',
    required: true,
    label: 'Employment Status',
    align: 'left',
    field: 'statusOfEmployment',
    sortable: true,
  },
  {
    name: 'governmentService',
    required: true,
    label: 'Service Type',
    align: 'center',
    field: 'governmentService',
    sortable: true,
  },
  {
    name: 'actions',
    label: 'Action',
    field: 'actions',
    align: 'center',
    sortable: false,
  },
]

const displayWorkExperiences = computed(() => {
  if (sortedWorkExperiences.value.length > 0) {
    return sortedWorkExperiences.value.map((exp) => ({
      ...exp,
      isExample: false,
    }))
  }

  // Return example data when no real data exists
  return [
    {
      dateFrom: '2022-01-01',
      dateTo: '2023-12-31',
      positionTitle: 'Software Engineer',
      companyName: 'Google Philippines',
      statusOfEmployment: 'Regular',
      governmentService: 'N',
      isExample: true,
    },
    {
      dateFrom: '2021-06-01',
      dateTo: '2021-12-31',
      positionTitle: 'Intern',
      companyName: 'DICT',
      statusOfEmployment: 'Government Internship Program',
      governmentService: 'Y',
      isExample: true,
    },
  ]
})

// Form Validation Rule
const requiredRule = (val) =>
  val && val.toString().trim() !== '' ? true : 'This field is required'
function calculateYearDecimal(from, to) {
  const start = new Date(from)
  const end = new Date(to)

  if (isNaN(start.getTime()) || isNaN(end.getTime()) || end <= start) {
    return 0 // or return null if your API allows it
  }

  const millisecondsInYear = 1000 * 60 * 60 * 24 * 365.25
  const diff = end - start
  return parseFloat((diff / millisecondsInYear).toFixed(2))
}

// Static Options
const employmentStatuses = [
  'Regular',
  'Temporary',
  'Contract of Service',
  'Contractual',
  'Job Order',
  'Government Internship Program',
]

const governmentServiceOptions = ['Y', 'N']

// Props
const { applicantDocumentId } = defineProps({
  user: Object,
  applicantDocumentId: String,
})

// Data
const workForm = ref(null)
const workExperiences = ref([])
const work = ref({
  positionTitle: '',
  statusOfEmployment: '',
  dateFrom: '',
  companyName: '',
  governmentService: '',
  dateTo: '',
})

// Edit state removed (no inline editing required)

// Lifecycle
onMounted(async () => {
  await loadWorkExperiences()
})

// Load Function
async function loadWorkExperiences() {
  loading.value = true
  try {
    const data = await fetchApplicantWorkExperiences(applicantDocumentId)
    workExperiences.value = data
  } catch {
    $q.notify({
      type: 'negative',
      message: 'Failed to load work experience.',
    })
  } finally {
    loading.value = false
  }
}

// Computed
const sortedWorkExperiences = computed(() => {
  return [...workExperiences.value].sort((a, b) => new Date(b.dateFrom) - new Date(a.dateFrom))
})

// Helpers
function formatDate(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  if (isNaN(d)) return dateStr
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  const yyyy = d.getFullYear()
  return `${mm}-${dd}-${yyyy}`
}

// Add Work Experience
async function addWork() {
  const valid = await workForm.value.validate()

  if (!valid) {
    $q.notify({
      type: 'warning',
      message: 'Please fill in all required fields.',
    })
    return
  }

  isSubmitting.value = true
  try {
    const yearDecimal = calculateYearDecimal(work.value.dateFrom, work.value.dateTo)

    const payload = {
      ...work.value,
      year_decimal: yearDecimal,
    }

    await addApplicantWorkExperience(applicantDocumentId, payload)

    await loadWorkExperiences()

    work.value = {
      positionTitle: '',
      statusOfEmployment: '',
      dateFrom: '',
      companyName: '',
      governmentService: '',
      dateTo: '',
    }

    // ✅ Clear validation UI
    await workForm.value.resetValidation()

    $q.notify({ type: 'positive', message: 'Work experience added successfully!' })
  } catch (err) {
    console.error('❌ Error posting work experience:', err)
    $q.notify({ type: 'negative', message: 'Failed to add work experience.' })
  } finally {
    isSubmitting.value = false
  }
}

function confirmRemoveWork(item) {
  workToDelete.value = item
  showDeleteDialog.value = true
}

async function deleteWork() {
  if (!workToDelete.value || !workToDelete.value.documentId) {
    showDeleteDialog.value = false
    return
  }

  isDeleting.value = true
  try {
    await deleteApplicantWorkExperienceByDocumentId(workToDelete.value.documentId)
    $q.notify({ type: 'positive', message: 'Work experience removed successfully!' })
    await loadWorkExperiences()
  } catch (err) {
    console.error('Error deleting work experience:', err)
    $q.notify({ type: 'negative', message: 'Failed to remove work experience.' })
  } finally {
    isDeleting.value = false
    showDeleteDialog.value = false
    workToDelete.value = null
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

async function submitWorkExperienceAttachment() {
  if (!workExperienceFile.value) {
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
      message: 'Uploading your work experience attachment...',
      timeout: 2000,
    })

    await uploadWorkExperienceAttachment(applicantDocumentId, workExperienceFile.value)

    $q.notify({
      type: 'positive',
      message: 'Work experience attachment uploaded successfully!',
      actions: [
        {
          label: 'Dismiss',
          color: 'white',
        },
      ],
    })

    workExperienceFile.value = null
    fileError.value = null
  } catch (err) {
    console.error('Error uploading work experience attachment:', err)
    $q.notify({
      type: 'negative',
      message: 'Failed to upload work experience attachment. Please try again.',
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
</script>

<style scoped>
.work-experience-form {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 16px;
  padding-bottom: 2rem;
}

.work-experience-table {
  border-radius: 8px;
  overflow: hidden;
}

.work-experience-table:deep(.q-table__top) {
  background: #f8f9ff;
}

.work-experience-table:deep(.q-table thead th) {
  background: #e8eaff;
  font-weight: 600;
  color: #2d3748;
}

.work-experience-table:deep(.q-table tbody tr:hover) {
  background: #f7fafc;
}

.section-header {
  display: flex;
  align-items: center;
  margin-bottom: 1rem;
}

.section-header .text-h6 {
  margin: 0;
  font-weight: 600;
}

.q-table__title {
  font-size: 1.25rem;
  font-weight: 600;
  color: #1976d2;
}

.q-table__top {
  padding: 16px 16px 0;
}

.q-table__bottom {
  padding: 8px 16px;
}

.q-table__card {
  box-shadow: none;
  border: 1px solid #e0e0e0;
}

.q-table__container {
  border-radius: 8px;
  overflow: hidden;
}

.q-table__grid-item {
  padding: 8px;
}

.q-table__grid-item-card {
  height: 100%;
}

.q-table__grid-item-row + .q-table__grid-item-row {
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid #f0f0f0;
}

.q-table__grid-item-title {
  font-weight: 500;
  color: #555;
}

.q-table__grid-item-value {
  font-weight: 500;
  color: #000;
}

.q-table__grid-item-actions {
  margin-top: 8px;
  display: flex;
  justify-content: flex-end;
}

@media (max-width: 600px) {
  .work-experience-table :deep(thead) {
    display: none;
  }

  .work-experience-table :deep(tbody td) {
    padding: 8px 12px;
  }

  .work-experience-table :deep(td:before) {
    content: attr(data-label);
    font-weight: 500;
    display: block;
    margin-bottom: 4px;
    color: #666;
    font-size: 0.8rem;
  }

  .work-experience-table :deep(td) {
    display: flex;
    flex-direction: column;
    padding: 12px 16px;
    border-bottom: 1px solid #f0f0f0;
  }

  .work-experience-table :deep(.q-table__bottom) {
    justify-content: center;
  }

  .work-experience-table :deep(.q-table__control) {
    padding: 8px 0;
  }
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
.custom-table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 32px;
  background: #f6f8fd;
}
.custom-table th,
.custom-table td {
  border: 1px solid #ccc;
  padding: 8px 12px;
  text-align: left;
}
.custom-table th {
  background: #e0e4f6;
  font-weight: bold;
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
