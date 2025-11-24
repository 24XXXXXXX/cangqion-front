# 快速启动指南

本指南帮助你快速启动升级后的项目。

## 前置要求

确保你的开发环境满足以下要求：

- Node.js >= 16.0.0（推荐 18.x 或更高）
- npm >= 8.0.0 或 pnpm >= 8.0.0（推荐）或 yarn >= 1.22.0

检查版本：
```bash
node -v
npm -v
```

## 5 分钟快速启动

### 1️⃣ 清理旧依赖（30秒）

```bash
# Windows PowerShell
Remove-Item -Recurse -Force node_modules, package-lock.json

# macOS/Linux
rm -rf node_modules package-lock.json
```

### 2️⃣ 安装新依赖（2-3分钟）

```bash
# 使用 npm
npm install

# 或使用 pnpm（推荐，更快）
pnpm install

# 或使用 yarn
yarn install
```

### 3️⃣ 创建环境变量文件（1分钟）

创建 `.env.development` 文件，内容如下：

```env
NODE_ENV=development
VITE_APP_BASE_API=/api
VITE_APP_URL=http://localhost:8080
VITE_APP_SOCKET_URL=ws://localhost:8080/ws/
```

**Windows 用户快速创建：**
```powershell
@"
NODE_ENV=development
VITE_APP_BASE_API=/api
VITE_APP_URL=http://localhost:8080
VITE_APP_SOCKET_URL=ws://localhost:8080/ws/
"@ | Out-File -FilePath .env.development -Encoding utf8
```

**macOS/Linux 用户快速创建：**
```bash
cat > .env.development << 'EOF'
NODE_ENV=development
VITE_APP_BASE_API=/api
VITE_APP_URL=http://localhost:8080
VITE_APP_SOCKET_URL=ws://localhost:8080/ws/
EOF
```

### 4️⃣ 启动开发服务器（5秒）

```bash
npm run dev
```

成功后，浏览器会自动打开 `http://localhost:8888`

## 如果启动失败

### 问题1：端口被占用

错误信息：`Port 8888 is already in use`

**解决方法：**
修改 `vite.config.ts` 中的端口号：
```typescript
server: {
  port: 9999, // 改为其他端口
  // ...
}
```

### 问题2：依赖安装失败

错误信息：`npm ERR! code ERESOLVE`

**解决方法：**
```bash
# 方法1：使用 --legacy-peer-deps
npm install --legacy-peer-deps

# 方法2：使用 pnpm（推荐）
npm install -g pnpm
pnpm install
```

### 问题3：TypeScript 错误

错误信息：大量 TS 类型错误

**原因：** 组件还未迁移到 Vue 3 语法

**解决方法：**
1. 暂时忽略，继续开发
2. 或按照 `MIGRATION_GUIDE.md` 逐步迁移组件

### 问题4：找不到模块

错误信息：`Cannot find module '@/xxx'`

**解决方法：**
检查 `tsconfig.json` 中的路径别名配置是否正确：
```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    }
  }
}
```

## 开发常用命令

```bash
# 启动开发服务器
npm run dev

# 构建生产版本
npm run build

# 预览生产构建
npm run preview

# 代码检查
npm run lint
```

## 推荐的开发工具

### VS Code 扩展

必装：
- **Volar** - Vue 3 官方推荐（禁用 Vetur）
- **TypeScript Vue Plugin (Volar)** - TS 支持

推荐：
- **ESLint** - 代码检查
- **Prettier** - 代码格式化
- **Auto Rename Tag** - 自动重命名标签
- **Path Intellisense** - 路径自动补全

### VS Code 设置

在项目根目录创建 `.vscode/settings.json`：

```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  },
  "volar.autoCompleteRefs": true,
  "volar.codeLens.pugTools": false,
  "volar.codeLens.scriptSetupTools": true
}
```

### 浏览器扩展

- **Vue DevTools** (Vue 3 版本) - Vue 调试工具

