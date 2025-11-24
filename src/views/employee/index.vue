<template>
  <div class="dashboard-container">
    <div class="container">
      <div class="tableBar">
        <label style="margin-right: 5px">员工姓名：</label>
        <el-input
          v-model="input"
          placeholder="请输入员工姓名"
          style="width: 15%"
          clearable
          @clear="init"
          @keyup.enter="initFun"
        />
        <el-button class="normal-btn continue" @click="init(true)"
          >查询</el-button
        >
        <el-button
          type="primary"
          style="float: right"
          @click="addEmployeeHandle('add')"
        >
          + 添加员工
        </el-button>
      </div>
      <el-table
        :data="tableData"
        stripe
        v-if="tableData.length"
        class="tableBox"
      >
        <el-table-column prop="name" label="员工姓名" />
        <el-table-column prop="username" label="账号" />
        <el-table-column prop="phone" label="手机号" />
        <el-table-column label="账号状态">
          <template #default="scope">
            <div
              class="tableColumn-status"
              :class="{ 'stop-use': String(scope.row.status) === '0' }"
            >
              {{ String(scope.row.status) === '0' ? '禁用' : '启用' }}
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="updateTime" label="最后操作时间" />
        <el-table-column label="操作" width="200" align="center">
          <template #default="scope">
            <div class="table-action-buttons">
              <el-button
                type="primary"
                size="small"
                link
                :disabled="scope.row.username === 'admin'"
                @click="addEmployeeHandle(scope.row.id, scope.row.username)"
              >
                修改
              </el-button>
              <el-button
                :disabled="scope.row.username === 'admin'"
                size="small"
                link
                :type="scope.row.status == '0' ? 'primary' : 'danger'"
                @click="statusHandle(scope.row)"
              >
                {{ scope.row.status == '1' ? '禁用' : '启用' }}
              </el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>
      <Empty v-else :is-search="isSearch" />
      <el-pagination
        class="pageList"
        :page-sizes="[10, 20, 30, 40]"
        :page-size="pageSize"
        layout="total, sizes, prev, pager, next, jumper"
        :total="counts"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getEmployeeList, enableOrDisableEmployee } from '@/api/employee'
import { useUserStore } from '@/stores/user'
import Empty from '@/components/Empty/index.vue'

defineOptions({
  name: 'Employee'
})

const router = useRouter()
const userStore = useUserStore()

const input = ref('')
const counts = ref(0)
const page = ref(1)
const pageSize = ref(10)
const tableData = ref<any[]>([])
const id = ref('')
const status = ref('')
const isSearch = ref(false)

const userName = computed(() => userStore.username)

const initProp = (val: string) => {
  input.value = val
  initFun()
}

const initFun = () => {
  page.value = 1
  init()
}

const init = async (isSearchParam?: boolean) => {
  isSearch.value = isSearchParam || false
  const params = {
    page: page.value,
    pageSize: pageSize.value,
    name: input.value ? input.value : undefined
  }
  
  try {
    const res = await getEmployeeList(params)
    if (String(res.data.code) === '1' && res.data.data) {
      tableData.value = res.data.data.records || []
      counts.value = res.data.data.total || 0
    } else {
      tableData.value = []
      counts.value = 0
    }
  } catch (err: any) {
    ElMessage.error('请求出错了：' + err.message)
    tableData.value = []
    counts.value = 0
  }
}

// 添加/编辑员工
const addEmployeeHandle = (st: string, username?: string) => {
  if (st === 'add') {
    router.push({ path: '/employee/add' })
  } else {
    if (username === 'admin') {
      return
    }
    router.push({ path: '/employee/add', query: { id: st } })
  }
}

// 状态修改
const statusHandle = async (row: any) => {
  if (row.username === 'admin') {
    return
  }
  
  id.value = row.id
  status.value = row.status
  
  try {
    await ElMessageBox.confirm('确认调整该账号的状态?', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    const res = await enableOrDisableEmployee({ 
      id: id.value, 
      status: !status.value ? 1 : 0 
    })
    
    if (String(res.status) === '200') {
      ElMessage.success('账号状态更改成功！')
      init()
    }
  } catch (err: any) {
    if (err !== 'cancel') {
      ElMessage.error('请求出错了：' + err.message)
    }
  }
}

const handleSizeChange = (val: number) => {
  pageSize.value = val
  init()
}

const handleCurrentChange = (val: number) => {
  page.value = val
  init()
}

onMounted(() => {
  init()
})
</script>

<style lang="scss" scoped>
.disabled-text {
  color: #bac0cd !important;
}

// 操作列按钮布局
.table-action-buttons {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 10px;
  
  .el-button {
    margin: 0 !important;
    
    &.el-button--small {
      font-size: 12px;
    }
    
    &+.el-button {
      margin-left: 0 !important;
    }
  }
}

//查询黑色按钮样式
.normal-btn {
  background: #333333;
  color: white;
  margin-left: 20px;
}
</style>
