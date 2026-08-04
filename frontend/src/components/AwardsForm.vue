<template>
  <div class="awards-form">
    <div class="form-header q-mb-xl">
      <div class="text-h4 text-white text-center q-mb-sm">
        <q-icon name="emoji_events" size="32px" class="q-mr-sm" />
        Awards & Accomplishments
      </div>
      <div class="text-subtitle1 text-white text-center">
        Add your awards, recognitions, and outstanding accomplishments
      </div>
      <q-linear-progress :value="formProgress" color="white" class="q-mt-md" rounded size="8px" />
      <div class="text-caption text-center q-mt-xs text-white">
        {{ recognitions.length }} award{{ recognitions.length === 1 ? '' : 's' }} added
      </div>
    </div>

    <q-card class="form-section q-mb-lg" flat bordered>
      <q-card-section>
        <q-form ref="formRef" @submit.prevent="addRecognition">
          <div class="row q-col-gutter-md">
            <div class="col-12 col-md-6">
              <q-select
                outlined
                label="Recognition Type"
                v-model="recognition.recognition_type"
                :options="recognitionTypeOptions"
                :rules="[requiredRule('Recognition Type')]"
                clearable
                hint="Select the type of recognition"
              >
                <template v-slot:prepend>
                  <q-icon name="category" />
                </template>
              </q-select>

              <q-input
                v-if="recognition.recognition_type"
                outlined
                label="Recognition Details"
                v-model="recognition.recognition_details"
                :rules="[requiredRule('Recognition Details')]"
                clearable
                hint="Describe the recognition or award"
              >
                <template v-slot:prepend>
                  <q-icon name="description" />
                </template>
              </q-input>

              <q-select
                v-if="recognition.recognition_type"
                outlined
                label="Scope"
                v-model="recognition.recognition_scope"
                :options="recognitionScopeOptions"
                :rules="[requiredRule('Recognition Scope')]"
                clearable
                hint="Select the scope of recognition"
              >
                <template v-slot:prepend>
                  <q-icon name="public" />
                </template>
              </q-select>

              <q-select
                v-if="recognition.recognition_type === 'Award'"
                outlined
                label="Award Type"
                v-model="recognition.award_type"
                :options="awardTypeOptions"
                :rules="[requiredRule('Award Type')]"
                clearable
                hint="Internal or external award"
              >
                <template v-slot:prepend>
                  <q-icon name="workspace_premium" />
                </template>
              </q-select>

              <q-select
                v-if="showRecognitionCategory"
                outlined
                label="Category"
                v-model="recognition.recognition_category"
                :options="recognitionCategoryOptions"
                :rules="[requiredRule('Recognition Category')]"
                clearable
                hint="Select the category"
              >
                <template v-slot:prepend>
                  <q-icon name="label" />
                </template>
              </q-select>
            </div>

            <div class="col-12 col-md-6">
              <q-select
                v-if="showRecognitionSubcategory"
                outlined
                label="Recognition Subcategory"
                v-model="recognition.recognition_subcategory"
                :options="recognitionSubcategoryOptions"
                :rules="[requiredRule('Recognition Subcategory')]"
                clearable
                hint="Select the subcategory"
              >
                <template v-slot:prepend>
                  <q-icon name="label_outline" />
                </template>
              </q-select>

              <q-input
                v-if="recognition.recognition_category !== 'Commercialized technology'"
                outlined
                label="Awarding Body/Provider"
                v-model="recognition.recognition_provider"
                :rules="[requiredRule('Provider')]"
                clearable
                hint="Organization that granted the award"
              >
                <template v-slot:prepend>
                  <q-icon name="business" />
                </template>
              </q-input>

              <q-input
                v-if="recognition.recognition_category !== 'Commercialized technology'"
                outlined
                label="Date Granted"
                type="date"
                v-model="recognition.date_granted"
                :rules="[requiredRule('Date Granted')]"
                hint="When was this award granted?"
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
              label="Add Recognition"
              icon="add"
              @click="addRecognition"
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
          <span class="text-h6 text-primary">Your Awards</span>
          <q-space />
          <q-chip
            :color="recognitions.length > 0 ? 'positive' : 'grey-5'"
            text-color="white"
            size="sm"
          >
            {{ recognitions.length }} Record{{ recognitions.length === 1 ? '' : 's' }}
          </q-chip>
        </div>
        <q-separator class="q-my-md" />

        <div v-if="loading" class="q-my-xl flex flex-center">
          <q-spinner color="primary" size="lg" />
        </div>

        <q-banner v-if="recognitions.length === 0" dense class="bg-blue-1 text-primary q-mb-md">
          <template v-slot:avatar>
            <q-icon name="info" color="primary" />
          </template>
          <strong>Sample Data:</strong> The table below shows example award records. Add your own
          awards to replace this sample data.
        </q-banner>

        <q-table
          :rows="displayRows"
          :columns="columns"
          row-key="id"
          :pagination="{ rowsPerPage: 5 }"
          :loading="loading"
          flat
          bordered
          class="awards-table"
        >
          <template v-slot:body-cell-type="props">
            <q-td :props="props">
              <q-chip
                :color="props.value === 'Award' ? 'primary' : 'secondary'"
                text-color="white"
                :label="props.value"
                size="sm"
              />
            </q-td>
          </template>

          <template v-slot:body-cell-details="props">
            <q-td :props="props">
              <div class="text-weight-medium">{{ props.value }}</div>
            </q-td>
          </template>

          <template v-slot:body-cell-scope="props">
            <q-td :props="props">
              <q-chip outline color="primary" :label="props.value" size="sm" />
            </q-td>
          </template>

          <template v-slot:body-cell-category="props">
            <q-td :props="props">
              <div class="text-weight-medium">{{ props.value }}</div>
            </q-td>
          </template>

          <template v-slot:body-cell-provider="props">
            <q-td :props="props">
              <div v-if="props.value && props.value !== '-'">
                <q-icon name="business" color="primary" class="q-mr-xs" />
                {{ props.value }}
              </div>
              <div v-else class="text-grey-5">Not specified</div>
            </q-td>
          </template>

          <template v-slot:body-cell-date="props">
            <q-td :props="props">
              <div class="text-weight-medium">{{ formatDate(props.value) }}</div>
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
                size="sm"
                :loading="isDeletingAward"
                @click="removeRecognition(props.row)"
              >
                <q-tooltip>Delete award record</q-tooltip>
              </q-btn>
              <q-chip v-else color="grey-4" text-color="grey-7" label="Sample" size="sm" />
            </q-td>
          </template>

          <template v-slot:no-data>
            <div class="full-width row flex-center text-grey-7 q-gutter-sm">
              <q-icon size="2em" name="emoji_events" />
              <span>No awards added yet</span>
            </div>
          </template>
        </q-table>
      </q-card-section>
      <q-separator />
      <q-card-section>
        <div class="section-header">
          <q-icon name="attach_file" size="24px" color="primary" class="q-mr-sm" />
          <span class="text-subtitle1 text-primary">Award Attachment</span>
        </div>

        <!-- Important Notice -->
        <q-banner class="bg-orange-1 text-orange-8 q-mb-md" dense rounded>
          <template v-slot:avatar>
            <q-icon name="info" color="orange" />
          </template>
          <div class="text-body2">
            <strong>Important:</strong> You can only upload once, so please combine all your award
            documents into a single PDF file.
            <br />
            <strong>Maximum file size:</strong> 50MB combined for all award attachments.
          </div>
        </q-banner>

        <!-- File Upload Section -->
        <div class="attachment-upload-section">
          <div class="row q-col-gutter-md">
            <div class="col-12">
              <q-file
                v-model="awardFile"
                outlined
                :disable="isUploadingAttachment"
                accept=".pdf,application/pdf"
                label="Upload combined award documents (PDF)"
                hint="Select a single PDF file containing all your award certificates and recognition documents"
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
                  <q-icon v-if="awardFile && !fileError" name="check_circle" color="positive" />
                </template>
              </q-file>
            </div>
          </div>

          <!-- File Info Display -->
          <div v-if="awardFile && !fileError" class="file-info-card q-mt-md">
            <q-card flat bordered class="bg-blue-1">
              <q-card-section class="q-pa-md">
                <div class="row items-center q-gutter-md">
                  <q-icon name="description" size="32px" color="primary" />
                  <div class="col">
                    <div class="text-subtitle2 text-primary">{{ awardFile.name }}</div>
                    <div class="text-caption text-grey-7">
                      Size: {{ formatFileSize(awardFile.size) }} | Type:
                      {{ awardFile.type || 'PDF Document' }}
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
              :disable="!awardFile || isUploadingAttachment || fileError !== null"
              label="Submit Award Attachment"
              icon="cloud_upload"
              @click="submitAwardAttachment"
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
          <span class="q-ml-sm">Are you sure you want to delete this award?</span>
        </q-card-section>
        <q-card-actions align="right">
          <q-btn flat label="Cancel" color="primary" v-close-popup />
          <q-btn
            flat
            label="Delete"
            color="negative"
            @click="deleteAward"
            :loading="isDeletingAward"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useQuasar } from 'quasar'
