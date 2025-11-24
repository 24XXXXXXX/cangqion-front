# 环境变量配置说明

## 创建环境变量文件

请在项目根目录创建以下环境变量文件：

### .env.development
```env
# 开发环境配置
NODE_ENV=development

# Base API URL
VITE_APP_BASE_API=/api
VITE_APP_URL=http://localhost:8080

# WebSocket URL
VITE_APP_SOCKET_URL=ws://localhost:8080/ws/
```

### .env.production
```env
# 生产环境配置
NODE_ENV=production

# Base API URL
VITE_APP_BASE_API=/api
VITE_APP_URL=https://your-production-domain.com

# WebSocket URL
VITE_APP_SOCKET_URL=wss://your-production-domain.com/ws/
```

### .env (可选，作为默认配置)
```env
# Base API URL
VITE_APP_BASE_API=/api

# WebSocket URL
VITE_APP_SOCKET_URL=ws://localhost:8080/ws/
```

## 使用说明

在代码中使用环境变量：
```typescript
// 访问环境变量
const apiUrl = import.meta.env.VITE_APP_URL
const socketUrl = import.meta.env.VITE_APP_SOCKET_URL
```

**注意：** 
- Vite 中的环境变量必须以 `VITE_` 开头才能在客户端代码中使用
- 修改环境变量后需要重启开发服务器
















