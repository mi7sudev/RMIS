// src/api/fetchUsers.js
import axios from 'axios'
import qs from 'qs'
import { Notify } from 'quasar'

axios.defaults.withCredentials = true // Send cookies automatically

axios.interceptors.response.use(
  (response) => {
    return response
  },
  (error) => {
    if (error.response?.status === 401) {
      console.warn('🔒 Session expired - logging out user')

      localStorage.removeItem('user')
      localStorage.removeItem('jwt')

      Notify.create({
        type: 'warning',
        message: '⏱️ Your session has expired. Please login again.',
        position: 'top',
        timeout: 5000,
      })

      setTimeout(() => {
        window.location.href = '/login'
      }, 1000)
    }

    return Promise.reject(error)
  },
)

export async function deleteApplicantAwardByDocumentId(documentId) {
  try {
    const res = await axios.delete(
      `http://localhost:1338/api/my-awards/${documentId}`,
    )
    return res.data
  } catch (err) {
    console.error('❌ Failed to delete applicant award:', err.response?.data || err)
    throw err
  }
}

export async function deleteApplicantTrainingByDocumentId(documentId) {
  try {
    const res = await axios.delete(
      `http://localhost:1338/api/my-trainings/${documentId}`,
    )
    return res.data
  } catch (err) {
    console.error('❌ Failed to delete training:', err.response?.data || err)
    throw err
  }
}

export async function deleteApplicantWorkExperienceByDocumentId(documentId) {
  try {
    const res = await axios.delete(
      `http://localhost:1338/api/my-work-experiences/${documentId}`,
    )
    return res.data
  } catch (err) {
    console.error('❌ Failed to delete work experience:', err.response?.data || err)
    throw err
  }
}

export async function deleteApplicantEducationByDocumentId(documentId) {
  try {
    const res = await axios.delete(
      `http://localhost:1338/api/my-educations/${documentId}`,
    )
    return res.data
  } catch (err) {
    console.error('❌ Failed to delete applicant education:', err.response?.data || err)
    throw err
  }
}

// ======================
// Fetch All Users + Eligibilities (JWT-authenticated)
// ======================
export function fetchUsers() {
  return axios
    .get('http://localhost:1338/api/get-user')
    .then((res) => [res.data]) // Wrap in array for backward compatibility
    .catch((err) => {
      console.error('❌ Failed to fetch users:', err.response?.data || err)
      throw err
    })
}

// ======================
// Fetch Single User by ID (JWT AUTHENTICATED)
// ======================
export function fetchUserById() {
  return axios
    .get(`http://localhost:1338/api/get-user`, {
      withCredentials: true, // Send cookies with request
    })
    .then((res) => res.data)
    .catch((err) => {
      const errorMsg = err.response?.data?.error?.message || err.message
      console.error('❌ Failed to fetch user by ID:', errorMsg)
      console.error('Full error:', err.response?.data || err)

      if (err.response?.status === 401) {
        console.warn('⚠️ JWT authentication failed. Please log in again.')
      }

      throw err
    })
}

// ======================
// Get Current User (OPTIMIZED VERSION)
// ======================
export async function getCurrentUser(LocalStorage = null) {
  try {
    // Get stored user from LocalStorage - if LocalStorage is passed, use it (from components)
    // Otherwise try to use it directly if available
    let storedUser = null

    if (LocalStorage) {
      storedUser = LocalStorage.getItem('user')
    } else if (typeof window !== 'undefined' && window.localStorage) {
      storedUser = JSON.parse(window.localStorage.getItem('user') || 'null')
    }

    if (!storedUser) {
      throw new Error('No user session found. Please log in again.')
    }

    // 🔐 Use JWT-authenticated endpoint (no ID needed)
    if (storedUser.id) {
      const response = await fetchUserById() // JWT from cookie identifies user
      return response // This already contains the user data with applicant_id populated
    }

    // Fallback to the old method if no ID is available
    if (storedUser.documentId) {
      const data = await fetchUsers()
      const users = Array.isArray(data.data) ? data.data : data
      const currentUser = users.find((u) => u.documentId === storedUser.documentId)

      if (!currentUser) {
        throw new Error('User not found')
      }

      return currentUser
    }

    throw new Error('No user identifier found in session')
  } catch (err) {
    console.error('❌ Failed to fetch current user:', err)
    throw err
  }
}

