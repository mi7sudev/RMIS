import { LocalStorage } from 'quasar'

export default async ({ router }) => {
  router.beforeEach((to, from, next) => {
    const user = LocalStorage.getItem('user')

    const requiresAuth = to.matched.some((record) => record.meta.requiresAuth)
    if (requiresAuth && !user) {
      next('/')
    } else if (!requiresAuth && user) {
      next('/home')
    } else {
      next()
    }
  })
}
