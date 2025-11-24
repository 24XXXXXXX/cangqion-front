<template>
  <div>
    <!-- <div
      v-if=" !item.meta || !item.meta.hidden "
      :class="['menu-wrapper', isCollapse ? 'simple-mode' : 'full-mode', {'first-level': isFirstLevel}]"
    > -->
    <div
      v-if="!item.meta || !item.meta.hidden"
      :class="['menu-wrapper', 'full-mode', { 'first-level': isFirstLevel }]"
    >
      <template v-if="theOnlyOneChild && !theOnlyOneChild.children">
        <sidebar-item-link
          v-if="theOnlyOneChild.meta"
          :to="resolvePath(theOnlyOneChild.path)"
        >
          <ElMenuItem
            :index="resolvePath(theOnlyOneChild.path)"
            :class="{ 'submenu-title-noDropdown': isFirstLevel }"
          >
            <i
              v-if="theOnlyOneChild.meta.icon"
              class="iconfont"
              :class="theOnlyOneChild.meta.icon"
            />
            <template v-if="theOnlyOneChild.meta.title" #title>
              {{ theOnlyOneChild.meta.title }}
            </template>
          </ElMenuItem>
        </sidebar-item-link>
      </template>
      <ElSubMenu v-else :index="resolvePath(item.path)" popper-append-to-body>
        <template #title>
          <i
            v-if="item.meta && item.meta.icon"
            class="iconfont"
            :class="item.meta.icon"
          />
          <span v-if="item.meta && item.meta.title">{{
            item.meta.title
          }}</span>
        </template>
        <template v-if="item.children">
          <sidebar-item
            v-for="child in item.children"
            :key="child.path"
            :item="child"
            :is-collapse="isCollapse"
            :is-first-level="false"
            :base-path="resolvePath(child.path)"
            class="nest-menu"
          />
        </template>
      </ElSubMenu>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { RouteRecordRaw } from 'vue-router'
import { ElMenuItem, ElSubMenu } from 'element-plus'
import { useUserStore } from '@/stores/user'
import { isExternal } from '@/utils/validate'
import SidebarItemLink from './SidebarItemLink.vue'

defineOptions({
  name: 'SidebarItem'
})

interface Props {
  item: RouteRecordRaw
  isCollapse?: boolean
  isFirstLevel?: boolean
  basePath?: string
}

const props = withDefaults(defineProps<Props>(), {
  isCollapse: false,
  isFirstLevel: true,
  basePath: ''
})

const userStore = useUserStore()

const showingChildNumber = computed(() => {
  if (props.item.children) {
    const showingChildren = props.item.children.filter((item) => {
      if (item.meta && item.meta.hidden) {
        return false
      }
      return true
    })
    return showingChildren.length
  }
  return 0
})

const roles = computed(() => userStore.roles)

const theOnlyOneChild = computed(() => {
  if (showingChildNumber.value > 0) {
    return null
  }
  if (props.item.children) {
    for (let child of props.item.children) {
      if (!child.meta || !child.meta.hidden) {
        return child
      }
    }
  }
  // If there is no children, return itself with path removed,
  // because this.basePath already contains item's path information
  return { ...props.item, path: '' }
})

// 浏览器兼容的路径解析函数，替代 Node.js 的 path.resolve
const resolvePath = (routePath: string) => {
  if (isExternal(routePath)) {
    return routePath
  }
  if (isExternal(props.basePath)) {
    return props.basePath
  }
  
  // 如果 routePath 是绝对路径，直接返回
  if (routePath.startsWith('/')) {
    return routePath
  }
  
  // 拼接路径
  const base = props.basePath.endsWith('/') ? props.basePath.slice(0, -1) : props.basePath
  const route = routePath.startsWith('/') ? routePath : `/${routePath}`
  
  // 规范化路径：移除重复的斜杠
  let path = (base + route).replace(/\/+/g, '/')
  
  // 确保以斜杠开头
  if (!path.startsWith('/')) {
    path = '/' + path
  }
  
  return path
}
</script>
