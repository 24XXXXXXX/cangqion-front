import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import { createSvgIconsPlugin } from 'vite-plugin-svg-icons'
import svgLoader from 'vite-svg-loader'

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd())
  
  return {
    plugins: [
      vue(),
      svgLoader(),
      AutoImport({
        imports: ['vue', 'vue-router', 'pinia'],
        dts: 'src/auto-imports.d.ts',
        eslintrc: {
          enabled: true
        }
      }),
      Components({
        dts: 'src/components.d.ts'
      }),
      createSvgIconsPlugin({
        iconDirs: [resolve(process.cwd(), 'src/icons/svg')],
        symbolId: 'icon-[dir]-[name]'
      })
    ],
    resolve: {
      alias: {
        '@': resolve(__dirname, 'src')
      }
    },
    css: {
      preprocessorOptions: {
        scss: {
          additionalData: (content: string, filename: string) => {
            // 避免在 _variables.scss 和 _mixins.scss 中重复导入自己
            if (filename.includes('_variables.scss') || filename.includes('_mixins.scss')) {
              return content
            }
            return `@use "@/styles/_variables.scss" as *; @use "@/styles/_mixins.scss" as *;\n${content}`
          }
        }
      },
      modules: {
        localsConvention: 'camelCase'
      }
    },
    server: {
      host: '0.0.0.0',
      port: 8888,
      strictPort: true, // 如果端口被占用，报错而不是自动切换端口
      open: false,
      allowedHosts: [
        '4a40d4d3.r28.cpolar.top',
        '.cpolar.top' // 允许所有 cpolar 子域名
      ],
      // 启用压缩，减少传输数据量（对通过 cpolar 访问有帮助）
      compress: true,
      // 优化性能配置
      watch: {
        usePolling: false // 禁用轮询，使用原生文件系统事件
      }
    },
    build: {
      sourcemap: false,
      rollupOptions: {
        output: {
          manualChunks: {
            'element-plus': ['element-plus'],
            'echarts': ['echarts']
          }
        }
      }
    }
  }
})

