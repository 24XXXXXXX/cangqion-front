<template>
  <div class="navbar">
    <div class="statusBox">
      <hamburger
        id="hamburger-container"
        :is-active="appStore.sidebar.opened"
        class="hamburger-container"
        @toggle-click="toggleSideBar"
      />
      <span v-if="status === 1" class="businessBtn">营业中</span>
      <span v-else class="businessBtn closing">打烊中</span>
    </div>

    <div :key="restKey" class="right-menu">
      <div class="rightStatus">
        <audio ref="audioVoRef" hidden preload="auto" :src="previewAudioUrl" />
        <audio ref="audioVo2Ref" hidden preload="auto" :src="reminderAudioUrl" />
        <span class="navicon operatingState" @click="handleStatus">
          <i />营业状态设置
        </span>
      </div>
      <div class="avatar-wrapper">
        <div
          :class="shopShow ? 'userInfo' : ''"
          @mouseenter="toggleShow"
          @mouseleave="mouseLeaves"
        >
          <el-button type="primary" :class="shopShow ? 'active' : ''">
            {{ name }}<i class="el-icon-arrow-down" />
          </el-button>
          <div v-if="shopShow" class="userList">
            <p class="amendPwdIcon" @click="handlePwd">
              修改密码<i />
            </p>
            <p class="outLogin" @click="logout">
              退出登录<i />
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- 营业状态弹层 -->
    <el-dialog
      title="营业状态设置"
      v-model="dialogVisible"
      width="550px"
      :show-close="false"
    >
      <el-radio-group v-model="setStatusValue" class="business-radio-group">
        <el-radio :value="1" class="business-radio-item">
          <div class="radio-content">
            <div class="radio-title">营业中</div>
            <div class="radio-desc">当前餐厅处于营业状态，自动接收任何订单，可点击打烊进入店铺打烊状态。</div>
          </div>
        </el-radio>
        <el-radio :value="0" class="business-radio-item">
          <div class="radio-content">
            <div class="radio-title">打烊中</div>
            <div class="radio-desc">当前餐厅处于打烊状态，仅接受营业时间内的预定订单，可点击营业中手动恢复营业状态。</div>
          </div>
        </el-radio>
      </el-radio-group>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取 消</el-button>
          <el-button type="primary" @click="handleSave">确 定</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 修改密码 -->
    <Password
      :dialog-form-visible="dialogFormVisible"
      @handleclose="handlePwdClose"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { ElNotification, ElMessage } from 'element-plus'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import Hamburger from '@/components/Hamburger/index.vue'
import { getStatus, setStatus } from '@/api/users'
import { getCountUnread } from '@/api/inform'
import Cookies from 'js-cookie'
import Password from '../components/password.vue'
import previewAudio from '@/assets/preview.mp3'
import reminderAudio from '@/assets/reminder.mp3'

defineOptions({
  name: 'Navbar'
})

const router = useRouter()
const appStore = useAppStore()
const userStore = useUserStore()

// Refs
const audioVoRef = ref<HTMLAudioElement>()
const audioVo2Ref = ref<HTMLAudioElement>()
const restKey = ref(0)
const websocket = ref<WebSocket | null>(null)
const shopShow = ref(false)
const dialogVisible = ref(false)
const status = ref(1)
const setStatusValue = ref(1)
const dialogFormVisible = ref(false)
const ountUnread = ref(0)
const audioEnabled = ref(false) // 音频是否已启用（用户已交互）
const previewAudioUrl = previewAudio
const reminderAudioUrl = reminderAudio

// Computed
const name = computed(() => {
  return (userStore.userInfo as any).name
    ? (userStore.userInfo as any).name
    : JSON.parse(Cookies.get('user_info') || '{}').name || '用户'
})

const storeId = computed(() => {
  let id = ''
  if (userStore.storeId) {
    id = userStore.storeId
  } else if ((userStore.userInfo as any).stores != null) {
    id = (userStore.userInfo as any).stores[0].storeId
  }
  return id
})

