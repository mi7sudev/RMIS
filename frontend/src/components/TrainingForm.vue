<template>
  <div class="training-form">
    <div class="form-header q-mb-xl">
      <div class="text-h4 text-primary text-center q-mb-sm">
        <q-icon name="psychology" size="32px" class="q-mr-sm" />
        Training & Development
      </div>
      <div class="text-subtitle1 text-grey-7 text-center">
        Add your professional training and development programs
      </div>
      <q-linear-progress :value="formProgress" color="primary" class="q-mt-md" rounded size="8px" />
      <div class="text-caption text-center q-mt-xs text-grey-6">
        {{ trainings.length }} training{{ trainings.length === 1 ? '' : 's' }} added
      </div>
    </div>

    <q-card class="form-section q-mb-lg" flat bordered>
      <q-card-section>
        <q-form ref="trainingForm" @submit.prevent="addTraining">
          <div class="row q-col-gutter-md">
            <div class="col-12 col-md-6">
              <q-input
                outlined
                label="Title of Training/Seminar/Short Course"
                v-model="training.title"
                :rules="[requiredRule]"
                clearable
                hint="Full name of the training program"
              >
                <template v-slot:prepend>
                  <q-icon name="psychology" />
                </template>
              </q-input>

              <q-select
                outlined
                label="Type of Training"
                v-model="training.type"
                :options="trainingTypes"
                :rules="[requiredRule]"
                clearable
                hint="Select the category of training"
              >
                <template v-slot:prepend>
                  <q-icon name="category" />
                </template>
              </q-select>

              <q-input
                v-if="training.type === 'Other'"
                outlined
                label="Please specify"
                v-model="otherType"
                :rules="[requiredRule]"
                clearable
                hint="Specify the type of training"
              >
                <template v-slot:prepend>
                  <q-icon name="edit" />
                </template>
              </q-input>

              <q-input
                outlined
                label="Date From"
                type="date"
                v-model="training.dateFrom"
                :rules="[requiredRule]"
                hint="Start date of the training"
              >
                <template v-slot:prepend>
                  <q-icon name="event" />
                </template>
              </q-input>
            </div>

            <div class="col-12 col-md-6">
              <q-input
                outlined
                label="Number of Hours"
                v-model="training.hours"
                type="number"
                :rules="[requiredRule, hoursRule]"
                clearable
                hint="Total training hours"
              >
                <template v-slot:prepend>
                  <q-icon name="schedule" />
                </template>
              </q-input>

              <q-input
                outlined
                label="Date To"
                type="date"
                v-model="training.dateTo"
                :rules="[requiredRule]"
                hint="End date of the training"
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
              label="Add Training"
              icon="add"
              @click="addTraining"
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
          <span class="text-h6 text-primary">Your Trainings</span>
          <q-space />
          <q-chip
            :color="trainings.length > 0 ? 'positive' : 'grey-5'"
            text-color="white"
            size="sm"
          >
            {{ trainings.length }} Record{{ trainings.length === 1 ? '' : 's' }}
          </q-chip>
        </div>
        <q-separator class="q-my-md" />

        <div v-if="loading" class="q-my-xl flex flex-center">
          <q-spinner color="primary" size="lg" />
        </div>

        <q-banner v-if="trainings.length === 0" dense class="bg-blue-1 text-primary q-mb-md">
          <template v-slot:avatar>
            <q-icon name="info" color="primary" />
          </template>
          <strong>Sample Data:</strong> The table below shows example training records. Add your own
          trainings to replace this sample data.
        </q-banner>

        <q-table
          :rows="displayRows"
          :columns="columns"
          row-key="id"
          flat
          bordered
          :pagination="{ rowsPerPage: 10 }"
          class="training-table"
        >
          <template v-slot:body-cell-dateFrom="props">
            <q-td :props="props">
              <div class="text-weight-medium">{{ formatDate(props.value) }}</div>
            </q-td>
          </template>

          <template v-slot:body-cell-dateTo="props">
            <q-td :props="props">
              <div class="text-weight-medium">{{ formatDate(props.value) }}</div>
            </q-td>
          </template>

          <template v-slot:body-cell-hours="props">
            <q-td :props="props">
              <q-chip outline color="primary" :label="`${props.value} hrs`" size="sm" />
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
                @click="removeTraining(props.row)"
                size="sm"
              >
                <q-tooltip>Remove this training</q-tooltip>
              </q-btn>
              <span v-else class="text-grey-5">Sample</span>
            </q-td>
          </template>

          <template v-slot:no-data>
            <div class="full-width row flex-center text-grey-7 q-gutter-sm">
              <q-icon size="2em" name="school" />
              <span>No trainings added yet</span>
            </div>
          </template>
        </q-table>
      </q-card-section>
      <q-separator />
      <q-card-section>
        <div class="section-header">
          <q-icon name="attach_file" size="24px" color="primary" class="q-mr-sm" />
          <span class="text-subtitle1 text-primary">Training Attachment</span>
        </div>

        <!-- Important Notice -->
        <q-banner class="bg-orange-1 text-orange-8 q-mb-md" dense rounded>
          <template v-slot:avatar>
            <q-icon name="info" color="orange" />
          </template>
          <div class="text-body2">
            <strong>Important:</strong> You can only upload once, so please combine all your
            training documents into a single PDF file.
            <br />
            <strong>Maximum file size:</strong> 50MB combined for all training attachments.
          </div>
        </q-banner>

        <!-- File Upload Section -->
        <div class="attachment-upload-section">
          <div class="row q-col-gutter-md">
            <div class="col-12">
              <q-file
                v-model="trainingFile"
                outlined
                :disable="isUploadingAttachment"
                accept=".pdf,application/pdf"
                label="Upload combined training documents (PDF)"
                hint="Select a single PDF file containing all your training certificates and records"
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
                  <q-icon v-if="trainingFile && !fileError" name="check_circle" color="positive" />
                </template>
              </q-file>
            </div>
          </div>

          <!-- File Info Display -->
          <div v-if="trainingFile && !fileError" class="file-info-card q-mt-md">
            <q-card flat bordered class="bg-blue-1">
              <q-card-section class="q-pa-md">
                <div class="row items-center q-gutter-md">
                  <q-icon name="description" size="32px" color="primary" />
                  <div class="col">
                    <div class="text-subtitle2 text-primary">{{ trainingFile.name }}</div>
                    <div class="text-caption text-grey-7">
                      Size: {{ formatFileSize(trainingFile.size) }} | Type:
                      {{ trainingFile.type || 'PDF Document' }}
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
              :disable="!trainingFile || isUploadingAttachment || fileError !== null"
              label="Submit Training Attachment"
              icon="cloud_upload"
              @click="submitTrainingAttachment"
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
          <span class="q-ml-sm">Are you sure you want to delete this training?</span>
        </q-card-section>
        <q-card-actions align="right">
          <q-btn flat label="Cancel" color="primary" v-close-popup />
          <q-btn
            flat
            label="Delete"
            color="negative"
            @click="deleteTraining"
            :loading="isDeletingTraining"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </div>
