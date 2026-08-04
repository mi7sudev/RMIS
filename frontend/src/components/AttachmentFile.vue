//AttachmentFile.vue
<template>
  <q-card-section>
    <!-- Header -->
    <div class="attachment-header q-mb-lg">
      <div class="text-h5 text-primary q-mb-sm">
        <q-icon name="attach_file" size="28px" class="q-mr-sm" />
        Attachment Review
      </div>
      <div class="text-subtitle1 text-grey-7">
        Review all your uploaded documents and attachments
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="text-center q-py-xl">
      <q-spinner-dots size="50px" color="primary" />
      <div class="text-h6 q-mt-md">Loading attachments...</div>
    </div>

    <!-- Attachments Grid -->
    <div v-else-if="attachments.length > 0" class="attachments-grid">
      <div class="row q-col-gutter-md">
        <div v-for="attachment in attachments" :key="attachment.type" class="col-12 col-md-6">
          <q-card
            class="attachment-card"
            :class="attachment.file ? 'has-file' : 'no-file'"
            flat
            bordered
          >
            <q-card-section class="q-pa-md">
              <!-- Attachment Type Header -->
              <div class="attachment-type-header q-mb-md">
                <div class="row items-center">
                  <div class="col">
                    <div class="text-subtitle1 text-weight-bold text-primary">
                      <q-icon :name="attachment.icon" size="20px" class="q-mr-xs" />
                      {{ attachment.title }}
                    </div>
                    <div class="text-caption text-grey-6">{{ attachment.description }}</div>
                  </div>
                  <div class="col-auto">
                    <q-chip
                      :color="attachment.file ? 'positive' : 'grey-5'"
                      :text-color="attachment.file ? 'white' : 'grey-8'"
                      size="sm"
                      :icon="attachment.file ? 'check_circle' : 'cancel'"
                    >
                      {{ attachment.file ? 'Uploaded' : 'Not Uploaded' }}
                    </q-chip>
                  </div>
                </div>
              </div>

              <!-- File Details (if uploaded) -->
              <div v-if="attachment.file" class="file-details">
                <q-item class="q-pa-none q-mb-sm">
                  <q-item-section avatar>
                    <q-avatar color="red-1" text-color="red-6" size="32px">
                      <q-icon name="picture_as_pdf" />
                    </q-avatar>
                  </q-item-section>
                  <q-item-section>
                    <q-item-label class="text-weight-medium">{{
                      attachment.file.name
                    }}</q-item-label>
                    <q-item-label caption>
                      Size: {{ formatFileSize(attachment.file.size) }} | Uploaded:
                      {{ formatDate(attachment.file.createdAt) }}
                    </q-item-label>
                  </q-item-section>
                </q-item>

                <!-- Action Buttons -->
                <div class="row q-gutter-sm q-mt-sm">
                  <q-btn
                    color="primary"
                    outline
                    size="sm"
                    icon="visibility"
                    label="View"
                    @click="viewFile(attachment.file)"
                    class="col"
                  />
                  <q-btn
                    color="secondary"
                    outline
                    size="sm"
                    icon="download"
                    label="Download"
                    @click="downloadFile(attachment.file)"
                    class="col"
                  />
                </div>
              </div>

              <!-- No File State -->
              <div v-else class="no-file-state text-center q-py-md">
                <q-icon name="cloud_off" size="48px" color="grey-5" class="q-mb-sm" />
                <div class="text-body2 text-grey-6">No file uploaded for this category</div>
              </div>
            </q-card-section>
          </q-card>
        </div>
      </div>
    </div>

    <!-- No Attachments State -->
    <div v-else class="no-attachments-state text-center q-py-xl">
      <q-icon name="folder_open" size="80px" color="grey-5" class="q-mb-md" />
      <div class="text-h6 text-grey-6 q-mb-sm">No Attachments Found</div>
      <div class="text-body1 text-grey-7">
        No attachment files have been uploaded yet. Please complete your application forms to upload
        attachments.
      </div>
    </div>

    <!-- Declaration Section -->
    <div v-if="attachments.length > 0" class="declaration-section q-mt-xl">
      <q-separator class="q-mb-lg" />

      <div class="text-h6 text-primary q-mb-md">
        <q-icon name="verified" size="24px" class="q-mr-sm" />
        Declaration
      </div>

      <q-card flat bordered class="declaration-card">
        <q-card-section class="q-pa-lg">
          <div class="text-body1 q-mb-lg">
            I hereby declare that all the information and documents provided are true, complete, and
            accurate to the best of my knowledge. I understand that any false information may result
            in the rejection of my application or termination of employment if discovered later.
          </div>

          <q-checkbox v-model="declarationAccepted" color="primary" class="text-weight-medium">
            I acknowledge and accept the above declaration
          </q-checkbox>

          <div v-if="declarationAccepted" class="declaration-accepted q-mt-md">
            <q-banner class="bg-positive text-white" dense rounded>
              <template v-slot:avatar>
                <q-icon name="check_circle" color="white" />
              </template>
              <div class="text-weight-medium">
                Declaration accepted on {{ formatDate(new Date()) }}
              </div>
            </q-banner>
          </div>
        </q-card-section>
      </q-card>
    </div>

    <!-- Summary Statistics -->
    <div v-if="attachments.length > 0" class="summary-stats q-mt-lg">
      <q-card flat bordered class="bg-blue-1">
        <q-card-section class="q-pa-md">
          <div class="text-subtitle1 text-weight-bold text-primary q-mb-sm">
            <q-icon name="assessment" class="q-mr-xs" />
            Attachment Summary
          </div>
          <div class="row q-col-gutter-md text-center">
            <div class="col">
              <div class="text-h4 text-positive">{{ uploadedCount }}</div>
              <div class="text-caption text-grey-7">Uploaded</div>
            </div>
            <div class="col">
              <div class="text-h4 text-negative">{{ missingCount }}</div>
              <div class="text-caption text-grey-7">Missing</div>
            </div>
            <div class="col">
              <div class="text-h4 text-primary">{{ totalSize }}</div>
              <div class="text-caption text-grey-7">Total Size</div>
            </div>
          </div>
        </q-card-section>
      </q-card>
    </div>
  </q-card-section>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useQuasar } from 'quasar'
