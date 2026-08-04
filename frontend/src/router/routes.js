const routes = [
  {
    path: '/',
    component: () => import('layouts/MainLayout.vue'),
    children: [
      {
        path: '/sign-in',
        component: () => import('pages/SignIn.vue'),
      },
      {
        path: '/email-verification',
        component: () => import('pages/EmailVerifcation.vue'),
      },
      {
        path: '/user-registration/:id',
        component: () => import('src/pages/SignUp.vue'),
      },
      {
        path: '/forgot-password',
        name: 'ForgotPassword',
        component: () => import('pages/ForgotPassword.vue'), // adjust path as needed
      },
      {
        path: '/reset-password/:id',
        name: 'ResetPassword',
        component: () => import('pages/ResetPassword.vue'), // adjust path as needed
      },
      { path: '/', component: () => import('pages/JobPosting.vue') }, // Added route for JobPosting.vue
      {
        path: '/summary',
        component: () => import('components/SummaryForm.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/user-profile',
        component: () => import('pages/UserProfile.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/home',
        component: () => import('src/pages/HomeJobPosting.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/my-applications',
        component: () => import('src/pages/JobForm.vue'),
        meta: { requiresAuth: true },
      },
    ],
  },

  // Always leave this as last one,
  // but you can also remove it
  {
    path: '/:catchAll(.*)*',
    component: () => import('pages/ErrorNotFound.vue'),
  },
]

export default routes