// WebSocket 连接
const initWebSocket = () => {
  const clientId = Math.random().toString(36).substr(2)
  const wsBaseUrl = import.meta.env.VITE_APP_SOCKET_URL || 'ws://localhost:8080/ws/'
  const socketUrl = wsBaseUrl + clientId
  
  console.log(socketUrl, 'socketUrl')
  
  if (typeof WebSocket === 'undefined') {
    ElNotification({
      title: '提示',
      message: '当前浏览器无法接收实时报警信息，请使用谷歌浏览器！',
      type: 'warning',
      duration: 0
    })
    return
  }

  websocket.value = new WebSocket(socketUrl)

  // 监听socket打开
  websocket.value.onopen = () => {
    console.log('浏览器WebSocket已打开')
  }

  // 监听socket消息接收
  websocket.value.onmessage = async (msg) => {
    // 重置音频
    if (audioVoRef.value) audioVoRef.value.currentTime = 0
    if (audioVo2Ref.value) audioVo2Ref.value.currentTime = 0

    console.log(msg, JSON.parse(msg.data), 'msg')
    
    const jsonMsg = JSON.parse(msg.data)
    
    // 播放对应音频（添加 catch 处理自动播放策略）
    if (jsonMsg.type === 1) {
      if (audioEnabled.value && audioVoRef.value) {
        audioVoRef.value.play().catch((error) => {
          console.warn('音频播放失败:', error)
          // 如果播放失败，可能是用户取消了自动播放权限，重置标志
          audioEnabled.value = false
        })
      } else {
        console.warn('音频未启用，需要用户先与页面交互（点击页面任意位置）')
        // 尝试启用音频（虽然可能失败，但可以尝试）
        enableAudio().catch(() => {
          // 静默失败，不显示错误
        })
      }
    } else if (jsonMsg.type === 2) {
      if (audioEnabled.value && audioVo2Ref.value) {
        audioVo2Ref.value.play().catch((error) => {
          console.warn('音频播放失败:', error)
          // 如果播放失败，可能是用户取消了自动播放权限，重置标志
          audioEnabled.value = false
        })
      } else {
        console.warn('音频未启用，需要用户先与页面交互（点击页面任意位置）')
        // 尝试启用音频（虽然可能失败，但可以尝试）
        enableAudio().catch(() => {
          // 静默失败，不显示错误
        })
      }
    }

    // 显示通知
    ElNotification({
      title: jsonMsg.type === 1 ? '待接单' : '催单',
      duration: 0,
      dangerouslyUseHTMLString: true,
      onClick: () => {
        router.push(`/order?orderId=${jsonMsg.orderId}`).catch((err) => {
          console.log(err)
        })
        setTimeout(() => {
          location.reload()
        }, 100)
      },
      message:
        jsonMsg.type === 1
          ? `<span>您有1个<span style=color:#419EFF>订单待处理</span>,${jsonMsg.content},请及时接单</span>`
          : `${jsonMsg.content}<span style='color:#419EFF;cursor: pointer'>去处理</span>`
    })
  }

  // 监听socket错误
  websocket.value.onerror = () => {
    ElNotification({
      title: '错误',
      message: '服务器错误，无法接收实时报警信息',
      type: 'error',
      duration: 0
    })
  }

  // 监听socket关闭
  websocket.value.onclose = () => {
    console.log('WebSocket已关闭')
  }
}

// Methods
const toggleSideBar = () => {
  appStore.toggleSidebar(false)
}

const logout = async () => {
  await userStore.logout()
  router.replace({ path: '/login' })
}

const fetchCountUnread = async () => {
  try {
    const { data } = await getCountUnread()
    if (data.code === 1) {
      appStore.setStatusNumber(data.data)
    } else {
      ElMessage.error(data.msg)
    }
  } catch (error) {
    console.error('获取未读消息失败:', error)
  }
}