import axios from 'axios'

// 🔒 Enable JWT cookie authentication
axios.defaults.withCredentials = true

// Quasar instance
const $q = useQuasar()

// Props
const props = defineProps({
  user: {
    type: Object,
    required: true,
  },
  applicantDocumentId: {
    type: [String, Number],
    required: true,
  },
})

// Reactive data
const loading = ref(true)
const applicantData = ref(null)
const declarationAccepted = ref(false)

// Emits
const emit = defineEmits(['declaration-changed'])

// Attachment types configuration
const attachmentTypes = [
  {
    type: 'eligibility_attachment',
    title: 'Eligibility Documents',
    description: 'Civil Service eligibility certificates and related documents',
    icon: 'verified',
  },
  {
    type: 'education_attachment',
    title: 'Education Documents',
    description: 'Transcripts, diplomas, and educational certificates',
    icon: 'school',
  },
  {
    type: 'work_experience_attachment',
    title: 'Work Experience Documents',
    description: 'Employment certificates, service records, and work-related documents',
    icon: 'work',
  },
  {
    type: 'training_attachment',
    title: 'Training Documents',
    description: 'Training certificates and completion records',
    icon: 'psychology',
  },
  {
    type: 'award_attachment',
    title: 'Award Documents',
    description: 'Awards, recognitions, and achievement certificates',
    icon: 'emoji_events',
  },
]

// Computed properties
const attachments = computed(() => {
  if (!applicantData.value) return []

  return attachmentTypes.map((type) => ({
    ...type,
    file: applicantData.value[type.type] || null,
  }))
})

const uploadedCount = computed(() => {
  return attachments.value.filter((att) => att.file).length
})

const missingCount = computed(() => {
  return attachments.value.filter((att) => !att.file).length
})

const totalSize = computed(() => {
  const totalBytes = attachments.value
    .filter((att) => att.file)
    .reduce((sum, att) => sum + (att.file.size || 0), 0)
  return formatFileSize(totalBytes)
})

