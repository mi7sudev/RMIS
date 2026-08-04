<template>
  <div class="education-form">
    <div class="form-header q-mb-xl">
      <div class="text-h4 text-primary text-center q-mb-sm">
        <q-icon name="school" size="32px" class="q-mr-sm" />
        Educational Background
      </div>
      <div class="text-subtitle1 text-grey-7 text-center">
        Add your educational qualifications and academic achievements
      </div>
      <q-linear-progress :value="formProgress" color="primary" class="q-mt-md" rounded size="8px" />
      <div class="text-caption text-center q-mt-xs text-grey-6">
        {{ educations.length }} education record{{ educations.length === 1 ? '' : 's' }} added
      </div>
    </div>

    <q-card class="form-section q-mb-lg" flat bordered>
      <q-card-section>
        <q-form ref="eduForm" @submit.prevent="addEducation">
          <div class="row q-col-gutter-md">
            <div class="col-12 col-md-6">
              <q-select
                outlined
                label="Education Level"
                v-model="education.level"
                :options="levels"
                :rules="[requiredRule]"
                clearable
                hint="Select your education level"
              >
                <template v-slot:prepend>
                  <q-icon name="school" />
                </template>
              </q-select>

              <q-select
                v-if="education.level === 'College'"
                outlined
                label="College Status"
                v-model="education.collegeStatus"
                :options="['Graduate', 'Undergraduate']"
                :rules="[requiredRule]"
                clearable
                hint="Are you a graduate or undergraduate?"
              >
                <template v-slot:prepend>
                  <q-icon name="school" />
                </template>
              </q-select>

              <q-select
                v-if="education.level === 'Post-Graduate'"
                outlined
                label="Post-Graduate Status"
                v-model="education.postGradStatus"
                :options="['Graduate', 'Ongoing']"
                :rules="[requiredRule]"
                clearable
                hint="Are you a graduate or currently studying?"
              >
                <template v-slot:prepend>
                  <q-icon name="school" />
                </template>
              </q-select>

              <q-select
                v-if="
                  ['College', 'Post-Graduate', 'Vocational/Trade Course'].includes(education.level)
                "
                outlined
                use-input
                input-debounce="300"
                label="Course/Degree/Major"
                v-model="education.course"
                @update:model-value="onCourseSelected"
                :options="filteredCourses"
                option-label="name"
                option-value="id"
                @filter="filterCourses"
                :loading="isCoursesLoading"
                :disable="isCoursesLoading"
                clearable
                :rules="[requiredRule]"
                hint="Search and select your course"
              >
                <template v-slot:prepend>
                  <q-icon name="menu_book" />
                </template>
              </q-select>

              <q-input
                v-if="showCustomCourseInput"
                outlined
                label="Specify Course (for Others)"
                v-model="education.customCourse"
                :rules="[requiredRule]"
                clearable
                hint="Please specify your course"
              >
                <template v-slot:prepend>
                  <q-icon name="edit" />
                </template>
              </q-input>

              <q-input
                v-if="education.level === 'College' && education.collegeStatus === 'Graduate'"
                outlined
                label="Year Graduated"
                v-model="education.yearGraduated"
                type="number"
                min="1900"
                max="2099"
                step="1"
                :rules="[
                  (val) => !!val || 'Year is required',
                  (val) => /^\d{4}$/.test(val) || 'Enter a valid year (e.g. 2024)',
                ]"
                hint="What year did you graduate?"
              >
                <template v-slot:prepend>
                  <q-icon name="event" />
                </template>
              </q-input>

              <q-input
                v-else-if="
                  education.level === 'College' && education.collegeStatus === 'Undergraduate'
                "
                outlined
                label="Number of Units Completed"
                v-model="education.numberOfUnits"
                type="number"
                min="1"
                :rules="[(val) => !!val || 'Number of units is required']"
                hint="How many units have you completed?"
              >
                <template v-slot:prepend>
                  <q-icon name="format_list_numbered" />
                </template>
              </q-input>

              <q-input
                v-else-if="
                  education.level === 'Post-Graduate' && education.postGradStatus === 'Graduate'
                "
                outlined
                label="Year Graduated"
                v-model="education.yearGraduated"
                type="number"
                min="1900"
                max="2099"
                step="1"
                :rules="[
                  (val) => !!val || 'Year is required',
                  (val) => /^\d{4}$/.test(val) || 'Enter a valid year (e.g. 2024)',
                ]"
                hint="What year did you graduate?"
              >
                <template v-slot:prepend>
                  <q-icon name="event" />
                </template>
              </q-input>

              <q-input
                v-else-if="education.level === 'Vocational/Trade Course'"
                outlined
                label="Year Graduated"
                v-model="education.yearGraduated"
                type="number"
                min="1900"
                max="2099"
                step="1"
                :rules="[
                  (val) => !!val || 'Year is required',
                  (val) => /^\d{4}$/.test(val) || 'Enter a valid year (e.g. 2024)',
                ]"
                hint="What year did you graduate?"
              >
                <template v-slot:prepend>
                  <q-icon name="event" />
                </template>
              </q-input>

              <q-input
                v-else-if="['Elementary', 'High School'].includes(education.level)"
                outlined
                label="Year Graduated"
                v-model="education.yearGraduated"
                type="number"
                min="1900"
                max="2099"
                step="1"
                :rules="[
                  (val) => !!val || 'Year is required',
                  (val) => /^\d{4}$/.test(val) || 'Enter a valid year (e.g. 2024)',
                ]"
                hint="What year did you graduate?"
              >
                <template v-slot:prepend>
                  <q-icon name="event" />
                </template>
              </q-input>
            </div>

            <div class="col-12 col-md-6">
              <q-input
                outlined
                label="Name of School"
                v-model="education.schoolName"
                :rules="[requiredRule]"
                clearable
                hint="Full name of the institution (no abbreviations)"
              >
                <template v-slot:prepend>
                  <q-icon name="account_balance" />
                </template>
              </q-input>

              <q-input
                outlined
                label="Honors/Awards"
                v-model="education.honors"
                clearable
                hint="Optional - any academic honors or awards received"
              >
                <template v-slot:prepend>
                  <q-icon name="emoji_events" />
                </template>
              </q-input>
            </div>
          </div>

          <div class="text-center q-mt-lg">
            <q-btn
              :loading="isSubmittingEducation"
              :disable="isSubmittingEducation"
              unelevated
              color="primary"
              label="Add Education"
              icon="add"
              @click="addEducation"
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
          <span class="text-h6 text-primary">Education Records</span>
        </div>
        <q-separator class="q-my-md" />

        <div v-if="isEducationLoading" class="q-my-xl flex flex-center">
          <q-spinner color="primary" size="lg" />
        </div>

        <q-banner v-if="educations.length === 0" dense class="bg-blue-1 text-primary q-mb-md">
          <template v-slot:avatar>
            <q-icon name="info" color="primary" />
          </template>
          <strong>Sample Data:</strong> The table below shows example education records. Add your
          own education to replace this sample data.
        </q-banner>

        <q-table
          :rows="displayEducations"
          :columns="educationColumns"
          row-key="id"
          :pagination="{ rowsPerPage: 5 }"
          :loading="isEducationLoading"
          flat
          bordered
          class="education-table"
        >
          <template v-slot:body-cell-level="props">
            <q-td :props="props">
              <q-chip
                :color="getLevelColor(props.value)"
                text-color="white"
                :label="props.value"
                size="sm"
              />
            </q-td>
          </template>

          <template v-slot:body-cell-course="props">
            <q-td :props="props">
              <div class="text-weight-medium">{{ props.value }}</div>
            </q-td>
          </template>

          <template v-slot:body-cell-yearOrUnits="props">
            <q-td :props="props">
              <q-chip outline color="primary" :label="props.value" size="sm" />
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
                :loading="isDeletingEducation"
                @click="removeEducation(props.row.originalEducation)"
              >
                <q-tooltip>Delete education record</q-tooltip>
              </q-btn>
              <q-chip v-else color="grey-4" text-color="grey-7" label="Sample" size="sm" />
            </q-td>
          </template>

          <template v-slot:no-data>
            <div class="full-width row flex-center text-grey-7 q-gutter-sm">
              <q-icon size="2em" name="school" />
              <span>No education records found</span>
            </div>
          </template>
        </q-table>
      </q-card-section>
      <q-separator />
      <q-card-section>
        <div class="section-header">
          <q-icon name="attach_file" size="24px" color="primary" class="q-mr-sm" />
          <span class="text-subtitle1 text-primary">Education Attachment</span>
        </div>

        <!-- Important Notice -->
        <q-banner class="bg-orange-1 text-orange-8 q-mb-md" dense rounded>
          <template v-slot:avatar>
            <q-icon name="info" color="orange" />
          </template>
          <div class="text-body2">
            <strong>Important:</strong> You can only upload once, so please combine all your
            education documents into a single PDF file.
            <br />
            <strong>Maximum file size:</strong> 50MB combined for all education attachments.
          </div>
        </q-banner>

        <!-- File Upload Section -->
        <div class="attachment-upload-section">
          <div class="row q-col-gutter-md">
            <div class="col-12">
              <q-file
                v-model="educationFile"
                outlined
                :disable="isUploadingAttachment"
                accept=".pdf,application/pdf"
                label="Upload combined education documents (PDF)"
                hint="Select a single PDF file containing all your education certificates and transcripts"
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
                  <q-icon v-if="educationFile && !fileError" name="check_circle" color="positive" />
                </template>
              </q-file>
            </div>
          </div>

          <!-- File Info Display -->
          <div v-if="educationFile && !fileError" class="file-info-card q-mt-md">
            <q-card flat bordered class="bg-blue-1">
              <q-card-section class="q-pa-md">
                <div class="row items-center q-gutter-md">
                  <q-icon name="description" size="32px" color="primary" />
                  <div class="col">
                    <div class="text-subtitle2 text-primary">{{ educationFile.name }}</div>
                    <div class="text-caption text-grey-7">
                      Size: {{ formatFileSize(educationFile.size) }} | Type:
                      {{ educationFile.type || 'PDF Document' }}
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
              :disable="!educationFile || isUploadingAttachment || fileError !== null"
              label="Submit Education Attachment"
              icon="cloud_upload"
              @click="submitEducationAttachment"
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
          <span class="q-ml-sm">Are you sure you want to delete this education record?</span>
        </q-card-section>
        <q-card-actions align="right">
          <q-btn flat label="Cancel" color="primary" v-close-popup />
          <q-btn
            flat
            label="Delete"
            color="negative"
            @click="deleteEducation"
            :loading="isDeletingEducation"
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
  fetchApplicantEducations,
  addApplicantEducation,
  deleteApplicantEducationByDocumentId,
  uploadEducationAttachment,
  fetchCourses,
} from 'src/api/fetchUsers.js'
const isEducationLoading = ref(false)
const isSubmittingEducation = ref(false)
const educationFile = ref(null)
const isUploadingAttachment = ref(false)
const fileError = ref(null)
const MAX_FILE_SIZE = 50 * 1024 * 1024 // 50MB in bytes

