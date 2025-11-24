<template>
  <div>
    <div class="logo">
      <!-- <img
        src="./../../../assets/logo.png"
        width="122.5"
        alt=""
      > -->
      <!-- <img
        src="@/assets/login/login-logo.png"
        alt=""
        style="width: 120px; height: 31px"
      /> -->
      <div v-if="!isCollapse"
           class="sidebar-logo">
        <img src="@/assets/login/logo.png"
             style="width: 120px; height: 31px">
      </div>
      <div v-else
           class="sidebar-logo-mini">
        <img src="@/assets/login/mini-logo.png">
      </div>
    </div>
    <ElScrollbar wrap-class="scrollbar-wrapper">
      <ElMenu :default-openeds="defOpen"
               :default-active="defAct"
               :collapse="isCollapse"
               :background-color="variables.menuBg"
               :text-color="variables.menuText"
               :active-text-color="variables.menuActiveText"
               :unique-opened="false"
               :collapse-transition="false"
               mode="vertical">
        <sidebar-item v-for="route in routes"
                      :key="route.path"
                      :item="route"
                      :base-path="route.path"
                      :is-collapse="isCollapse" />
        <!-- <div class="sub-menu">
          <div class="avatarName">
            {{ name }}
          </div>
          <div class="img">
            <img
              src="./../../../assets/icons/btn_close@2x.png"
              class="outLogin"
              alt="退出"
              @click="logout"
            />
          </div>
        </div> -->
      </ElMenu>
    </ElScrollbar>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMenu, ElScrollbar } from 'element-plus'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import SidebarItem from './SidebarItem.vue'
import * as variablesModule from '@/styles/_variables.scss'
import Cookies from 'js-cookie'

const variables = (variablesModule as any).default || variablesModule

defineOptions({
  name: 'SideBar'
})

const route = useRoute()
const router = useRouter()
const appStore = useAppStore()
const userStore = useUserStore()

const name = computed(() => {
  return (userStore.userInfo as any).name
    ? (userStore.userInfo as any).name
    : JSON.parse(Cookies.get('user_info') || '{}').name
})

const defOpen = computed(() => {
  let path = ['/']
  routes.value.forEach((n: any) => {
    if (n.meta.roles && n.meta.roles[0] === roles.value[0]) {
      path.splice(0, 1, n.path)
    }
  })
  return path
})

const defAct = computed(() => {
  return route.path
})

const sidebar = computed(() => appStore.sidebar)

const roles = computed(() => userStore.roles)

const routes = computed(() => {
  const allRoutes = router.getRoutes()
  const menuList: any[] = []
  const menu = allRoutes.find(item => item.path === '/')
  if (menu && menu.children) {
    return menu.children
  }
  return menuList
})

const isCollapse = computed(() => !sidebar.value.opened)

const logout = async () => {
  await userStore.logout()
  router.replace({ path: '/login' })
}
</script>

<style lang="scss" scoped>
.logo {
  text-align: center;
  background-color: #ffc100;
  padding: 15px 0 0;
  height: 60px;
  img {
    display: inline-block;
  }
}
.sidebar-logo-mini {
  img {
    width: 30px;
    height: 30px;
  }
}
.el-scrollbar {
  height: 100%;
  background-color: rgb(52, 55, 68);
}

.el-menu {
  border: none;
  height: calc(95vh - 23px);
  width: 100% !important;
  padding: 47px 15px 0;
}
</style>
