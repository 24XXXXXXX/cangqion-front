import { defineStore } from 'pinia'
import { ref } from 'vue'
import { login, userLogout } from '@/api/employee'
import { 
  getToken, 
  setToken, 
  removeToken, 
  setUserInfo, 
  getUserInfo, 
  removeUserInfo 
} from '@/utils/cookies'
import Cookies from 'js-cookie'
import { ElMessage } from 'element-plus'

export const useUserStore = defineStore('user', () => {
  // State
  const token = ref(getToken() || '')
  const name = ref('')
  const avatar = ref('')
  const storeId = ref('')
  const introduction = ref('')
  const userInfo = ref<any>({})
  const roles = ref<string[]>([])
  const username = ref(Cookies.get('username') || '')

  // Actions
  const setTokenValue = (value: string) => {
    token.value = value
  }

  const setName = (value: string) => {
    name.value = value
  }

  const setUserInfoValue = (value: any) => {
    userInfo.value = { ...value }
  }

  const setAvatar = (value: string) => {
    avatar.value = value
  }

  const setIntroduction = (value: string) => {
    introduction.value = value
  }

  const setRoles = (value: string[]) => {
    roles.value = value
  }

  const setStoreId = (value: string) => {
    storeId.value = value
  }

  const setUsername = (value: string) => {
    username.value = value
  }

  // Login action
  const doLogin = async (loginInfo: { username: string; password: string }) => {
    let { username: user, password } = loginInfo
    user = user.trim()
    setUsername(user)
    Cookies.set('username', user)
    
    const { data } = await login({ username: user, password })
    if (String(data.code) === '1') {
      setTokenValue(data.data.token)
      setToken(data.data.token)
      setUserInfoValue(data.data)
      Cookies.set('user_info', JSON.stringify(data.data))
      return data
    } else {
      ElMessage.error(data.msg)
      throw new Error(data.msg)
    }
  }

  // Reset token
  const resetToken = () => {
    removeToken()
    setTokenValue('')
    setRoles([])
  }

  // Get user info
  const getUserInfoData = () => {
    if (!token.value) {
      throw new Error('GetUserInfo: token is undefined!')
    }

    const data = JSON.parse(getUserInfo() || '{}')
    if (!data || !data.roles) {
      throw new Error('Verification failed, please Login again.')
    }

    const { 
      roles: userRoles, 
      name: userName, 
      avatar: userAvatar, 
      introduction: userIntro,
      applicant,
      storeManagerName,
      storeId: userStoreId = ''
    } = data

    if (!userRoles || userRoles.length <= 0) {
      throw new Error('GetUserInfo: roles must be a non-null array!')
    }

    setRoles(userRoles)
    setUserInfoValue(data)
    setName(userName || applicant || storeManagerName || '')
    setAvatar(userAvatar || '')
    setIntroduction(userIntro || '')
    setStoreId(userStoreId)
  }

  // Logout
  const logout = async () => {
    await userLogout({})
    removeToken()
    setTokenValue('')
    setRoles([])
    Cookies.remove('username')
    Cookies.remove('user_info')
    removeUserInfo()
  }

  return {
    token,
    name,
    avatar,
    storeId,
    introduction,
    userInfo,
    roles,
    username,
    setTokenValue,
    setName,
    setUserInfoValue,
    setAvatar,
    setIntroduction,
    setRoles,
    setStoreId,
    setUsername,
    doLogin,
    resetToken,
    getUserInfoData,
    logout
  }
}, {
  persist: {
    key: 'user-store',
    storage: localStorage,
    paths: ['token', 'username', 'userInfo']
  }
})
















