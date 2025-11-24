/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_APP_URL: string
  readonly VITE_APP_BASE_URL: string // 后端 API 基础地址
  readonly VITE_APP_SOCKET_URL: string // WebSocket 地址
  // 更多环境变量...
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
















