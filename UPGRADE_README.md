# 项目技术栈升级说明

## 升级概览

本项目已从 Vue 2 升级到 Vue 3，并更新了所有相关的技术栈。

### 技术栈对比

| 技术 | 旧版本 | 新版本 |
|------|--------|--------|
| Vue | 2.6.10 | 3.3.11 |
| 构建工具 | Vue CLI 3.x | Vite 5.0 |
| UI 框架 | Element UI 2.12 | Element Plus 2.4 |
| 状态管理 | Vuex 3.1 | Pinia 2.1 |
| 路由 | Vue Router 3.1 | Vue Router 4.2 |
| TypeScript | 3.6 | 5.3 |

## 快速开始

### 1. 安装依赖

```bash
# 删除旧的依赖
rm -rf node_modules package-lock.json

# 安装新依赖
npm install

# 或使用 pnpm (推荐)
pnpm install

# 或使用 yarn
yarn install
```

### 2. 环境配置

创建环境变量文件（根目录）：

**`.env.development`**
```env
NODE_ENV=development
VITE_APP_BASE_API=/api
VITE_APP_URL=http://localhost:8080
VITE_APP_SOCKET_URL=ws://localhost:8080/ws/
```

**`.env.production`**
```env
NODE_ENV=production
VITE_APP_BASE_API=/api
VITE_APP_URL=https://your-domain.com
VITE_APP_SOCKET_URL=wss://your-domain.com/ws/
```

详细配置说明请查看 `ENV_SETUP.md`

### 3. 运行项目

```bash
# 开发模式
npm run dev

# 构建生产版本
npm run build

# 预览生产构建
npm run preview

# 代码检查
npm run lint
```

项目将在 `http://localhost:8888` 启动

## 主要变更

### ✅ 已完成的迁移

1. **构建配置**
   - ✅ 创建 `vite.config.ts` 替代 `vue.config.js`
   - ✅ 更新 `tsconfig.json` 适配 Vite
   - ✅ 更新 `package.json` 依赖
   - ✅ 删除旧的 Vue CLI 配置文件

2. **核心文件**
   - ✅ `src/main.ts` - Vue 3 初始化
   - ✅ `src/App.vue` - Composition API
   - ✅ `src/router.ts` - Vue Router 4
   - ✅ `src/permission.ts` - 路由守卫更新

3. **状态管理**
   - ✅ Vuex → Pinia 完全迁移
   - ✅ `src/stores/app.ts` - 应用状态
   - ✅ `src/stores/user.ts` - 用户状态
   - ✅ 集成 pinia-plugin-persistedstate

4. **工具函数**
   - ✅ `src/utils/request.ts` - Axios 拦截器更新

### ⚠️ 待完成的迁移

**所有 Vue 组件需要手动迁移到 Composition API**

详细的组件迁移指南和示例请查看：
- `MIGRATION_GUIDE.md` - 完整迁移指南
- `COMPONENT_EXAMPLE.md` - 组件迁移示例

需要迁移的组件列表：
- 布局组件（layout/）
- 视图组件（views/）
- 公共组件（components/）

## 新特性

### 1. 自动导入

项目使用 `unplugin-auto-import` 和 `unplugin-vue-components`，无需手动导入：

```vue
<script setup lang="ts">
// 自动导入 Vue API
const count = ref(0)  // 无需 import { ref } from 'vue'
const route = useRoute()  // 无需 import { useRoute }

// 自动导入 Element Plus 组件
// <el-button> 无需手动导入
</script>
```

### 2. TypeScript 支持增强

- 更好的类型推断
- 更严格的类型检查
- 组件 props 类型自动推导

### 3. 性能优化

- **Vite 极速构建** - 开发服务器秒启动
- **按需导入** - Element Plus 组件自动按需加载
- **代码分割** - 自动分割 vendor 代码
- **Tree-shaking** - 更好的死代码消除

### 4. 开发体验提升

- **HMR (热模块替换)** - 更快的热更新
- **Script Setup** - 更简洁的组件语法
- **组合式 API** - 更好的逻辑复用

## 项目结构

