<template>
  <q-layout view="lHh Lpr lFf">
    <q-header elevated class="bg-white text-grey-9">
      <q-toolbar class="mobile-toolbar">
        <!-- Logo -->
        <div class="logo-container">
          <q-img
            src="../assets/logo.png"
            alt="Logo"
            class="logo-img"
          />
          <q-img
            src="../assets/logo122.png"
            alt="Logo"
            class="logo-img"
          />
        </div>
        
        <!-- Title -->
        <q-toolbar-title class="toolbar-title">
          <div class="title-text">
            <div class="title-line">Recruitment Management</div>
            <div class="title-line">Information System (RMIS)</div>
          </div>
        </q-toolbar-title>

        <q-space />

        <!-- Desktop Navigation -->
        <div class="desktop-nav">
          <template v-if="!userFullName">
            <q-btn flat round dense icon="home" aria-label="Home" class="q-mr-xs" />
            <q-btn flat round dense icon="account_circle" aria-label="Profile" class="q-mr-xs" />
            <q-btn flat round dense icon="work" aria-label="Jobs" class="q-mr-xs" />
          </template>
          <template v-else>
            <q-btn
              flat
              dense
              label="Home"
              class="q-mr-xs nav-btn"
              @click="goHome"
              :class="{ 'nav-btn-active': route.path === '/home' }"
            />
            <q-btn
              flat
              dense
              label="Profile"
              class="q-mr-xs nav-btn"
              @click="goProfile"
              :class="{ 'nav-btn-active': route.path === '/user-profile' }"
            />
            <q-btn
              flat
              dense
              label="Application"
              @click="$router.push('/my-applications')"
              class="q-mr-xs nav-btn"
            />
          </template>

          <q-separator vertical inset class="nav-separator" />

          <!-- User/Sign In Button -->
          <q-btn v-if="userFullName" flat dense :label="`Hi ${userFullName}`" ref="userBtn">
            <q-menu anchor="bottom right" self="top right">
              <q-list style="min-width: 120px">
                <q-item clickable v-close-popup @click="logout">
                  <q-item-section>Logout</q-item-section>
                </q-item>
              </q-list>
            </q-menu>
          </q-btn>
          <q-btn v-else label="Sign In" flat dense @click="handleSignInClick" />
        </div>

        <!-- Mobile Menu Button -->
        <q-btn
          flat
          dense
          round
          icon="menu"
          class="mobile-menu-btn"
          @click="leftDrawerOpen = !leftDrawerOpen"
        />
      </q-toolbar>
    </q-header>

    <!-- Mobile Drawer -->
    <q-drawer
      v-model="leftDrawerOpen"
      side="right"
      overlay
      behavior="mobile"
      bordered
      class="mobile-drawer"
    >
      <q-list>
        <q-item-label header>Menu</q-item-label>
        
        <template v-if="userFullName">
          <q-item clickable @click="goHome" v-ripple :active="route.path === '/home'">
            <q-item-section avatar>
              <q-icon name="home" />
            </q-item-section>
            <q-item-section>Home</q-item-section>
          </q-item>

          <q-item clickable @click="goProfile" v-ripple :active="route.path === '/user-profile'">
            <q-item-section avatar>
              <q-icon name="account_circle" />
            </q-item-section>
            <q-item-section>Profile</q-item-section>
          </q-item>

          <q-item clickable @click="$router.push('/my-applications')" v-ripple>
            <q-item-section avatar>
              <q-icon name="work" />
            </q-item-section>
            <q-item-section>Application</q-item-section>
          </q-item>

          <q-separator class="q-my-md" />

          <q-item>
            <q-item-section>
              <q-item-label class="text-weight-medium">{{ userFullName }}</q-item-label>
              <q-item-label caption>Signed in</q-item-label>
            </q-item-section>
          </q-item>

          <q-item clickable @click="logout" v-ripple>
            <q-item-section avatar>
              <q-icon name="logout" color="negative" />
            </q-item-section>
            <q-item-section>Logout</q-item-section>
          </q-item>
        </template>

        <template v-else>
          <q-item clickable @click="handleSignInClick" v-ripple>
            <q-item-section avatar>
              <q-icon name="login" />
            </q-item-section>
            <q-item-section>Sign In</q-item-section>
          </q-item>
        </template>
      </q-list>
    </q-drawer>

    <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { LocalStorage } from 'quasar'