const props = defineProps({
  user: Object,
  applicantDocumentId: String,
})
const eduForm = ref(null)

const $q = useQuasar()
const requiredRule = (val) =>
  val && val.toString().trim() !== '' ? true : 'This field is required'

const education = ref({
  level: '',
  course: '',
  customCourse: '',
  yearGraduated: '',
  expectedYear: '',
  numberOfUnits: '',
  collegeStatus: '',
  postGradStatus: '',
  schoolName: '',
  honors: '',
})

const educations = ref([])
const courses = ref([])
const filteredCourses = ref([])
const levels = ['Elementary', 'High School', 'College', 'Post-Graduate', 'Vocational/Trade Course']

const isDeletingEducation = ref(false)
const isCoursesLoading = ref(false)
const showDeleteDialog = ref(false)
const educationToDelete = ref(null)
const showCustomCourseInput = ref(false)

// Computed properties for the new UI
const formProgress = computed(() => {
  const requiredFields = ['level', 'schoolName']
  if (education.value.level === 'College') {
    requiredFields.push('collegeStatus')
  }
  if (education.value.level === 'Post-Graduate') {
    requiredFields.push('postGradStatus')
  }
  if (['College', 'Post-Graduate', 'Vocational/Trade Course'].includes(education.value.level)) {
    requiredFields.push('course')
  }

  const filledFields = requiredFields.filter((field) => {
    if (field === 'course') {
      return education.value.course || education.value.customCourse
    }
    return education.value[field]
  })

  return filledFields.length / requiredFields.length
})