import {
  fetchApplicantAwards,
  addApplicantAward,
  deleteApplicantAwardByDocumentId,
  uploadAwardAttachment,
} from 'src/api/fetchUsers'
const formRef = ref(null)
const loading = ref(false)
const recognitions = ref([])
const isSubmitting = ref(false)
const showDeleteDialog = ref(false)
const isDeletingAward = ref(false)
const awardToDelete = ref(null)
const awardFile = ref(null)
const isUploadingAttachment = ref(false)
const fileError = ref(null)
const MAX_FILE_SIZE = 50 * 1024 * 1024 // 50MB in bytes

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
function formatDate(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  if (isNaN(d)) return dateStr
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  const yyyy = d.getFullYear()
  return `${mm}/${dd}/${yyyy}`
}
// Computed properties
const formProgress = computed(() => {
  const r = recognition.value
  const totalFields = 4 // Basic required fields
  let filledFields = 0

  if (r.recognition_type) filledFields++
  if (r.recognition_details) filledFields++
  if (r.recognition_scope) filledFields++
  if (r.recognition_category) filledFields++

  return filledFields / totalFields
})

const columns = [
  {
    name: 'type',
    required: true,
    label: 'Type',
    align: 'left',
    field: 'recognition_type',
    sortable: true,
  },
  {
    name: 'details',
    label: 'Details',
    align: 'left',
    field: 'recognition_details',
    sortable: true,
  },
  {
    name: 'scope',
    label: 'Scope',
    align: 'center',
    field: 'recognition_scope',
    sortable: true,
  },
  {
    name: 'category',
    label: 'Category',
    align: 'left',
    field: 'recognition_category',
    sortable: true,
  },
  {
    name: 'provider',
    label: 'Provider',
    align: 'left',
    field: 'recognition_provider',
    format: (val) => val || '-',
  },
  {
    name: 'date',
    label: 'Date Granted',
    align: 'left',
    field: 'date_granted',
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
    recognition_type: 'Award',
    recognition_details: 'Best Employee of the Year',
    recognition_scope: 'Individual',
    award_type: 'Internal',
    recognition_category: 'Model Employee',
    recognition_subcategory: '',
    recognition_provider: 'HR Department',
    date_granted: '2024-12-15',
    isSample: true,
  },
  {
    id: 'sample-2',
    recognition_type: 'Accomplishment',
    recognition_details: 'Published Journal on AI Ethics',
    recognition_scope: 'Foreign',
    award_type: '',
    recognition_category: 'Publication/papers',
    recognition_subcategory: 'Single authorship',
    recognition_provider: 'IEEE',
    date_granted: '2023-03-15',
    isSample: true,
  },
]

