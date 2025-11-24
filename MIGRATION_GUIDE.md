# Vue 2 到 Vue 3 迁移指南

本项目已完成技术栈升级：
- Vue 2.6 → Vue 3.3
- Vue CLI → Vite 5.0
- Element UI → Element Plus
- Vuex → Pinia
- Vue Router 3 → Vue Router 4
- TypeScript 3.6 → TypeScript 5.3

## 已完成的工作

### 1. 配置文件更新
- ✅ 创建 `vite.config.ts` - Vite 配置
- ✅ 更新 `tsconfig.json` - TypeScript 配置
- ✅ 更新 `package.json` - 依赖包
- ✅ 移动 `index.html` 到根目录
- ✅ 创建 `tsconfig.node.json`

### 2. 核心文件迁移
- ✅ `src/main.ts` - 使用 Vue 3 API
- ✅ `src/App.vue` - 转换为 Composition API
- ✅ `src/router.ts` - 升级到 Vue Router 4
- ✅ `src/permission.ts` - 适配新的路由和 store

### 3. 状态管理迁移
- ✅ Vuex → Pinia
- ✅ `src/stores/index.ts` - Pinia 入口
- ✅ `src/stores/app.ts` - App store (替代 Vuex app module)
- ✅ `src/stores/user.ts` - User store (替代 Vuex user module)
- ✅ 集成 pinia-plugin-persistedstate 持久化插件

### 4. 工具函数更新
- ✅ `src/utils/request.ts` - 适配 Element Plus 和 Pinia

## 需要手动完成的工作

### 1. 安装依赖
```bash
npm install
# 或
yarn install
# 或
pnpm install
```

### 2. 创建环境变量文件
参考 `ENV_SETUP.md` 创建 `.env.development` 和 `.env.production` 文件

### 3. 组件迁移

所有 Vue 组件需要从 Class Component 语法迁移到 Composition API。

#### 迁移步骤示例：

**原 Vue 2 Class Component:**
```vue
<script lang="ts">
import { Component, Vue } from 'vue-property-decorator'
import { UserModule } from '@/store/modules/user'

@Component({
  name: 'MyComponent'
})
export default class extends Vue {
  private count = 0
  
  get userName() {
    return UserModule.name
  }
  
  mounted() {
    this.loadData()
  }
  
  private loadData() {
    // ...
  }
}
</script>
```

**新 Vue 3 Composition API:**
```vue
<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()
const count = ref(0)

const userName = computed(() => userStore.name)

const loadData = () => {
  // ...
}

onMounted(() => {
  loadData()
})
</script>
```

### 4. Element UI 到 Element Plus 迁移

#### 主要变更：

1. **导入方式**
```typescript
// 旧 (Element UI)
import { Message } from 'element-ui'
Message.success('成功')

// 新 (Element Plus)
import { ElMessage } from 'element-plus'
ElMessage.success('成功')
```

2. **组件名称**
大部分组件名称保持不变，但需要注意：
- `el-button` → `el-button` (无变化)
- `el-dialog` → `el-dialog` (无变化)
- `:visible.sync` → `v-model` (sync 修饰符改为 v-model)

3. **Dialog 组件**
```vue
<!-- 旧 -->
<el-dialog :visible.sync="dialogVisible">

<!-- 新 -->
<el-dialog v-model="dialogVisible">
```

4. **MessageBox**
```typescript
// 旧
import { MessageBox } from 'element-ui'
MessageBox.confirm('确认删除?', '提示')

// 新
import { ElMessageBox } from 'element-plus'
ElMessageBox.confirm('确认删除?', '提示')
```

### 5. Vue Router 4 变更

1. **导航守卫参数类型**
```typescript
// 旧
import { Route } from 'vue-router'
router.beforeEach((to: Route, from: Route, next) => {})

// 新
import type { RouteLocationNormalized } from 'vue-router'
router.beforeEach((to: RouteLocationNormalized, from: RouteLocationNormalized, next) => {})
```

2. **通配符路由**
```typescript
// 旧
{ path: '*', redirect: '/404' }

// 新
{ path: '/:pathMatch(.*)*', redirect: '/404' }
```

3. **scrollBehavior**
```typescript
// 旧
scrollBehavior: (to, from, savedPosition) => {
  return { x: 0, y: 0 }
}

// 新
scrollBehavior: (to, from, savedPosition) => {
  return { left: 0, top: 0 }
}
```

### 6. Pinia Store 使用