const educationColumns = [
  {
    name: 'level',
    required: true,
    label: 'Education Level',
    align: 'left',
    field: 'level',
    sortable: true,
  },
  {
    name: 'schoolName',
    required: true,
    label: 'School Name',
    align: 'left',
    field: 'schoolName',
    sortable: true,
  },
  {
    name: 'course',
    label: 'Course/Degree/Major',
    align: 'left',
    field: 'course',
    sortable: true,
  },
  {
    name: 'yearOrUnits',
    label: 'Year Graduated',
    align: 'center',
    field: 'yearOrUnits',
    sortable: true,
  },
  {
    name: 'actions',
    label: 'Actions',
    align: 'center',
    field: 'actions',
  },
]

const displayEducations = computed(() => {
  if (educations.value.length > 0) {
    return educations.value.map((edu, index) => ({
      id: edu.documentId || index,
      level:
        edu.level === 'College' && edu.collegeStatus === 'Undergraduate'
          ? 'College (Undergrad)'
          : edu.level === 'Post-Graduate' && edu.postGradStatus === 'Ongoing'
            ? 'Post-Graduate (Ongoing)'
            : edu.level,
      schoolName: edu.schoolName,
      course:
        edu.course?.name === 'Others' && edu.customCourse
          ? edu.customCourse
          : edu.course?.name || edu.course || 'N/A',
      yearOrUnits:
        edu.level === 'College' && edu.collegeStatus === 'Undergraduate'
          ? `${edu.numberOfUnits} units`
          : edu.level === 'Post-Graduate' && edu.ongoing
            ? 'Ongoing'
            : edu.yearGraduated || '-',
      isExample: false,
      originalIndex: index,
      originalEducation: edu, // Add the original education object
    }))
  } else {
    return [
      {
        id: 'sample1',
        level: 'College',
        schoolName: 'University of the Philippines',
        course: 'Bachelor of Science in Computer Science',
        yearOrUnits: '2020',
        isExample: true,
      },
      {
        id: 'sample2',
        level: 'High School',
        schoolName: 'Manila Science High School',
        course: '-',
        yearOrUnits: '2016',
        isExample: true,
      },
    ]
  }
})