const fetchStatus = async () => {
  try {
    console.log('正在获取营业状态...')
    const response = await getStatus()
    console.log('获取营业状态响应:', response)
    
    if (response.data.code === 1) {
      // 处理后端返回 null 的情况，默认为营业中
      status.value = response.data.data !== null && response.data.data !== undefined ? response.data.data : 1
      setStatusValue.value = status.value
      console.log('当前营业状态:', status.value === 1 ? '营业中' : '打烊中')
    } else {
      // 接口返回失败，使用默认值
      status.value = 1
      setStatusValue.value = 1
      console.warn('获取营业状态失败，使用默认值（营业中）')
    }
  } catch (error) {
    // 请求失败（如后端 500 错误），使用默认值
    status.value = 1
    setStatusValue.value = 1
    console.warn('获取营业状态失败，使用默认值（营业中）:', error)
  }
}

const toggleShow = () => {
  shopShow.value = true
}

const mouseLeaves = () => {
  shopShow.value = false
}

const handleClose = () => {
  // clearTimeout(this.leave)
  // shopShow.value = false
}

const handleStatus = () => {
  dialogVisible.value = true
}

const handleSave = async () => {
  try {
    console.log('正在设置营业状态为:', setStatusValue.value)
    const response = await setStatus(setStatusValue.value)
    console.log('设置营业状态响应:', response)
    
    if (response.data.code === 1 || response.data.code === 0) {
      ElMessage.success(setStatusValue.value === 1 ? '已切换到营业状态' : '已切换到打烊状态')
      dialogVisible.value = false
      await fetchStatus()
    } else {
      ElMessage.error('设置营业状态失败：' + (response.data.msg || '未知错误'))
    }
  } catch (error: any) {
    console.error('设置营业状态失败:', error)
    ElMessage.error('设置营业状态失败：' + (error.response?.data?.msg || error.message || '网络错误'))
  }
}

const handlePwd = () => {
  dialogFormVisible.value = true
}

const handlePwdClose = () => {
  dialogFormVisible.value = false
}

// Lifecycle
// 启用音频播放（处理浏览器自动播放策略）
const enableAudio = async () => {
  if (audioEnabled.value) {
    return // 已经启用，不需要重复执行
  }
  
  // 检查音频元素是否已经准备好
  if (!audioVoRef.value || !audioVo2Ref.value) {
    console.log('音频元素尚未准备好，等待...')
    return
  }
  
  try {
    // 预加载音频，让浏览器允许后续自动播放
    const promises: Promise<void>[] = []
    
    if (audioVoRef.value) {
      // 确保音频已加载
      if (audioVoRef.value.readyState < 2) {
        await new Promise((resolve) => {
          audioVoRef.value!.addEventListener('canplay', resolve, { once: true })
          audioVoRef.value!.load()
        })
      }
      
      audioVoRef.value.muted = true
      promises.push(
        audioVoRef.value.play().then(() => {
          audioVoRef.value!.pause()
          audioVoRef.value!.currentTime = 0
          audioVoRef.value!.muted = false
        })
      )
    }
    
    if (audioVo2Ref.value) {
      // 确保音频已加载
      if (audioVo2Ref.value.readyState < 2) {
        await new Promise((resolve) => {
          audioVo2Ref.value!.addEventListener('canplay', resolve, { once: true })
          audioVo2Ref.value!.load()
        })
      }
      
      audioVo2Ref.value.muted = true
      promises.push(
        audioVo2Ref.value.play().then(() => {
          audioVo2Ref.value!.pause()
          audioVo2Ref.value!.currentTime = 0
          audioVo2Ref.value!.muted = false
        })
      )
    }
    
    // 等待所有音频预加载完成
    await Promise.all(promises)
    
    // 标记音频已启用
    audioEnabled.value = true
    console.log('✅ 音频已启用，可以自动播放')
    
    // 移除事件监听，只需要执行一次
    document.removeEventListener('click', enableAudio)
    document.removeEventListener('touchstart', enableAudio)
    document.removeEventListener('keydown', enableAudio)
  } catch (error) {
    console.warn('⚠️ 音频预加载失败，将在用户下次交互时重试:', error)
    // 不重置 audioEnabled，让它在下次用户交互时重试
  }
}

