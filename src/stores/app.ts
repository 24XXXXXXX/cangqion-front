import { defineStore } from 'pinia'
import { ref } from 'vue'
import Cookies from 'js-cookie'

export enum DeviceType {
  Mobile,
  Desktop
}

export const useAppStore = defineStore('app', () => {
  // State
  const sidebar = ref({
    opened: true,
    withoutAnimation: false
  })
  const device = ref(DeviceType.Desktop)
  const statusNumber = ref<number>(0)

  // Actions
  const toggleSidebar = (withoutAnimation: boolean) => {
    sidebar.value.opened = !sidebar.value.opened
    sidebar.value.withoutAnimation = withoutAnimation
    if (sidebar.value.opened) {
      Cookies.set('sidebarStatus', 'opened')
    } else {
      Cookies.set('sidebarStatus', 'closed')
    }
  }

  const closeSidebar = (withoutAnimation: boolean) => {
    sidebar.value.opened = false
    sidebar.value.withoutAnimation = withoutAnimation
    Cookies.set('sidebarStatus', 'closed')
  }

  const toggleDevice = (deviceType: DeviceType) => {
    device.value = deviceType
  }

  const setStatusNumber = (num: number) => {
    statusNumber.value = num
  }

  return {
    sidebar,
    device,
    statusNumber,
    toggleSidebar,
    closeSidebar,
    toggleDevice,
    setStatusNumber
  }
}, {
  persist: true
})
