</template>

<script setup>
import { ref, watch, onMounted, computed } from 'vue'
import { useQuasar } from 'quasar'
import {
  addApplicantTraining,
  fetchApplicantTrainings,
  deleteApplicantTrainingByDocumentId,
  uploadTrainingAttachment,
} from 'src/api/fetchUsers'

const trainingForm = ref(null)
const loading = ref(true)
const isSubmitting = ref(false)
const showDeleteDialog = ref(false)
const isDeletingTraining = ref(false)
const trainingToDelete = ref(null)
const trainingFile = ref(null)
const isUploadingAttachment = ref(false)
const fileError = ref(null)
const MAX_FILE_SIZE = 50 * 1024 * 1024 // 50MB in bytes

const requiredRule = (val) => (!!val && val.toString().trim() !== '') || 'This field is required'
const hoursRule = (val) => (val && val > 0) || 'Hours must be greater than 0'

const $q = useQuasar()
const props = defineProps({
  applicantDocumentId: {
    type: String,
    required: true,
  },
  user: {
    type: Object,
    required: true,
  },
})

onMounted(async () => {
  try {
    const fetched = await fetchApplicantTrainings(props.applicantDocumentId)

    if (fetched.length > 0) {
      trainings.value = fetched.map((t) => ({
        documentId: t.documentId,
        title: t.title_of_training,
        type: t.type_of_training,
        specify_training: t.specify_training,
        dateFrom: t.inclusive_date_from,
        dateTo: t.inclusive_date_to,
        hours: t.number_hours,
      }))
      sortTrainings()
    } else {
      trainings.value = []
    }
  } catch (err) {
    console.error(err)
  } finally {
    loading.value = false
  }
})

function formatDate(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  if (isNaN(d)) return dateStr
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  const yyyy = d.getFullYear()
  return `${mm}/${dd}/${yyyy}`
}

const training = ref({
  title: '',
  hours: '',
  dateFrom: '',
  type: '',
  dateTo: '',
})

const otherType = ref('')

const trainings = ref([])
const trainingTypes = ['Technical', 'Managerial/Supervisory', 'Orientation', 'Other']

// Computed properties
const formProgress = computed(() => {
  const totalFields = 5 // title, type, hours, dateFrom, dateTo are required
  let filledFields = 0

  if (training.value.title) filledFields++
  if (training.value.type) filledFields++
  if (training.value.hours) filledFields++
  if (training.value.dateFrom) filledFields++
  if (training.value.dateTo) filledFields++

  return filledFields / totalFields
})

const columns = [
  {
    name: 'title',
    required: true,
    label: 'Training Title',
    align: 'left',
    field: 'title',
    sortable: true,
  },
  {
    name: 'type',
    label: 'Type',
    align: 'left',
    field: 'type',
    sortable: true,
  },
  {
    name: 'dateFrom',
    label: 'Date From',
    align: 'left',
    field: 'dateFrom',
    sortable: true,
  },
  {
    name: 'dateTo',
    label: 'Date To',
    align: 'left',
    field: 'dateTo',
    sortable: true,
  },
  {
    name: 'hours',
    label: 'Hours',
    align: 'center',
    field: 'hours',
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
    title: 'Data Privacy Seminar',
    type: 'Orientation',
    dateFrom: '2024-01-10',
    dateTo: '2024-01-10',
    hours: 8,
    isSample: true,
  },
  {
    id: 'sample-2',
    title: 'Leadership Training',
    type: 'Managerial/Supervisory',
    dateFrom: '2023-11-05',
    dateTo: '2023-11-06',
    hours: 16,
    isSample: true,
  },
]