// Helper functions for the table
const getLevelColor = (level) => {
  const colors = {
    Elementary: 'green',
    'High School': 'blue',
    College: 'purple',
    'College (Undergrad)': 'purple',
    'Post-Graduate': 'orange',
    'Post-Graduate (Ongoing)': 'deep-orange',
    'Vocational/Trade Course': 'teal',
  }
  return colors[level] || 'grey'
}

function onCourseSelected(course) {
  if (course && course.name === 'Others') {
    showCustomCourseInput.value = true
  } else {
    showCustomCourseInput.value = false
    education.value.customCourse = ''
  }
}

async function deleteEducation() {
  if (!educationToDelete.value) {
    showDeleteDialog.value = false
    return
  }

  isDeletingEducation.value = true
  try {
    await deleteApplicantEducationByDocumentId(educationToDelete.value.documentId)
    $q.notify({ type: 'positive', message: 'Education removed successfully!' })

    // Refresh list
    if (props.applicantDocumentId) {
      const refreshed = await fetchApplicantEducations(props.applicantDocumentId)
      educations.value = refreshed.sort((a, b) => {
        return (parseInt(b.yearGraduated) || 0) - (parseInt(a.yearGraduated) || 0)
      })
    }
  } catch (err) {
    console.error('Error deleting education:', err)
    $q.notify({ type: 'negative', message: 'Failed to remove education.' })
  } finally {
    isDeletingEducation.value = false
    showDeleteDialog.value = false
    educationToDelete.value = null
  }
}

// Fetch courses when education level is College, Post-Graduate, or Vocational
watch(
  () => education.value.level,
  async (level) => {
    if (['College', 'Post-Graduate', 'Vocational/Trade Course'].includes(level)) {
      isCoursesLoading.value = true
      try {
        courses.value = await fetchCourses()

        filteredCourses.value = courses.value.filter((course) => {
          const backend = course.level?.toLowerCase().replace(/[\s-]/g, '')
          const selected = level.toLowerCase().replace(/[\s-]/g, '')
          return backend === selected
        })
      } catch {
        $q.notify({
          type: 'negative',
          message: 'Failed to load courses.',
        })
        courses.value = []
        filteredCourses.value = []
      }
      isCoursesLoading.value = false
    } else {
      filteredCourses.value = []
    }
  },
  { immediate: true },
)

function filterCourses(val, update) {
  const level = education.value.level

  update(() => {
    const needle = val?.toLowerCase() || ''
    const normalizedLevel = level.toLowerCase().replace(/[\s-]/g, '')

    filteredCourses.value = courses.value.filter((course) => {
      const matchesSearch = course.name?.toLowerCase().includes(needle)
      const matchesLevel = course.level?.toLowerCase().replace(/[\s-]/g, '') === normalizedLevel
      return matchesSearch && matchesLevel
    })
  })
}