onMounted(() => {
  document.addEventListener('click', handleClose)
  // 添加音频启用监听（用户首次与页面交互时启用音频）
  // 支持多种交互方式：点击、触摸、键盘
  document.addEventListener('click', enableAudio, { once: true })
  document.addEventListener('touchstart', enableAudio, { once: true })
  document.addEventListener('keydown', enableAudio, { once: true })
  fetchStatus()
  initWebSocket()
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleClose)
  document.removeEventListener('click', enableAudio)
  document.removeEventListener('touchstart', enableAudio)
  document.removeEventListener('keydown', enableAudio)
  if (websocket.value) {
    websocket.value.close()
  }
})
</script>

<style lang="scss" scoped>
.navbar {
  height: 60px;
  position: relative;
  background: #ffc100;

  .statusBox {
    float: left;
    height: 100%;
    align-items: center;
    display: flex;
  }

  .hamburger-container {
    padding: 0 12px 0 20px;
    cursor: pointer;
    transition: background 0.3s;
    -webkit-tap-highlight-color: transparent;

    &:hover {
      background: rgba(0, 0, 0, 0.025);
    }
  }

  .breadcrumb-container {
    float: left;
  }

  .right-menu {
    float: right;
    margin-right: 20px;
    color: #333333;
    font-size: 14px;

    span {
      padding: 0 10px;
      width: 130px;
      display: inline-block;
      cursor: pointer;

      &:hover {
        background: rgba(255, 255, 255, 0.52);
      }
    }

    .amendPwdIcon {
      i {
        width: 18px;
        height: 18px;
        background: url(./../../../assets/icons/btn_gaimi@2x.png) no-repeat;
        background-size: contain;
        margin-top: 8px;
      }
    }

    .outLogin {
      i {
        width: 18px;
        height: 18px;
        background: url(./../../../assets/icons/btn_close@2x.png) no-repeat 100% 100%;
        background-size: contain;
        margin-top: 8px;
      }

      cursor: pointer;
    }

    &:focus {
      outline: none;
    }

    .right-menu-item {
      display: inline-block;
      padding: 0 8px;
      height: 100%;
      font-size: 18px;
      color: #5a5e66;
      vertical-align: text-bottom;

      &.hover-effect {
        cursor: pointer;
        transition: background 0.3s;

        &:hover {
          background: rgba(0, 0, 0, 0.025);
        }
      }
    }
  }

  .rightStatus {
    height: 100%;
    line-height: 60px;
    display: flex;
    align-items: center;
    float: left;
  }

  .avatar-wrapper {
    margin-top: 14px;
    margin-left: 18px;
    position: relative;
    float: right;
    width: 120px;
    text-align: left;

    .user-avatar {
      cursor: pointer;
      width: 40px;
      height: 40px;
      border-radius: 10px;
    }

    .el-icon-caret-bottom {
      cursor: pointer;
      position: absolute;
      right: -20px;
      top: 25px;
      font-size: 12px;
    }

    .el-button--primary {
      background: rgba(255, 255, 255, 0.52);
      border-radius: 4px;
      padding-top: 0px;
      padding-bottom: 0px;
      position: relative;
      width: 120px;
      padding-left: 12px;
      text-align: left;
      border: 0 none;
      height: 32px;
      line-height: 32px;

      &.active {
        background: rgba(250, 250, 250, 0);
        border: 0 none;

        .el-icon-arrow-down {
          transform: rotate(-180deg);
        }
      }
    }
  }

  .businessBtn {
    height: 22px;
    line-height: 20px;
    background: #fd3333;
    border: 1px solid #ffffff;
    border-radius: 4px;
    display: inline-block;
    padding: 0 6px;
    color: #fff;

    &.closing {
      background: #6a6a6a;
    }
  }

  .navicon {
    i {
      display: inline-block;
      width: 18px;
      height: 18px;
      vertical-align: sub;
      margin: 0 4px 0 0;
    }
  }

  .operatingState {
    i {
      background: url('./../../../assets/icons/time.png') no-repeat;
      background-size: contain;
    }
  }

  .mesCenter {
    i {
      background: url('./../../../assets/icons/msg.png') no-repeat;
      background-size: contain;
    }
  }
}
</style>