// ======================
// Update Applicant by Document ID (JWT-authenticated - no token exposed)
// ======================
export function updateApplicantByDocumentId(_documentId, payload) {
  return axios.put(`http://localhost:1338/api/my-applicant`, {
    data: payload,
  })
}
export function fetchJobPostingsAuth() {
  // Ang URL ay depende sa kung anong route ang ginawa mo para sa controller sa itaas
  const jobUrl = `http://localhost:1338/api/auth-jobpostings`

  return axios
    .get(jobUrl, {
      withCredentials: true,
    })
    .then((res) => {
      // Direct data na ang ibabalik ng custom controller mo
      return res.data
    })
    .catch((error) => {
      console.error('❌ Error fetching job postings:', error)
      throw error
    })
}
// ======================
// Fetch Job Postings
// ======================
export function fetchJobPostings() {
  const jobQuery = qs.stringify(
    {
      populate: {
        applicants: {
          populate: '*', // Kunin ang buong applicant details
        },
        postions: {
          populate: {
            place_of_assignment: {
              populate: '*',
            },
          },
        },
        applications: {
          fields: ['documentId'], // Kunin lang ang documentId para sa optimization
        },
      },
    },
    { encodeValuesOnly: true },
  )

  const jobUrl = `http://localhost:1338/api/jobpostings?${jobQuery}`

  // Ang withCredentials ay dapat nasa second argument ng axios.get, hindi kasama sa URL string
  return axios
    .get(jobUrl, {
      withCredentials: true,
    })
    .then((res) => {
      // Sa Strapi V5, ang data ay nasa res.data.data
      return res.data
    })
    .catch((error) => {
      console.error('❌ Error fetching job postings:', error)
      throw error
    })
}

// ======================
// Create Application Record (JWT-authenticated - no token exposed)
// ======================
export async function createApplication(_applicantDocumentId, jobDocumentId, status = 'Applied') {
  if (!jobDocumentId) {
    throw new Error('Missing jobDocumentId')
  }

  const url = 'http://localhost:1338/api/my-applications?populate=*'
  const payload = {
    data: {
      application_status: status,
      job: {
        connect: [{ documentId: jobDocumentId }],
      },
    },
  }

  const res = await axios.post(url, payload, {
    headers: {
      'Content-Type': 'application/json',
    },
  })
  return res.data
}

// ======================
// Upload File
// ======================
export function uploadApplicantFile(file) {
  const formData = new FormData()
  formData.append('files', file) // 'files' is the field name Strapi expects
  return axios.post('http://localhost:1338/api/my-upload', formData)
}

// ======================
// Upload and attach Eligibility document to Applicant
// ======================
export async function uploadEligibilityAttachment(applicantDocumentId, file) {
  if (!applicantDocumentId) throw new Error('Missing applicantDocumentId')
  if (!file) throw new Error('No file selected')

  // 1) Upload to Strapi Media Library
  const uploadRes = await uploadApplicantFile(file)
  const uploaded = uploadRes?.data?.[0]
  if (!uploaded?.id) throw new Error('Upload failed: no file id returned')

  // 2) Attach to applicant's eligibility_attachment field
  const payload = { eligibility_attachment: uploaded.id }
  const res = await updateApplicantByDocumentId(applicantDocumentId, payload)
  return res.data
}

// ======================
// Upload and attach Education document to Applicant
// ======================
export async function uploadEducationAttachment(applicantDocumentId, file) {
  if (!applicantDocumentId) throw new Error('Missing applicantDocumentId')
  if (!file) throw new Error('No file selected')

  // 1) Upload to Strapi Media Library
  const uploadRes = await uploadApplicantFile(file)
  const uploaded = uploadRes?.data?.[0]
  if (!uploaded?.id) throw new Error('Upload failed: no file id returned')

  // 2) Attach to applicant's education_attachment field
  const payload = { education_attachment: uploaded.id }
  const res = await updateApplicantByDocumentId(applicantDocumentId, payload)
  return res.data
}