// Watch for changes in education.level
watch(
  () => education.value.level,
  (newLevel) => {
    if (['Elementary', 'High School'].includes(newLevel)) {
      education.value.course = 'N/A'
      education.value.collegeStatus = ''
      education.value.postGradStatus = ''
      education.value.numberOfUnits = ''
      education.value.yearGraduated = ''
      education.value.expectedYear = ''
    } else {
      education.value.course = ''
      education.value.collegeStatus = ''
      education.value.postGradStatus = ''
      education.value.numberOfUnits = ''
      education.value.yearGraduated = ''
      education.value.expectedYear = ''
    }
  },
)

// Watch for changes in collegeStatus to reset units/year accordingly
watch(
  () => education.value.collegeStatus,
  (status) => {
    if (status === 'Graduate') {
      education.value.numberOfUnits = ''
    } else if (status === 'Undergraduate') {
      education.value.yearGraduated = ''
    }
  },
)

watch(
  () => education.value.postGradStatus,
  (status) => {
    if (status === 'Graduate') {
      education.value.expectedYear = ''
    } else if (status === 'Ongoing') {
      education.value.yearGraduated = ''
    }
  },
)

watch([educations, isEducationLoading], () => {
  // console.log('educations:', educations.value)
})

async function addEducation() {
  const isValidForm = await eduForm.value.validate()
  if (!isValidForm) {
    $q.notify({
      type: 'warning',
      message: 'Please fill in all required fields.',
    })
    return
  }

  isSubmittingEducation.value = true // Start spinner

  try {
    if (!props.applicantDocumentId) {
      $q.notify({ type: 'negative', message: 'Applicant documentId not set.' })
      return
    }

    await addApplicantEducation(props.applicantDocumentId, education.value, courses.value)

    const selectedCourse = education.value.course
    const courseName =
      typeof selectedCourse === 'object' && selectedCourse !== null
        ? selectedCourse.name
        : selectedCourse || 'N/A'

    educations.value.push({
      ...education.value,
      course: { name: courseName }, // make sure course has a `name` field
      customCourse: education.value.customCourse || '',
    })

    educations.value.sort((a, b) => {
      return (parseInt(b.yearGraduated) || 0) - (parseInt(a.yearGraduated) || 0)
    })

    // Reset
    education.value = {
      level: '',
      course: '',
      customCourse: '',
      yearGraduated: '',
      expectedYear: '',
      numberOfUnits: '',
      collegeStatus: '',
      postGradStatus: '',
      schoolName: '',
      honors: '',
    }
    eduForm.value.resetValidation()

    $q.notify({ type: 'positive', message: 'Education added successfully!' })
  } catch (err) {
    console.error('Error adding education:', err)
    $q.notify({ type: 'negative', message: 'Failed to add education.' })
  } finally {
    isSubmittingEducation.value = false // Stop spinner
  }
}

onMounted(async () => {
  if (props.applicantDocumentId) {
    isEducationLoading.value = true
    try {
      const backendEducations = await fetchApplicantEducations(props.applicantDocumentId)
      if (backendEducations.length > 0) {
        educations.value = backendEducations.sort((a, b) => {
          return (parseInt(b.yearGraduated) || 0) - (parseInt(a.yearGraduated) || 0)
        })
      }
    } catch {
      $q.notify({
        type: 'negative',
        message: 'Failed to load applicant education.',
      })
    } finally {
      isEducationLoading.value = false
    }
  }
})

async function removeEducation(item) {
  if (!item || !item.documentId) return
  educationToDelete.value = item
  showDeleteDialog.value = true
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

async function submitEducationAttachment() {
  if (!educationFile.value) {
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
      message: 'Uploading your education attachment...',
      timeout: 2000,
    })

    await uploadEducationAttachment(props.applicantDocumentId, educationFile.value)

    $q.notify({
      type: 'positive',
      message: 'Education attachment uploaded successfully!',
      actions: [
        {
          label: 'Dismiss',
          color: 'white',
        },
      ],
    })

    educationFile.value = null
    fileError.value = null
  } catch (err) {
    console.error('Error uploading education attachment:', err)
    $q.notify({
      type: 'negative',
      message: 'Failed to upload education attachment. Please try again.',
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
.education-form {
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

.education-table {
  border-radius: 8px;
  overflow: hidden;
}

.education-table:deep(.q-table__top) {
  background: #f8f9ff;
}

.education-table:deep(.q-table thead th) {
  background: #e8eaff;
  font-weight: 600;
  color: #2d3748;
}

.education-table:deep(.q-table tbody tr:hover) {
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