const displayRows = computed(() => {
  if (recognitions.value.length === 0) {
    return sampleData
  }

  return recognitions.value
    .map((item, index) => ({
      id: item.documentId || `award-${index}`,
      recognition_type: item.recognition_type,
      recognition_details: item.recognition_details,
      recognition_scope: item.recognition_scope,
      award_type: item.award_type,
      recognition_category: item.recognition_category,
      recognition_subcategory: item.recognition_subcategory,
      recognition_provider: item.recognition_provider,
      date_granted: item.date_granted,
      isSample: false,
      ...item,
    }))
    .sort((a, b) => new Date(b.date_granted) - new Date(a.date_granted))
})
const requiredRule = (label) => (val) =>
  val && val.toString().trim() !== '' ? true : `${label} is required`

onMounted(async () => {
  try {
    if (props.applicantDocumentId) {
      recognitions.value = await fetchApplicantAwards(props.applicantDocumentId)
    }
  } catch (err) {
    console.error('❌ Error fetching recognitions:', err)
    $q.notify({ type: 'negative', message: 'Failed to load recognitions.' })
  }
})

const recognitionTypeOptions = ['Award', 'Accomplishment']
const awardTypeOptions = ['Internal', 'External']

const recognition = ref({
  recognition_type: '',
  recognition_details: '',
  recognition_scope: '',
  award_type: '',
  recognition_category: '',
  recognition_subcategory: '',
  recognition_provider: '',
  date_granted: '',
})