<style lang="scss">
.el-notification {
  width: 419px !important;

  .el-notification__title {
    margin-bottom: 14px;
    color: #333;

    .el-notification__content {
      color: #333;
    }
  }
}

.navbar {
  .el-dialog {
    min-width: 550px !important;
    max-width: 600px !important;
  }

  .el-dialog__header {
    height: 61px;
    line-height: 60px;
    background: #fbfbfa;
    padding: 0 30px;
    font-size: 16px;
    color: #333;
    border: 0 none;
  }

  .el-dialog__body {
    padding: 10px 30px 30px;

    .business-radio-group {
      display: block;
      
      .business-radio-item {
        width: 100%;
        background: #fbfbfa;
        border: 1px solid #e5e4e4;
        border-radius: 4px;
        padding: 14px 22px;
        margin-top: 20px;
        margin-right: 0;
        margin-bottom: 0;
        display: flex;
        align-items: flex-start;
        box-sizing: border-box;
        white-space: normal;
        height: auto;
        
        &.is-checked {
          border: 1px solid #ffc200;
        }
        
        .el-radio__input {
          margin-top: 2px;
          flex-shrink: 0;
        }
        
        .el-radio__input.is-checked .el-radio__inner {
          &::after {
            background: #333;
          }
        }
        
        .el-radio__label {
          padding-left: 8px;
          white-space: normal;
          width: calc(100% - 20px);
        }
        
        .radio-content {
          width: 100%;
          
          .radio-title {
            color: #333;
            font-weight: 700;
            font-size: 14px;
            line-height: 20px;
          }
          
          .radio-desc {
            color: #666;
            font-weight: normal;
            font-size: 13px;
            line-height: 20px;
            margin-top: 8px;
            word-wrap: break-word;
            white-space: normal;
          }
        }
      }
    }
  }

  .el-badge__content.is-fixed {
    top: 24px;
    right: 2px;
    width: 18px;
    height: 18px;
    font-size: 10px;
    line-height: 16px;
    border-radius: 50%;
    padding: 0;
  }

  .badgeW {
    .el-badge__content.is-fixed {
      width: 30px;
      border-radius: 20px;
    }
  }
}

.el-icon-arrow-down {
  background: url('./../../../assets/icons/up.png') no-repeat 50% 50%;
  background-size: contain;
  width: 8px;
  height: 8px;
  transform: rotate(0deg);
  margin-left: 16px;
  position: absolute;
  right: 16px;
  top: 12px;

  &:before {
    content: '';
  }
}

.userInfo {
  background: #fff;
  position: absolute;
  top: 0px;
  left: 0;
  z-index: 99;
  box-shadow: 0 2px 4px 0 rgba(0, 0, 0, 0.14);
  width: 100%;
  border-radius: 4px;
  line-height: 32px;
  padding: 0 0 5px;
  height: 105px;

  .userList {
    width: 95%;
    padding-left: 5px;
  }

  p {
    cursor: pointer;
    height: 32px;
    line-height: 32px;
    padding: 0 5px 0 7px;

    i {
      margin-left: 10px;
      vertical-align: middle;
      margin-top: 4px;
      float: right;
    }

    &:hover {
      background: #f6f1e1;
    }
  }
}

.msgTip {
  color: #419eff;
  padding: 0 5px;
}
</style>
