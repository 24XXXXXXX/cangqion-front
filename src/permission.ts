import router from './router'
import NProgress from 'nprogress'
import 'nprogress/nprogress.css'
import type { RouteLocationNormalized } from 'vue-router'
import { useUserStore } from '@/stores/user'
import Cookies from 'js-cookie'

NProgress.configure({ showSpinner: false })

router.beforeEach(async (to: RouteLocationNormalized, _from: RouteLocationNormalized, next: any) => {
  NProgress.start()
  const userStore = useUserStore()
  
  if (Cookies.get('token') || userStore.token) {
    next()
  } else {
    if (!to.meta.notNeedAuth) {
      next('/login')
    } else {
      next()
    }
  }
})

router.afterEach((to: RouteLocationNormalized) => {
  NProgress.done()
  document.title = (to.meta.title as string) || '快食尚'
})