import { fetchApplicants } from '../api/fetchUsers'
// import TokenChecker from 'components/TokenChecker.vue'
const router = useRouter()
const route = useRoute()
const userFullName = ref('')
const leftDrawerOpen = ref(false)

// const userIsLoggedIn = computed(() => {
//   // Use the imported LocalStorage object
//   return !!LocalStorage.getItem('token')
// })

// ✅ Read user from Quasar LocalStorage, and if needed fetch first/last name from applicants API
async function checkUser() {
  const user = LocalStorage.getItem('user')
  if (user) {
    if (user?.first_name && user?.last_name) {
      userFullName.value = `${user.first_name} ${user.last_name?.charAt(0) || ''}.`.replace(
        /\.$/,
        user.last_name ? '.' : '',
      )
      return
    }

    // Attempt to fetch from applicants endpoint using the user's email
    try {
      const response = await fetchApplicants()
      const allApplicants = response?.data || []
      const emailKey = (user.email || user.username || '').toLowerCase()

      const match = allApplicants.find(
        (a) =>
          (a.email_address && a.email_address.toLowerCase() === emailKey) ||
          (a.user?.email && a.user.email.toLowerCase() === emailKey),
      )

      if (match) {
        const updatedUser = {
          ...user,
          first_name: match.first_name,
          last_name: match.last_name,
          applicant_documentId: match.documentId,
        }
        // Persist enriched user for reuse across the app
        LocalStorage.setItem('user', updatedUser)

        userFullName.value = `${match.first_name} ${match.last_name?.charAt(0) || ''}.`.replace(
          /\.$/,
          match.last_name ? '.' : '',
        )
        return
      }
    } catch {
      // Silent fail – fallback to username if present
    }

    if (user?.username) {
      userFullName.value = user.username
    } else {
      userFullName.value = ''
    }
  } else {
    // Ensure UI reflects logged-out state
    userFullName.value = ''
  }
}

// ✅ Initialize on mount
onMounted(() => {
  checkUser()
})

// ✅ Watch for route changes (reactive login UI)
watch(
  () => route.fullPath,
  () => {
    checkUser()
  },
)

const handleSignInClick = () => {
  if (!userFullName.value) {
    router.push('/sign-in')
  }
}

const goHome = () => {
  router.push('/home')
}

const goProfile = () => {
  router.push('/user-profile')
}

const logout = () => {
  try {
    LocalStorage.remove('user')
    LocalStorage.remove('token')
  } catch {
    // no-op
  }
  localStorage.removeItem('user')
  localStorage.removeItem('token')
  userFullName.value = ''
  router.push('/sign-in').then(() => {
    // In case some components cached user state, a light reload helps
    window.location.reload()
  })
}
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap');

/* Logo Styles */
.logo-container {
  display: flex;
  align-items: center;
  gap: 5px;
}

.logo-img {
  width: 120px;
  height: 60px;
}

/* Title Styles */
.toolbar-title {
  font-family: 'Inter', sans-serif;
}

.title-text {
  line-height: 1.2;
  font-weight: 500;
  color: #262652;
}

.title-line {
  font-size: 0.95rem;
}

/* Navigation Buttons */
.nav-btn {
  border-radius: 20px;
  color: #262652;
  border: 2px solid transparent;
}

.nav-btn-active {
  background: #262652 !important;
  color: white !important;
  border: 2px solid #262652;
}

.nav-separator {
  margin: 0 15px;
  height: 58px;
}

/* Desktop Navigation - Hidden on mobile */
.desktop-nav {
  display: flex;
  align-items: center;
  gap: 8px;
}

/* Mobile Menu Button - Hidden on desktop */
.mobile-menu-btn {
  display: none;
  color: #262652;
}

/* Mobile Responsive Styles */
@media (max-width: 1024px) {
  .desktop-nav {
    display: none;
  }

  .mobile-menu-btn {
    display: block;
  }

  .logo-img {
    width: 80px;
    height: 40px;
  }

  .title-line {
    font-size: 0.75rem;
  }

  .mobile-toolbar {
    min-height: 56px !important;
  }
}

@media (max-width: 768px) {
  .logo-container {
    gap: 2px;
  }

  .logo-img {
    width: 60px;
    height: 30px;
  }

  .title-line {
    font-size: 0.65rem;
  }
}

@media (max-width: 480px) {
  .logo-img {
    width: 50px;
    height: 25px;
  }

  .title-line {
    font-size: 0.6rem;
  }

  .logo-container {
    gap: 1px;
  }
}
</style>
