<template>
  <div class="input-auto-complete">
    <el-input
      v-model="input"
      :placeholder="placeholder"
      style="width: 250px"
      clearable
      @clear="handleInit"
      @keyup.enter="handleInit"
    >
      <template #prefix>
        <el-icon
          class="el-input__icon"
          style="cursor: pointer"
          @click="handleInit"
        >
          <Search />
        </el-icon>
      </template>
    </el-input>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { Search } from '@element-plus/icons-vue'

defineOptions({
  name: 'InputAutoComplete'
})

interface Props {
  data?: Array<any>
  placeholder?: string
  ObKey?: string
}

withDefaults(defineProps<Props>(), {
  data: () => [],
  placeholder: '',
  ObKey: 'name'
})

const emit = defineEmits<{
  init: [input: string]
}>()

const input = ref('')

const handleInit = () => {
  emit('init', input.value)
}
</script>
<style scoped>
.input-auto-complete {
  display: inline-block;
}
</style>