watch(
  () => recognition.value.recognition_type,
  (newVal) => {
    recognition.value = {
      recognition_type: newVal,
      recognition_details: '',
      recognition_scope: '',
      award_type: '',
      recognition_category: '',
      recognition_subcategory: '',
      recognition_provider: '',
      date_granted: '',
    }
  },
)
// Watch award_type and clear category/subcategory when changed
watch(
  () => recognition.value.award_type,
  () => {
    recognition.value.recognition_category = ''
    recognition.value.recognition_subcategory = ''
  },
)

// Watch recognition_category and clear subcategory when changed
watch(
  () => recognition.value.recognition_category,
  () => {
    recognition.value.recognition_subcategory = ''
  },
)

const recognitionScopeOptions = computed(() => {
  if (recognition.value.recognition_type === 'Award') {
    return ['Individual', 'Group']
  } else if (recognition.value.recognition_type === 'Accomplishment') {
    return ['Local', 'Foreign', 'International']
  }
  return []
})

const recognitionCategoryOptions = computed(() => {
  if (recognition.value.recognition_type === 'Award') {
    if (recognition.value.award_type === 'Internal') {
      return ['Model Employee', 'Other awards']
    } else if (recognition.value.award_type === 'External') {
      return ['District (City, municipality, province)', 'Regional', 'National', 'International']
    }
  } else if (recognition.value.recognition_type === 'Accomplishment') {
    return [
      'Plaque/certificate/letter of appreciation/recognition',
      'Publication/papers',
      'Patent/copyright',
      'Speaker/Paper presentation',
      'Commercialized technology',
    ]
  }
  return []
})

const showRecognitionCategory = computed(() =>
  recognition.value.recognition_type === 'Award'
    ? recognition.value.award_type !== ''
    : recognition.value.recognition_type === 'Accomplishment',
)

const showRecognitionSubcategory = computed(() => {
  const cat = recognition.value.recognition_category
  return (
    recognition.value.recognition_type === 'Accomplishment' &&
    (cat === 'Publication/papers' ||
      cat === 'Patent/copyright' ||
      cat === 'Commercialized technology')
  )
})

const recognitionSubcategoryOptions = computed(() => {
  const cat = recognition.value.recognition_category
  if (cat === 'Publication/papers' || cat === 'Patent/copyright') {
    return [
      'Single authorship',
      'Multi-authorship 1st',
      'Multi-authorship 2nd',
      'Multi-authorship 3rd or more',
    ]
  }
  if (cat === 'Commercialized technology') {
    return [
      'Project Leader - less than 3',
      'Project Leader - 3 or more',
      'Project Leader/Member - less than 3',
      'Project Leader/Member - 3 or more',
    ]
  }

  return []
})
const computedPoints = computed(() => {
  const r = recognition.value

  // AWARD SECTION
  if (r.recognition_type === 'Award') {
    if (r.award_type === 'Internal') {
      if (r.recognition_category === 'Model Employee') {
        return r.recognition_scope === 'Individual' ? 20 : 0
      }
      if (r.recognition_category === 'Other awards') {
        return r.recognition_scope === 'Individual' ? 10 : 5
      }
    }

    if (r.award_type === 'External') {
      const externalPoints = {
        'District (City, municipality, province)': { Individual: 20, Group: 10 },
        Regional: { Individual: 40, Group: 20 },
        National: { Individual: 60, Group: 30 },
        International: { Individual: 60, Group: 30 },
      }
      const points = externalPoints[r.recognition_category]
      return points ? points[r.recognition_scope] || 0 : 0
    }
  }

  // ACCOMPLISHMENT SECTION
  if (r.recognition_type === 'Accomplishment') {
    const accomplishmentPoints = {
      'Plaque/certificate/letter of appreciation/recognition': { Local: 2, Foreign: 4 },

      // Publication/papers
      'Publication/papers - Single authorship': { Local: 50, Foreign: 100 },
      'Publication/papers - Multi-authorship 1st': { Local: 50, Foreign: 100 },
      'Publication/papers - Multi-authorship 2nd': { Local: 40, Foreign: 80 },
      'Publication/papers - Multi-authorship 3rd or more': { Local: 20, Foreign: 40 },

      // 🔧 Add equivalent for Patent/copyright
      'Patent/copyright - Single authorship': { Local: 50, Foreign: 100 },
      'Patent/copyright - Multi-authorship 1st': { Local: 50, Foreign: 100 },
      'Patent/copyright - Multi-authorship 2nd': { Local: 40, Foreign: 80 },
      'Patent/copyright - Multi-authorship 3rd or more': { Local: 20, Foreign: 40 },

      // Other accomplishments
      'Speaker/Paper presentation': { Local: 2, Foreign: 4 },

      // Commercialized tech
      'Project Leader - less than 3': { Local: 20, Foreign: 40 },
      'Project Leader - 3 or more': { Local: 40, Foreign: 80 },
      'Project Leader/Member - less than 3': {
        Local: 10,
        Foreign: 20,
      },
      'Project Leader/Member - 3 or more': {
        Local: 40,
        Foreign: 50,
      },
    }

    // 👇 Build full key when applicable
    let key = r.recognition_category
    if (
      r.recognition_category === 'Publication/papers' ||
      r.recognition_category === 'Patent/copyright'
    ) {
      key = `${r.recognition_category} - ${r.recognition_subcategory}`
    } else if (r.recognition_category === 'Commercialized technology') {
      key = r.recognition_subcategory // already fully qualified
    }

    const scope = r.recognition_scope === 'Local' ? 'Local' : 'Foreign'
    const points = accomplishmentPoints[key]
    return points ? points[scope] || 0 : 0
  }

  return 0
})