const displayRows = computed(() => {
  if (trainings.value.length === 0) {
    return sampleData
  }

  return trainings.value
    .map((item, index) => ({
      id: item.documentId || `training-${index}`,
      title: item.title,
      type: item.type === 'Other' ? item.specify_training : item.type,
      dateFrom: item.dateFrom,
      dateTo: item.dateTo,
      hours: item.hours,
      isSample: false,
      ...item,
    }))
    .sort((a, b) => new Date(b.dateFrom) - new Date(a.dateFrom))
})

// Watch for "Other" selection and clear input if not selected
watch(
  () => training.value.type,
  (val) => {
    if (val !== 'Other') otherType.value = ''
  },
)
// Removed edit watcher (no edit mode)

function sortTrainings() {
  trainings.value.sort((a, b) => new Date(b.dateFrom) - new Date(a.dateFrom))
}

async function addTraining() {
  const valid = await trainingForm.value.validate()

  if (!valid) {
    $q.notify({
      type: 'warning',
      message: 'Please fill in all required fields.',
    })
    return
  }

  isSubmitting.value = true

  try {
    const trainingPayload = {
      trainingTitle: training.value.title,
      trainingType: training.value.type,
      customTrainingType: training.value.type === 'Other' ? otherType.value : null,
      dateFrom: training.value.dateFrom,
      dateTo: training.value.dateTo,
      hours: training.value.hours,
    }

    await addApplicantTraining(props.applicantDocumentId, trainingPayload)

    // Reload from backend to get fresh data with documentId
    const refreshed = await fetchApplicantTrainings(props.applicantDocumentId)
    trainings.value = refreshed.map((t) => ({
      documentId: t.documentId,
      title: t.title_of_training,
      type: t.type_of_training,
      specify_training: t.specify_training,
      dateFrom: t.inclusive_date_from,
      dateTo: t.inclusive_date_to,
      hours: t.number_hours,
    }))
    sortTrainings()

    // Reset form fields
    training.value = { title: '', hours: '', dateFrom: '', type: '', dateTo: '' }
    otherType.value = ''

    // ✅ Clear validation UI
    await trainingForm.value.resetValidation()

    $q.notify({
      type: 'positive',
      message: 'Training added successfully.',
    })
  } catch (err) {
    console.error(err)
    $q.notify({
      type: 'negative',
      message: 'Failed to add training. Please try again.',
    })
  } finally {
    isSubmitting.value = false
  }
}

async function removeTraining(item) {
  if (!item) return
  trainingToDelete.value = item
  showDeleteDialog.value = true
}

async function deleteTraining() {
  if (!trainingToDelete.value) {
    showDeleteDialog.value = false
    return
  }

  isDeletingTraining.value = true
  try {
    await deleteApplicantTrainingByDocumentId(trainingToDelete.value.documentId)
    $q.notify({ type: 'positive', message: 'Training removed successfully.' })

    const refreshed = await fetchApplicantTrainings(props.applicantDocumentId)
    trainings.value = refreshed.map((t) => ({
      documentId: t.documentId,
      title: t.title_of_training,
      type: t.type_of_training,
      specify_training: t.specify_training,
      dateFrom: t.inclusive_date_from,
      dateTo: t.inclusive_date_to,
      hours: t.number_hours,
    }))
    sortTrainings()
  } catch (err) {
    console.error('Error deleting training:', err)
    $q.notify({ type: 'negative', message: 'Failed to remove training.' })
  } finally {
    isDeletingTraining.value = false
    showDeleteDialog.value = false
    trainingToDelete.value = null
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

async function submitTrainingAttachment() {
  if (!trainingFile.value) {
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
      message: 'Uploading your training attachment...',
      timeout: 2000,
    })

    await uploadTrainingAttachment(props.applicantDocumentId, trainingFile.value)

    $q.notify({
      type: 'positive',
      message: 'Training attachment uploaded successfully!',
      actions: [
        {
          label: 'Dismiss',
          color: 'white',
        },
      ],
    })

    trainingFile.value = null
    fileError.value = null
  } catch (err) {
    console.error('Error uploading training attachment:', err)
    $q.notify({
      type: 'negative',
      message: 'Failed to upload training attachment. Please try again.',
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
.training-form {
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

.training-table {
  border-radius: 8px;
  overflow: hidden;
}

.training-table:deep(.q-table__top) {
  background: #f8f9ff;
}

.training-table:deep(.q-table thead th) {
  background: #e8eaff;
  font-weight: 600;
  color: #2d3748;
}

.training-table:deep(.q-table tbody tr:hover) {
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
