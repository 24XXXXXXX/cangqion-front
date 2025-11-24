<template>
  <div class="dashboard-container">
    <div class="container">
      <div class="tableBar">
        <label style="margin-right: 10px">菜品名称：</label>
        <el-input v-model="input"
                  placeholder="请填写菜品名称"
                  style="width: 14%"
                  clearable
                  @clear="init"
                  @keyup.enter="initFun" />

        <label style="margin-right: 10px; margin-left: 20px">菜品分类：</label>
        <el-select v-model="categoryId"
                   style="width: 14%"
                   placeholder="请选择"
                   clearable
                   @clear="init">
          <el-option v-for="item in dishCategoryListData"
                     :key="item.value"
                     :label="item.label"
                     :value="item.value" />
        </el-select>

        <label style="margin-right: 10px; margin-left: 20px">售卖状态：</label>
        <el-select v-model="dishStatus"
                   style="width: 14%"
                   placeholder="请选择"
                   clearable
                   @clear="init">
          <el-option v-for="item in saleStatus"
                     :key="item.value"
                     :label="item.label"
                     :value="item.value" />
        </el-select>
        <el-button class="normal-btn continue"
                   @click="init(true)">
          查询
        </el-button>

        <div class="tableLab">
          <span class="delBut non"
                @click="deleteHandle('批量', null)">批量删除</span>
          <!-- <span class="blueBug non" @click="statusHandle('1')">批量启售</span>
          <span
            style="border: none"
            class="delBut non"
            @click="statusHandle('0')"
            >批量停售</span
          > -->
          <el-button type="primary"
                     style="margin-left: 15px"
                     @click="addDishtype('add')">
            + 新建菜品
          </el-button>
        </div>
      </div>
      <el-table v-if="tableData.length"
                :data="tableData"
                stripe
                class="tableBox"
                @selection-change="handleSelectionChange">
        <el-table-column type="selection"
                         width="25" />
        <el-table-column prop="name"
                         label="菜品名称" />
        <el-table-column prop="image"
                         label="图片">
          <template #default="{ row }">
            <el-image style="width: 80px; height: 40px; border: none; cursor: pointer"
                      :src="row.image">
              <template #error>
                <div class="image-slot">
                  <img src="./../../assets/noImg.png"
                       style="width: auto; height: 40px; border: none">
                </div>
              </template>
            </el-image>
          </template>
        </el-table-column>
        <el-table-column prop="categoryName"
                         label="菜品分类" />
        <el-table-column label="售价">
          <template #default="scope">
            <span style="margin-right: 10px">￥{{ (scope.row.price ).toFixed(2)*100/100 }}</span>
          </template>
        </el-table-column>
        <el-table-column label="售卖状态">
          <template #default="scope">
            <div class="tableColumn-status"
                 :class="{ 'stop-use': String(scope.row.status) === '0' }">
              {{ String(scope.row.status) === '0' ? '停售' : '启售' }}
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="updateTime"
                         label="最后操作时间" />
        <el-table-column label="操作"
                         width="280"
                         align="center">
          <template #default="scope">
            <div class="table-action-buttons">
              <el-button type="primary"
                         size="small"
                         link
                         @click="addDishtype(scope.row.id)">
                修改
              </el-button>
              <el-button type="danger"
                         size="small"
                         link
                         @click="deleteHandle('单删', scope.row.id)">
                删除
              </el-button>
              <el-button
                         size="small"
                         link
                         :type="scope.row.status == '0' ? 'primary' : 'danger'"
                         @click="statusHandle(scope.row)">
                {{ scope.row.status == '0' ? '启售' : '停售' }}
              </el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>
      <Empty v-else
             :is-search="isSearch" />
      <el-pagination v-if="counts > 10"
                     class="pageList"
                     :page-sizes="[10, 20, 30, 40]"
                     :page-size="pageSize"
                     layout="total, sizes, prev, pager, next, jumper"
                     :total="counts"
                     @size-change="handleSizeChange"
                     @current-change="handleCurrentChange" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getDishPage,
  deleteDish,
  dishStatusByStatus,
  dishCategoryList
} from '@/api/dish'
import Empty from '@/components/Empty/index.vue'

defineOptions({
  name: 'Dish'
})