// Methods
const fetchApplicantAttachments = async () => {
  try {
    loading.value = true

    // 🔒 Use JWT-authenticated endpoint (no token exposed)
    const response = await axios.get(
      `http://localhost:1338/api/my-applicant?populate=*`,
    )

    applicantData.value = response.data.data
  } catch (error) {
    console.error('❌ Error fetching applicant attachments:', error)
    $q.notify({
      type: 'negative',
      message: 'Failed to load attachment data. Please try again.',
      position: 'top',
    })
  } finally {
    loading.value = false
  }
}

const formatFileSize = (bytes) => {
  if (!bytes || bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

const formatDate = (dateString) => {
  if (!dateString) return 'N/A'
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const viewFile = (file) => {
  if (!file || !file.url) {
    $q.notify({
      type: 'warning',
      message: 'File URL not available',
      position: 'top',
    })
    return
  }

  const fileUrl = `http://localhost:1338${file.url}`
  window.open(fileUrl, '_blank')
}

const downloadFile = (file) => {
  if (!file || !file.url) {
    $q.notify({
      type: 'warning',
      message: 'File URL not available',
      position: 'top',
    })
    return
  }

  const fileUrl = `http://localhost:1338${file.url}`
  const link = document.createElement('a')
  link.href = fileUrl
  link.download = file.name || 'download'
  link.target = '_blank'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)

  $q.notify({
    type: 'positive',
    message: 'Download started',
    position: 'top',
  })
}

// Watchers
watch(declarationAccepted, (newValue) => {
  emit('declaration-changed', newValue)
})

// Lifecycle
onMounted(() => {
  if (props.applicantDocumentId) {
    fetchApplicantAttachments()
  }
})
</script>

<style scoped>
.attachment-header {
  text-align: center;
  padding: 1rem 0;
}

.attachments-grid {
  margin-bottom: 2rem;
}

.attachment-card {
  transition: all 0.3s ease;
  border-radius: 12px;
  overflow: hidden;
}

.attachment-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
}

.attachment-card.has-file {
  border-left: 4px solid #21ba45;
}

.attachment-card.no-file {
  border-left: 4px solid #f2c037;
}

.attachment-type-header {
  border-bottom: 1px solid #e0e0e0;
  padding-bottom: 0.75rem;
}

.file-details {
  background: #f8f9fa;
  border-radius: 8px;
  padding: 1rem;
}

.no-file-state {
  background: #fafafa;
  border-radius: 8px;
  border: 2px dashed #e0e0e0;
}

.declaration-section {
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  border-radius: 12px;
  padding: 1rem;
}

.declaration-card {
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.declaration-accepted {
  animation: slideIn 0.5s ease-out;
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

.summary-stats {
  border-radius: 12px;
  overflow: hidden;
}

.no-attachments-state {
  background: linear-gradient(135deg, #f8f9ff 0%, #e8eaff 100%);
  border-radius: 12px;
  padding: 2rem;
  margin: 2rem 0;
}

/* Button enhancements */
.q-btn {
  border-radius: 6px;
  font-weight: 500;
  transition: all 0.2s ease;
}

.q-btn:hover {
  transform: translateY(-1px);
}

/* Chip enhancements */
.q-chip {
  font-weight: 600;
  border-radius: 16px;
}

/* Card hover effects */
.q-card {
  transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
}

/* Responsive adjustments */
@media (max-width: 768px) {
  .attachment-card {
    margin-bottom: 1rem;
  }

  .declaration-section {
    padding: 0.75rem;
  }

  .summary-stats .text-h4 {
    font-size: 1.5rem;
  }
}

/* Loading animation */
.q-spinner-dots {
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
  100% {
    opacity: 1;
  }
}

/* File item styling */
.q-item {
  border-radius: 8px;
  transition: background-color 0.2s ease;
}

.q-item:hover {
  background-color: rgba(25, 118, 210, 0.04);
}

/* Avatar styling */
.q-avatar {
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

/* Banner styling */
.q-banner {
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}
</style>
