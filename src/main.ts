import { createApp } from 'vue'
import 'normalize.css'
import * as echarts from 'echarts'
import moment from 'moment'
import 'virtual:svg-icons-register'

// 自定义样式（先导入）
import '@/styles/index.scss'
import '@/styles/home.scss'
import '@/styles/newRJWMsystem.scss'
import '@/styles/icon/iconfont.css'

// Element Plus 样式（后导入，优先级更高）
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'

import App from '@/App.vue'
import pinia from '@/stores'
import router from '@/router'
import '@/permission'
import { checkProcessEnv } from '@/utils/common'

const app = createApp(App)

// 挂载到全局属性
app.config.globalProperties.$echarts = echarts
app.config.globalProperties.$moment = moment
app.config.globalProperties.$checkProcessEnv = checkProcessEnv

app.use(ElementPlus)
app.use(pinia)
app.use(router)

app.mount('#app')