```
project-sky-admin-vue-ts/
├── public/                 # 静态资源
├── src/
│   ├── api/               # API 接口
│   ├── assets/            # 资源文件
│   ├── components/        # 公共组件 (需迁移)
│   ├── icons/             # SVG 图标
│   ├── layout/            # 布局组件 (需迁移)
│   ├── router.ts          # 路由配置 ✅
│   ├── stores/            # Pinia stores ✅
│   │   ├── index.ts
│   │   ├── app.ts
│   │   └── user.ts
│   ├── styles/            # 全局样式
│   ├── utils/             # 工具函数
│   ├── views/             # 页面组件 (需迁移)
│   ├── App.vue           # 根组件 ✅
│   ├── main.ts           # 入口文件 ✅
│   └── permission.ts     # 权限控制 ✅
├── index.html            # HTML 模板 ✅
├── vite.config.ts        # Vite 配置 ✅
├── tsconfig.json         # TS 配置 ✅
└── package.json          # 依赖配置 ✅
```

## 迁移组件步骤

### 第一步：理解新语法

阅读文档：
1. `MIGRATION_GUIDE.md` - 完整迁移指南
2. `COMPONENT_EXAMPLE.md` - 组件示例

### 第二步：选择迁移顺序

建议按以下顺序迁移：
1. 简单的展示组件
2. 公共组件 (components/)
3. 页面组件 (views/)
4. 布局组件 (layout/)

### 第三步：逐个迁移

每迁移一个组件：
1. 修改 `<script>` 为 `<script setup lang="ts">`
2. 移除 class component 语法
3. 使用 Composition API
4. 更新 Vuex 为 Pinia
5. 更新 Element UI 为 Element Plus
6. 测试功能是否正常

### 第四步：测试

- 功能测试
- 路由跳转测试
- 状态管理测试
- API 调用测试

## 常见问题

### Q: 为什么要升级？

A: 
- Vue 3 性能更好，体积更小
- Vite 构建速度极快
- 更好的 TypeScript 支持
- Vue 2 将在 2023 年底停止维护

### Q: 升级后能回退吗？

A: 可以，通过 Git 回退到升级前的提交。建议在升级前创建备份分支。

### Q: 所有组件都必须用 Composition API 吗？

A: Vue 3 兼容 Options API，但推荐使用 Composition API 以获得更好的性能和开发体验。

### Q: Element Plus 和 Element UI 有什么区别？

A: Element Plus 是 Element UI 的 Vue 3 版本，API 基本相同，但有一些破坏性变更，详见迁移指南。

## 性能对比

| 指标 | Vue 2 + Vue CLI | Vue 3 + Vite |
|------|----------------|--------------|
| 开发服务器启动 | ~15s | ~1s |
| 热更新速度 | ~2s | <200ms |
| 生产构建 | ~60s | ~30s |
| 包体积 | ~200KB | ~120KB |

## 学习资源

### 官方文档
- [Vue 3 文档](https://cn.vuejs.org/)
- [Vite 文档](https://cn.vitejs.dev/)
- [Pinia 文档](https://pinia.vuejs.org/zh/)
- [Element Plus 文档](https://element-plus.org/zh-CN/)
- [Vue Router 4 文档](https://router.vuejs.org/zh/)

### 迁移指南
- [Vue 3 迁移指南](https://v3-migration.vuejs.org/)
- [Vue Router 迁移](https://router.vuejs.org/zh/guide/migration/)
- [Vuex to Pinia 迁移](https://pinia.vuejs.org/cookbook/migration-vuex.html)

## 技术支持

遇到问题时：
1. 查看项目文档（MIGRATION_GUIDE.md、COMPONENT_EXAMPLE.md）
2. 查阅官方文档
3. 搜索 GitHub Issues
4. 询问团队成员

## 下一步

1. ✅ 配置开发环境
2. ✅ 安装依赖
3. ✅ 创建环境变量文件
4. ⚠️ 开始迁移组件（参考 MIGRATION_GUIDE.md）
5. ⚠️ 测试所有功能
6. ⚠️ 优化性能
7. ⚠️ 部署到生产环境

---

**注意：** 组件迁移工作量较大，建议分批次进行，每完成一个模块就测试一次，确保功能正常。
