// ======================
// Upload and attach Work Experience document to Applicant
// ======================
export async function uploadWorkExperienceAttachment(applicantDocumentId, file) {
  if (!applicantDocumentId) throw new Error('Missing applicantDocumentId')
  if (!file) throw new Error('No file selected')

  // 1) Upload to Strapi Media Library
  const uploadRes = await uploadApplicantFile(file)
  const uploaded = uploadRes?.data?.[0]
  if (!uploaded?.id) throw new Error('Upload failed: no file id returned')

  // 2) Attach to applicant's work_experience_attachment field
  const payload = { work_experience_attachment: uploaded.id }
  const res = await updateApplicantByDocumentId(applicantDocumentId, payload)
  return res.data
}

// ======================
// Upload and attach Training document to Applicant
// ======================
export async function uploadTrainingAttachment(applicantDocumentId, file) {
  if (!applicantDocumentId) throw new Error('Missing applicantDocumentId')
  if (!file) throw new Error('No file selected')

  // 1) Upload to Strapi Media Library
  const uploadRes = await uploadApplicantFile(file)
  const uploaded = uploadRes?.data?.[0]
  if (!uploaded?.id) throw new Error('Upload failed: no file id returned')

  // 2) Attach to applicant's training_attachment field
  const payload = { training_attachment: uploaded.id }
  const res = await updateApplicantByDocumentId(applicantDocumentId, payload)
  return res.data
}

// ======================
// Upload and attach Award document to Applicant
// ======================
export async function uploadAwardAttachment(applicantDocumentId, file) {
  if (!applicantDocumentId) throw new Error('Missing applicantDocumentId')
  if (!file) throw new Error('No file selected')

  // 1) Upload to Strapi Media Library
  const uploadRes = await uploadApplicantFile(file)
  const uploaded = uploadRes?.data?.[0]
  if (!uploaded?.id) throw new Error('Upload failed: no file id returned')

  // 2) Attach to applicant's award_attachment field
  const payload = { award_attachment: uploaded.id }
  const res = await updateApplicantByDocumentId(applicantDocumentId, payload)
  return res.data
}

// ======================
// Create Applicant Form (link applicant + file) + Update Applicant
// ======================
export async function createApplicantForm(applicantDocumentId, fileId) {
  await axios.put(`http://localhost:1338/api/my-applicant`, {
    data: {
      applicant: {
        connect: [{ documentId: applicantDocumentId }],
      },
      attachment: fileId,
    },
  })

  return axios.put(`http://localhost:1338/api/my-applicant`, {
    data: { is_fillouted: true },
  })
}

// ======================
// Fetch Eligibility Titles Library
// ======================
export function fetchEligibilityTitles() {
  // 📚 Public endpoint (no token needed)
  return axios
    .get('http://localhost:1338/api/eligibility-titles')
    .then((res) => res.data.data)
    .catch((err) => {
      console.error('❌ Failed to fetch eligibility titles:', err)
      return []
    })
}

export async function fetchApplicantEligibilities() {
  try {
    const res = await axios.get(
      'http://localhost:1338/api/my-eligibilities',
    )

    // applicant_eligibilities is an array inside res.data.data
    const raw = res.data.data?.applicant_eligibilities || []

    return raw.map((item) => ({
      id: item.id,
      documentId: item.documentId,
      rating: item.rating,
      examDate: item.exam_date,
      examPlace: item.exam_place,
      license: item.license_number,
      validityDate: item.license_validity,

      title:
        item.specific_eligibilities && item.specific_eligibilities.length > 0
          ? item.specific_eligibilities.map((e) => e.name).join(', ')
          : 'Untitled',
      specific_eligibilities: item.specific_eligibilities, // for debugging
    }))
  } catch (err) {
    console.error('❌ Failed to fetch applicant eligibilities:', err)
    return []
  }
}
// ======================
// Submit New Applicant Eligibility (JWT-authenticated - no token exposed)
// ======================
export async function submitApplicantEligibility(
  _applicantDocumentId,
  eligibilityData,
  eligibilityTitles,
) {
  // 🔒 Use JWT-authenticated endpoint (no token exposed)
  const selectedTitle = eligibilityTitles.find((e) => e.documentId === eligibilityData.title)
  const specificEligibilityDocId = selectedTitle?.documentId

  if (!specificEligibilityDocId) {
    throw new Error('Missing specific eligibility documentId')
  }

  const payload = {
    data: {
      rating: eligibilityData.rating,
      exam_date: eligibilityData.examDate,
      exam_place: eligibilityData.examPlace,
      license_number: eligibilityData.license || null,
      license_validity: eligibilityData.validityDate || null,
      specific_eligibilities: {
        connect: [{ documentId: specificEligibilityDocId }],
      },
    },
  }

  try {
    await axios.post(
      'http://localhost:1338/api/my-eligibilities?populate=*',
      payload,
    )

    const updatePayload = {
      specific_eligibilities: {
        connect: [{ documentId: specificEligibilityDocId }],
      },
    }

    await axios.put(`http://localhost:1338/api/my-applicant`, {
      data: updatePayload,
    })

    return true
  } catch (err) {
    console.error('❌ Error submitting eligibility:', err.response?.data || err)
    throw err
  }
}
export async function deleteEligibilityByDocumentId(parentDocId, eligibilityDocIds) {
  try {
    const resParent = await axios.delete(
      `http://localhost:1338/api/my-eligibilities/${parentDocId}`,
    )

    const res = await axios.put(
      `http://localhost:1338/api/my-applicant`,
      {
        data: {
          specific_eligibilities: {
            disconnect: [eligibilityDocIds],
          },
        },
      },
    )

    return {
      parent: resParent.data,
      specific: res.data,
    }
  } catch (err) {
    console.error('❌ Error deleting eligibility:', err.response?.data || err)
    throw err
  }
}