下载地址：
- [Chrome](https://chrome.google.com/webstore/detail/vuejs-devtools/nhdogjmejiglipccpnnnanhbledajbpd)
- [Firefox](https://addons.mozilla.org/en-US/firefox/addon/vue-js-devtools/)

## 项目结构一览

```
project-sky-admin-vue-ts/
├── 📁 public/              # 静态资源
├── 📁 src/
│   ├── 📁 api/            # API 接口
│   ├── 📁 assets/         # 资源文件
│   ├── 📁 components/     # 公共组件
│   ├── 📁 layout/         # 布局组件
│   ├── 📁 router.ts       # ✅ 路由配置
│   ├── 📁 stores/         # ✅ Pinia stores
│   ├── 📁 styles/         # 全局样式
│   ├── 📁 utils/          # 工具函数
│   ├── 📁 views/          # 页面组件
│   ├── 📄 App.vue        # ✅ 根组件
│   ├── 📄 main.ts        # ✅ 入口文件
│   └── 📄 permission.ts  # ✅ 权限控制
├── 📄 index.html         # ✅ HTML 模板
├── 📄 vite.config.ts     # ✅ Vite 配置
├── 📄 tsconfig.json      # ✅ TS 配置
└── 📄 package.json       # ✅ 依赖配置

✅ = 已升级   ⚠️ = 需要迁移
```

## 验证安装

启动项目后，检查以下内容：

### ✅ 检查清单

- [ ] 开发服务器成功启动（< 2秒）
- [ ] 浏览器自动打开 http://localhost:8888
- [ ] 控制台没有严重错误
- [ ] 页面能够正常显示
- [ ] 热更新工作正常（修改代码后自动刷新）

### 测试热更新

1. 修改 `src/App.vue`
2. 保存文件
3. 浏览器应在 200ms 内自动更新

## 下一步

### 如果一切正常 ✅

恭喜！你可以开始开发了。

**建议步骤：**
1. 阅读 `MIGRATION_GUIDE.md` 了解迁移指南
2. 阅读 `COMPONENT_EXAMPLE.md` 查看组件示例
3. 开始迁移组件（从简单的开始）

### 如果遇到问题 ⚠️

**查看文档：**
- `升级完成总结.md` - 了解升级内容
- `MIGRATION_GUIDE.md` - 详细迁移指南
- `ENV_SETUP.md` - 环境变量配置

**寻求帮助：**
1. 查看项目文档
2. 搜索官方文档
3. GitHub Issues
4. 询问团队成员

## 性能对比

升级后你将体验到：

| 操作 | Vue 2 + Vue CLI | Vue 3 + Vite | 改善 |
|------|-----------------|--------------|------|
| 启动服务器 | ~15秒 | ~1秒 | 🚀 **15倍** |
| 热更新 | ~2秒 | <200ms | ⚡ **10倍** |
| 生产构建 | ~60秒 | ~30秒 | 📦 **2倍** |

## 常见问题速查

### Q: 为什么推荐使用 pnpm？

A: pnpm 比 npm 更快，占用更少磁盘空间，且更严格的依赖管理。

### Q: 可以使用旧的 Vue 2 语法吗？

A: Vue 3 兼容 Options API，但不兼容 Class Component。建议使用 Composition API。

### Q: 所有组件都要重写吗？

A: 是的，因为项目使用了 Class Component，这在 Vue 3 中已被移除。但迁移并不复杂，参考示例即可。

### Q: 迁移需要多长时间？

A: 根据项目规模：
- 小型（<20组件）：1-2天
- 中型（20-50组件）：3-5天
- 大型（>50组件）：1-2周

### Q: 可以边开发边迁移吗？

A: 可以，建议按模块迁移，每迁移一个模块就测试一次。

## 快速参考

### 导入方式
```typescript
// ✅ 正确 - 自动导入
const count = ref(0)
const route = useRoute()

// ❌ 错误 - 不需要手动导入
import { ref } from 'vue'  // 不需要
```

### Store 使用
```typescript
// ✅ 正确
import { useUserStore } from '@/stores/user'
const userStore = useUserStore()
userStore.token

// ❌ 错误 - 旧的 Vuex 语法
import { UserModule } from '@/store/modules/user'
```

### 环境变量
```typescript
// ✅ 正确
import.meta.env.VITE_APP_URL

// ❌ 错误 - 旧的 Vue CLI 语法
process.env.VUE_APP_URL
```

### Element Plus
```vue
<!-- ✅ 正确 - 自动导入 -->
<el-button>按钮</el-button>

<!-- ❌ 错误 - 不需要手动导入 -->
<script>
import { ElButton } from 'element-plus'
</script>
```

## 获取帮助

遇到问题时：

1. **查看项目文档**（最快）
   - QUICK_START.md（本文档）
   - MIGRATION_GUIDE.md
   - COMPONENT_EXAMPLE.md

2. **查看官方文档**
   - [Vue 3 文档](https://cn.vuejs.org/)
   - [Vite 文档](https://cn.vitejs.dev/)
   - [Pinia 文档](https://pinia.vuejs.org/zh/)

3. **搜索问题**
   - Google/百度搜索错误信息
   - [Stack Overflow](https://stackoverflow.com/)

4. **提问**
   - 团队内部交流
   - GitHub Issues

---

**准备好了吗？开始你的 Vue 3 之旅吧！** 🚀
