```typescript
// 在组件中使用
<script setup lang="ts">
import { useUserStore } from '@/stores/user'
import { useAppStore } from '@/stores/app'

const userStore = useUserStore()
const appStore = useAppStore()

// 访问 state
console.log(userStore.token)

// 调用 action
userStore.doLogin({ username: 'admin', password: '123456' })
</script>
```

### 7. 全局属性访问

```typescript
// 旧 (Vue 2)
this.$echarts
this.moment
this.$router
this.$route

// 新 (Vue 3 Composition API)
import { getCurrentInstance } from 'vue'
import { useRouter, useRoute } from 'vue-router'

const instance = getCurrentInstance()
const echarts = instance?.appContext.config.globalProperties.$echarts
const moment = instance?.appContext.config.globalProperties.$moment

const router = useRouter()
const route = useRoute()
```

### 8. 需要迁移的组件列表

以下组件需要手动迁移到 Vue 3 Composition API：

**布局组件:**
- [ ] `src/layout/index.vue`
- [ ] `src/layout/components/Navbar/index.vue`
- [ ] `src/layout/components/Sidebar/index.vue`
- [ ] `src/layout/components/Sidebar/SidebarItem.vue`
- [ ] `src/layout/components/AppMain.vue`
- [ ] `src/layout/components/components/password.vue`

**视图组件:**
- [ ] `src/views/login/index.vue`
- [ ] `src/views/dashboard/index.vue`
- [ ] `src/views/category/index.vue`
- [ ] `src/views/dish/index.vue`
- [ ] `src/views/dish/addDishtype.vue`
- [ ] `src/views/employee/index.vue`
- [ ] `src/views/employee/addEmployee.vue`
- [ ] `src/views/setmeal/index.vue`
- [ ] `src/views/setmeal/addSetmeal.vue`
- [ ] `src/views/orderDetails/index.vue`
- [ ] `src/views/statistics/index.vue`
- [ ] `src/views/404.vue`

**公共组件:**
- [ ] `src/components/Breadcrumb/index.vue`
- [ ] `src/components/Hamburger/index.vue`
- [ ] `src/components/HeadLable/index.vue`
- [ ] `src/components/Empty/index.vue`
- [ ] `src/components/ImgUpload/index.vue`
- [ ] `src/components/InputAutoComplete/index.vue`
- [ ] `src/components/Charts/*.vue`

### 9. 其他注意事项

1. **v-model 变更**
```vue
<!-- Vue 2 -->
<input v-model="value">
<custom-component :value="val" @input="val = $event">

<!-- Vue 3 -->
<input v-model="value">
<custom-component v-model="val">
```

2. **移除 $listeners**
Vue 3 中 `$listeners` 被移除，所有事件监听器都是 `$attrs` 的一部分

3. **过滤器已移除**
```vue
<!-- Vue 2 -->
{{ value | filter }}

<!-- Vue 3 - 使用方法或计算属性 -->
{{ filterValue(value) }}
```

4. **v-for 中的 ref**
```vue
<!-- Vue 3 中 ref 在 v-for 中不再自动创建数组 -->
<div v-for="item in list" :ref="setItemRef">
```

## 运行项目

```bash
# 开发模式
npm run dev

# 构建生产版本
npm run build

# 预览生产构建
npm run preview
```

## 常见问题

### 1. 导入路径问题
确保使用 `@/` 别名导入模块，Vite 已配置好路径别名。

### 2. Element Plus 自动导入
项目使用 `unplugin-vue-components` 和 `unplugin-auto-import`，Element Plus 组件和 API 会自动导入。

### 3. SVG 图标
SVG 图标使用 `vite-plugin-svg-icons` 插件，需要注册后使用。

### 4. 样式导入
SCSS 全局变量和 mixins 已在 Vite 配置中自动导入，组件中可以直接使用。

## 性能优化建议

1. 使用 `<script setup>` 语法，性能更好
2. 合理使用 `computed` 和 `watch`
3. 大型列表使用虚拟滚动
4. 图片懒加载
5. 路由懒加载（已配置）

## 参考资源

- [Vue 3 官方文档](https://cn.vuejs.org/)
- [Vue Router 4 文档](https://router.vuejs.org/zh/)
- [Pinia 文档](https://pinia.vuejs.org/zh/)
- [Element Plus 文档](https://element-plus.org/zh-CN/)
- [Vite 文档](https://cn.vitejs.dev/)
- [Vue 3 迁移指南](https://v3-migration.vuejs.org/)
