// ======================
// Fetch Courses Library
// ======================
export async function fetchCourses() {
  // 📚 Public endpoint (no token needed)
  const allCourses = []
  let page = 1
  let totalPages = 1

  try {
    do {
      const res = await axios.get(
        `http://localhost:1338/api/courses?populate=*&pagination[page]=${page}&pagination[pageSize]=100`,
      )
      const data = res.data.data || []
      allCourses.push(...data)

      totalPages = res.data.meta?.pagination?.pageCount || 1
      page++
    } while (page <= totalPages)
    return allCourses
  } catch (err) {
    console.error('❌ Failed to fetch courses:', err)
    return []
  }
}

export async function addApplicantEducation(applicantDocumentId, educationData, coursesLibrary) {
  educationData.course?.documentId
    ? coursesLibrary.find((c) => c.documentId === educationData.course.documentId)
    : coursesLibrary.find(
        (c) => c.name === educationData.course || c.documentId === educationData.course,
      )

  const isOthers =
    typeof educationData.course === 'object' &&
    educationData.course.name === 'Others' &&
    ['College', 'Post-Graduate', 'Vocational/Trade Course'].includes(educationData.course.level)

  const shouldConnectCourse =
    typeof educationData.course === 'object' && educationData.course.documentId

  const courseName =
    typeof educationData.course === 'object' && educationData.course !== null
      ? educationData.course.name
      : educationData.course || null

  // Handle Post-Graduate ongoing status
  const isOngoing =
    educationData.level === 'Post-Graduate' && educationData.postGradStatus === 'Ongoing'

  const payload = {
    data: {
      education_level: educationData.level,
      school_name: educationData.schoolName,
      year_graduated: isOngoing ? null : educationData.yearGraduated || null,
      ongoing: educationData.level === 'Post-Graduate' ? isOngoing : null,
      applicant_id: {
        connect: [{ documentId: applicantDocumentId }],
      },
      courses: shouldConnectCourse
        ? {
            connect: [{ documentId: educationData.course.documentId }],
          }
        : undefined,
      course: courseName, // <-- ✅ put the name in the course field
      specify_others: isOthers ? educationData.customCourse || null : null,
      units_earned: educationData.numberOfUnits || null,
      awards: educationData.honors || null,
    },
  }

  try {
    // console.log('📤 Sending education payload:', JSON.stringify(payload, null, 2))
    // 🔒 Use JWT-authenticated endpoint (no token exposed)
    const res = await axios.post(
      'http://localhost:1338/api/my-educations?populate=*',
      payload,
    )
    return res.data
  } catch (err) {
    console.error('❌ Failed to add applicant education:', err)
    console.error('❌ Strapi error response:', err.response?.data)
    console.error('❌ Payload that failed:', JSON.stringify(payload, null, 2))
    throw err
  }
}