function resetRecognition() {
  recognition.value = {
    recognition_type: '',
    recognition_details: '',
    recognition_scope: '',
    award_type: '',
    recognition_category: '',
    recognition_subcategory: '',
    recognition_provider: '',
    date_granted: '',
  }
}

async function addRecognition() {
  const valid = await formRef.value.validate()

  if (!valid) {
    $q.notify({
      type: 'warning',
      message: 'Please fill in all required fields.',
    })
    return
  }

  if (isSubmitting.value) return
  isSubmitting.value = true

  const r = recognition.value

  try {
    await addApplicantAward(props.applicantDocumentId, {
      ...r,
      points: computedPoints.value, // this is the key computed value
    })

    $q.notify({
      type: 'positive',
      message: 'Recognition added successfully.',
    })

    // Reload from backend to capture server-calculated fields and documentId
    recognitions.value = await fetchApplicantAwards(props.applicantDocumentId)

    resetRecognition() // ✅ This already clears everything

    // ✅ Clear validation UI
    await formRef.value.resetValidation()
  } catch (error) {
    console.error('❌ Error adding recognition:', error)
    $q.notify({
      type: 'negative',
      message: 'Failed to add recognition. See console for details.',
    })
  } finally {
    isSubmitting.value = false
  }
}

async function removeRecognition(item) {
  if (!item) return
  awardToDelete.value = item
  showDeleteDialog.value = true
}

async function deleteAward() {
  if (!awardToDelete.value) {
    showDeleteDialog.value = false
    return
  }

  isDeletingAward.value = true
  try {
    await deleteApplicantAwardByDocumentId(awardToDelete.value.documentId)
    $q.notify({ type: 'positive', message: 'Award removed successfully.' })
    recognitions.value = await fetchApplicantAwards(props.applicantDocumentId)
  } catch (err) {
    console.error('❌ Error deleting award:', err)
    $q.notify({ type: 'negative', message: 'Failed to remove award.' })
  } finally {
    isDeletingAward.value = false
    showDeleteDialog.value = false
    awardToDelete.value = null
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

async function submitAwardAttachment() {
  if (!awardFile.value) {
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
      message: 'Uploading your award attachment...',
      timeout: 2000,
    })

    await uploadAwardAttachment(props.applicantDocumentId, awardFile.value)

    $q.notify({
      type: 'positive',
      message: 'Award attachment uploaded successfully!',
      actions: [
        {
          label: 'Dismiss',
          color: 'white',
        },
      ],
    })

    awardFile.value = null
    fileError.value = null
  } catch (err) {
    console.error('Error uploading award attachment:', err)
    $q.notify({
      type: 'negative',
      message: 'Failed to upload award attachment. Please try again.',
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
.form-section {
  margin-bottom: 24px;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.section-header {
  display: flex;
  align-items: center;
  margin-bottom: 16px;
}

.form-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 24px;
  border-radius: 12px 12px 0 0;
}

.form-title {
  font-size: 1.5rem;
  font-weight: 600;
  margin-bottom: 8px;
}

.form-subtitle {
  opacity: 0.9;
  font-size: 0.95rem;
}

.progress-container {
  margin-top: 16px;
}

.progress-text {
  font-size: 0.85rem;
  margin-bottom: 8px;
  opacity: 0.9;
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

.awards-table {
  border-radius: 8px;
  overflow: hidden;
}

.awards-table:deep(.q-table__top) {
  background: #f8f9ff;
}

.awards-table:deep(.q-table thead th) {
  background: #e8eaff;
  font-weight: 600;
  color: #2d3748;
}

.awards-table:deep(.q-table tbody tr:hover) {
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