const router = useRouter()

const input = ref('')
const counts = ref(0)
const page = ref(1)
const pageSize = ref(10)
const checkList = ref<string[]>([])
const tableData = ref<any[]>([])
const dishState = ref<any>({})
const dishCategoryListData = ref<any[]>([])
const categoryId = ref('')
const dishStatus = ref('')
const isSearch = ref(false)

const saleStatus = [
  { value: 0, label: '停售' },
  { value: 1, label: '启售' }
]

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
  try {
    const res = await getDishPage({
      page: page.value,
      pageSize: pageSize.value,
      name: input.value || undefined,
      categoryId: categoryId.value || undefined,
      status: dishStatus.value
    })
    
    if (res.data.code === 1 && res.data.data) {
      tableData.value = res.data.data.records || []
      counts.value = Number(res.data.data.total || 0)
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

// 添加/编辑菜品
const addDishtype = (st: string) => {
  if (st === 'add') {
    router.push({ path: '/dish/add' })
  } else {
    router.push({ path: '/dish/add', query: { id: st } })
  }
}

// 删除
const deleteHandle = async (type: string, id: any) => {
  if (type === '批量' && id === null) {
    if (checkList.value.length === 0) {
      return ElMessage.error('请选择删除对象')
    }
  }
  
  try {
    await ElMessageBox.confirm('确认删除该菜品, 是否继续?', '确定删除', {
      confirmButtonText: '删除',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    const res = await deleteDish(type === '批量' ? checkList.value.join(',') : id)
    if (res?.data?.code === 1) {
      ElMessage.success('删除成功！')
      init()
    } else {
      ElMessage.error(res.data.msg)
    }
  } catch (err: any) {
    if (err !== 'cancel') {
      ElMessage.error('请求出错了：' + err.message)
    }
  }
}

// 获取菜品分类下拉数据
const fetchDishCategoryList = async () => {
  try {
    const res = await dishCategoryList({ type: 1 })
    if (res?.data?.code === 1) {
      dishCategoryListData.value = res.data.data.map((item: any) => ({
        value: item.id,
        label: item.name
      }))
    }
  } catch (error) {
    console.error('获取菜品分类失败')
  }
}

// 状态更改
const statusHandle = async (row: any) => {
  let params: any = {}
  
  if (typeof row === 'string') {
    if (checkList.value.length === 0) {
      ElMessage.error('批量操作，请先勾选操作菜品！')
      return
    }
    params.id = checkList.value.join(',')
    params.status = row
  } else {
    params.id = row.id
    params.status = row.status ? '0' : '1'
  }
  
  dishState.value = params
  
  try {
    await ElMessageBox.confirm('确认更改该菜品状态?', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    const res = await dishStatusByStatus(dishState.value)
    if (res?.data?.code === 1) {
      ElMessage.success('菜品状态已经更改成功！')
      init()
    } else {
      ElMessage.error(res.data.msg)
    }
  } catch (err: any) {
    if (err !== 'cancel') {
      ElMessage.error('请求出错了：' + err.message)
    }
  }
}

// 选择操作
const handleSelectionChange = (val: any[]) => {
  const checkArr: string[] = []
  val.forEach((n: any) => {
    checkArr.push(n.id)
  })
  checkList.value = checkArr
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
  fetchDishCategoryList()
})
</script>
<style lang="scss">
.el-table-column--selection .cell {
  padding-left: 10px;
}
</style>
<style lang="scss" scoped>
.dashboard {
  &-container {
    margin: 30px;
    .container {
      background: #fff;
      position: relative;
      z-index: 1;
      padding: 30px 28px;
      border-radius: 4px;
      //查询黑色按钮样式
      .normal-btn {
        background: #333333;
        color: white;
        margin-left: 20px;
      }
      .tableBar {
        margin-bottom: 20px;

        .tableLab {
          display: inline-block;
          float: right;
          span {
            cursor: pointer;
            display: inline-block;
            font-size: 14px;
            padding: 0 20px;
            color: $gray-2;
          }
        }
      }
      .tableBox {
        width: 100%;
        border: 1px solid $gray-5;
        border-bottom: 0;
      }
      .pageList {
        text-align: center;
        margin-top: 30px;
      }
    }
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
}
</style>