export async function fetchApplicantEducations(applicantDocumentId) {
  try {
    const res = await axios.get(
      'http://localhost:1338/api/my-educations',
    )
    const allEducations = res.data.data || []

    return allEducations
      .filter((e) => e.applicant_id?.documentId === applicantDocumentId)
      .map((e) => ({
        id: e.id,
        documentId: e.documentId,
        level: e.education_level,
        schoolName: e.school_name,
        yearGraduated: e.year_graduated,
        expectedYear: e.expected_year || null,
        numberOfUnits: e.units_earned,
        honors: e.awards,
        ongoing: e.ongoing,
        collegeStatus:
          e.education_level === 'College' && e.units_earned ? 'Undergraduate' : 'Graduate',
        postGradStatus:
          e.education_level === 'Post-Graduate' ? (e.ongoing ? 'Ongoing' : 'Graduate') : '',
        course: e.courses?.[0]
          ? { name: e.courses[0].name, documentId: e.courses[0].documentId }
          : { name: e.course || e.other_course || 'N/A' },
        customCourse: e.specify_others,
      }))
  } catch (err) {
    console.error('❌ Failed to fetch applicant educations:', err)
    return []
  }
}

// ======================
// Add Applicant Work Experience
// ======================
export async function addApplicantWorkExperience(applicantDocumentId, experienceData) {
  if (!applicantDocumentId) {
    throw new Error('Missing applicant documentId')
  }

  const payload = {
    data: {
      position_title: experienceData.positionTitle,
      status_of_employment: experienceData.statusOfEmployment,
      employer_name: experienceData.companyName,
      is_govt_service: experienceData.governmentService === 'Y',
      inclusive_date_from: experienceData.dateFrom,
      inclusive_date_to: experienceData.dateTo || null,
      year_decimal: experienceData.year_decimal || null,
      applicant_id: {
        connect: [{ documentId: applicantDocumentId }],
      },
    },
  }

  try {
    const res = await axios.post(
      'http://localhost:1338/api/my-work-experiences',
      payload,
    )
    return res.data
  } catch (err) {
    console.error('❌ Failed to add work experience:', err.response?.data || err)
    throw err
  }
}

export async function fetchApplicantWorkExperiences(applicantDocumentId) {
  try {
    const res = await axios.get(
      'http://localhost:1338/api/my-work-experiences',
    )

    const all = res.data.data || []

    return all
      .filter((exp) => exp.applicant_id?.documentId === applicantDocumentId)
      .map((exp) => ({
        id: exp.id,
        documentId: exp.documentId,
        positionTitle: exp.position_title,
        statusOfEmployment: exp.status_of_employment,
        companyName: exp.employer_name,
        governmentService: exp.is_govt_service ? 'Y' : 'N',
        dateFrom: exp.inclusive_date_from,
        dateTo: exp.inclusive_date_to,
      }))
  } catch (err) {
    console.error('❌ Failed to fetch work experiences:', err.response?.data || err)
    return []
  }
}

// ======================
// Add Applicant Training (NEW)
// ======================
export async function addApplicantTraining(applicantDocumentId, trainingData) {
  if (!applicantDocumentId) {
    throw new Error('Missing applicant documentId')
  }

  let numberHours = parseFloat(trainingData.hours)

  const payload = {
    data: {
      title_of_training: trainingData.trainingTitle,
      inclusive_date_from: trainingData.dateFrom,
      inclusive_date_to: trainingData.dateTo,
      number_hours: numberHours,
      hour_decimal: numberHours,
      type_of_training: trainingData.trainingType,
      specify_training:
        trainingData.trainingType === 'Other' ? trainingData.customTrainingType : null,
      applicant_id: {
        connect: [{ documentId: applicantDocumentId }],
      },
    },
  }

  try {
    const res = await axios.post(
      'http://localhost:1338/api/my-trainings?populate=*',
      payload,
    )
    return res.data
  } catch (err) {
    console.error('❌ Failed to add training:', err.response?.data || err)
    throw err
  }
}

// ======================
// Fetch Applicant Trainings
// ======================
export async function fetchApplicantTrainings(applicantDocumentId) {
  try {
    const res = await axios.get(
      'http://localhost:1338/api/my-trainings',
    )
    const allTrainings = res.data.data || []

    return allTrainings
      .filter((t) => t.applicant_id?.documentId === applicantDocumentId)
      .map((t) => ({
        id: t.id,
        documentId: t.documentId,
        title_of_training: t.title_of_training,
        type_of_training: t.type_of_training,
        specify_training: t.specify_training,
        inclusive_date_from: t.inclusive_date_from,
        inclusive_date_to: t.inclusive_date_to,
        number_hours: t.number_hours,
      }))
  } catch (err) {
    console.error('❌ Failed to fetch applicant trainings:', err.response?.data || err)
    return []
  }
}

// ======================
// Add Recognition
// ======================
export async function addApplicantAward(applicantDocumentId, recognitionData) {
  if (!applicantDocumentId) {
    throw new Error('Missing applicant documentId')
  }

  const payload = {
    data: {
      recognition_type: recognitionData.recognition_type,
      award_type: recognitionData.award_type,
      recognition_scope: recognitionData.recognition_scope,
      recognition_category: recognitionData.recognition_category,
      recognition_subcategory: recognitionData.recognition_subcategory || null,
      recognition_details: recognitionData.recognition_details,

      // Send null instead of empty string when not needed
      recognition_provider:
        recognitionData.recognition_category === 'Commercialized technology'
          ? null
          : recognitionData.recognition_provider || null,

      date_granted:
        recognitionData.recognition_category === 'Commercialized technology'
          ? null
          : recognitionData.date_granted || null,

      points: Number(recognitionData.points),
      applicant: {
        connect: [{ documentId: applicantDocumentId }],
      },
    },
  }

  try {
    const res = await axios.post(
      'http://localhost:1338/api/my-awards?populate=*',
      payload,
    )
    return res.data
  } catch (err) {
    console.error('❌ Failed to add applicant recognition:', err.response?.data || err)
    throw err
  }
}

// ======================
// Fetch Applicant Awards / Recognitions
// ======================
export async function fetchApplicantAwards(applicantDocumentId) {
  try {
    const res = await axios.get('http://localhost:1338/api/my-awards')
    const allAwards = res.data.data || []

    return allAwards
      .filter((award) => award.applicant?.documentId === applicantDocumentId)
      .map((award) => ({
        id: award.id,
        documentId: award.documentId,
        recognition_type: award.recognition_type,
        award_type: award.award_type,
        recognition_scope: award.recognition_scope,
        recognition_category: award.recognition_category,
        recognition_subcategory: award.recognition_subcategory,
        recognition_details: award.recognition_details,
        recognition_provider: award.recognition_provider,
        date_granted: award.date_granted,
        number: award.number,
      }))
  } catch (err) {
    console.error('❌ Failed to fetch applicant awards:', err)
    return []
  }
}

// ======================
// Fetch Applicants Data (JWT-authenticated - returns current user's applicant only)
// ======================
export async function fetchApplicants() {
  try {
    const response = await axios.get(
      'http://localhost:1338/api/my-applicant',
    )
    // Return in format expected by MainLayout (wrapping in data.data structure)
    return { data: [response.data.data] }
  } catch (error) {
    console.error('❌ Failed to fetch applicants:', error)
    throw error
  }
}

// ======================
// Fetch Single Applicant by Document ID (JWT-authenticated - returns current user's applicant)
// ======================
// eslint-disable-next-line no-unused-vars
export async function fetchApplicantByDocumentId(documentId) {
  try {
    const response = await axios.get(
      'http://localhost:1338/api/my-applicant',
    )
    return response.data
  } catch (error) {
    console.error('❌ Failed to fetch applicant:', error)
    throw error
  }
}

// ======================
// Fetch Applied Jobs for Applicant (Updated to use applicants endpoint)
// ======================
export async function fetchAppliedJobs(userEmail) {
  try {
    const response = await fetchApplicants()
    const allApplicants = response.data || []

    // Find the current user's applicant record by email
    const currentApplicant = allApplicants.find(
      (applicant) =>
        applicant.email_address === userEmail ||
        (applicant.user && applicant.user.email === userEmail),
    )

    if (!currentApplicant) {
      // console.log('No applicant record found for user:', userEmail)
      return []
    }

    // Return the jobIds array which contains the applied jobs
    return currentApplicant.jobIds || []
  } catch (error) {
    console.error('❌ Failed to fetch applied jobs:', error)
    throw error
  }
}
