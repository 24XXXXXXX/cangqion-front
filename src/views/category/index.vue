<template>
  <div class="dashboard-container">
    <div class="container">
      <div class="tableBar"
           style="display: inline-block; width: 100%">
        <label style="margin-right: 10px">分类名称：</label>
        <el-input v-model="name"
                  placeholder="请填写分类名称"
                  style="width: 15%"
                  clearable
                  @clear="init"
                  @keyup.enter="init" />

        <label style="margin-right: 5px; margin-left: 20px">分类类型：</label>
        <el-select v-model="categoryType"
                   placeholder="请选择"
                   clearable
                   style="width: 15%"
                   @clear="init">
          <el-option v-for="item in options"
                     :key="item.value"
                     :label="item.label"
                     :value="item.value" />
        </el-select>

        <div style="float: right">
          <el-button type="primary"
                     class="continue"
                     @click="addClass('class')">
            + 新增菜品分类
          </el-button>
          <el-button type="primary"
                     style="margin-left:20px"
                     @click="addClass('meal')">
            + 新增套餐分类
          </el-button>
        </div>

        <el-button class="normal-btn continue"
                   @click="init(true)">
          查询
        </el-button>
      </div>
      <el-table v-if="tableData.length"
                :data="tableData"
                stripe
                class="tableBox">
        <el-table-column prop="name"
                         label="分类名称" />
        <el-table-column prop="type"
                         label="分类类型">
          <template #default="scope">
            <span>{{ scope.row.type == '1' ? '菜品分类' : '套餐分类' }}</span>
          </template>
        </el-table-column>

        <el-table-column prop="sort"
                         label="排序" />
        <el-table-column label="状态">
          <template #default="scope">
            <div class="tableColumn-status"
                 :class="{ 'stop-use': String(scope.row.status) === '0' }">
              {{ String(scope.row.status) === '0' ? '禁用' : '启用' }}
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="updateTime"
                         label="操作时间" />
        <el-table-column label="操作"
                         width="280"
                         align="center">
          <template #default="scope">
            <div class="table-action-buttons">
              <el-button type="primary"
                         size="small"
                         link
                         @click="editHandle(scope.row)">
                修改
              </el-button>
              <el-button type="danger"
                         size="small"
                         link
                         @click="deleteHandle(scope.row.id)">
                删除
              </el-button>
              <el-button
                         size="small"
                         link
                         :type="scope.row.status == '0' ? 'primary' : 'danger'"
                         @click="statusHandle(scope.row)">
                {{ scope.row.status == '1' ? '禁用' : '启用' }}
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
    <el-dialog :title="dialogTitle"
               v-model="dialogVisible"
               width="30%"
               :before-close="handleClose">
      <el-form ref="classDataRef"
               :model="classData"
               class="demo-form-inline"
               :rules="rules"
               label-width="100px">
        <el-form-item label="分类名称："
                      prop="name">
          <el-input v-model="categoryName"
                    placeholder="请输入分类名称"
                    maxlength="20" />
        </el-form-item>
        <el-form-item label="排序："
                      prop="sort">
          <el-input v-model="categorySort"
                    placeholder="请输入排序" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button size="default"
                     @click="handleClose">取 消</el-button>
          <el-button type="primary"
                     :class="{ continue: actionType === 'add' }"
                     size="default"
                     @click="submitForm()">确 定</el-button>
          <el-button v-if="action != 'edit'"
                     type="primary"
                     size="default"
                     @click="submitForm('go')">
            保存并继续添加
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import HeadLable from '@/components/HeadLable/index.vue'
import {
  getCategoryPage,
  deleCategory,
  editCategory,
  addCategory,
  enableOrDisableEmployee
} from '@/api/category'
import Empty from '@/components/Empty/index.vue'

defineOptions({
  name: 'Category'
})

const classDataRef = ref<FormInstance>()

const options = [
  { value: 1, label: '菜品分类' },
  { value: 2, label: '套餐分类' }
]

const actionType = ref('')
const id = ref('')
const status = ref('')
const categoryType = ref<number | null>(null)
const name = ref('')
const action = ref('')
const counts = ref(0)
const page = ref(1)
const pageSize = ref(10)
const tableData = ref<any[]>([])
const type = ref('')
const isSearch = ref(false)

// 使用 ref 替代 reactive 来避免输入框显示问题
const dialogTitle = ref('添加菜品分类')
const dialogVisible = ref(false)
const categoryId = ref('')
const categoryName = ref('')
const categorySort = ref('')

// 创建表单数据对象用于验证
const classData = reactive({
  get title() { return dialogTitle.value },
  set title(val) { dialogTitle.value = val },
  get dialogVisible() { return dialogVisible.value },
  set dialogVisible(val) { dialogVisible.value = val },
  get categoryId() { return categoryId.value },
  set categoryId(val) { categoryId.value = val },
  get name() { return categoryName.value },
  set name(val) { categoryName.value = val },
  get sort() { return categorySort.value },
  set sort(val) { categorySort.value = val }
})

const rules = computed<FormRules>(() => ({
  name: [
    {
      required: true,
      trigger: 'blur',
      validator: (rule: any, value: string, callback: Function) => {
        const reg = new RegExp('^[A-Za-z\u4e00-\u9fa5]+$')
        if (!value) {
          callback(new Error(dialogTitle.value + '不能为空'))
        } else if (value.length < 2) {
          callback(new Error('分类名称输入不符，请输入2-20个字符'))
        } else if (!reg.test(value)) {
          callback(new Error('分类名称包含特殊字符'))
        } else {
          callback()
        }
      }
    }
  ],
  sort: [
    {
      required: true,
      trigger: 'blur',
      validator: (rule: any, value: string, callback: Function) => {
        if (value || String(value) === '0') {
          const reg = /^\d+$/
          if (!reg.test(value)) {
            callback(new Error('排序只能输入数字类型'))
          } else if (Number(value) > 99) {
            callback(new Error('排序只能输入0-99数字'))
          } else {
            callback()
          }
        } else {
          callback(new Error('排序不能为空'))
        }
      }
    }
  ]
}))

// 初始化信息
const init = async (isSearchParam?: boolean) => {
  isSearch.value = isSearchParam || false
  try {
    const res = await getCategoryPage({
      page: page.value,
      pageSize: pageSize.value,
      name: name.value ? name.value : undefined,
      type: categoryType.value ? categoryType.value : undefined
    })
    
    if (String(res.data.code) === '1' && res.data.data) {
      tableData.value = res.data.data.records || []
      counts.value = Number(res.data.data.total || 0)
    } else {
      ElMessage.error(res.data.desc || '获取数据失败')
      tableData.value = []
      counts.value = 0
    }
  } catch (err: any) {
    console.log(err, 'err')
    tableData.value = []
    counts.value = 0
    ElMessage.error('请求出错了：' + err.message)
  }
}

// 添加
const addClass = (st: string) => {
  if (st === 'class') {
    dialogTitle.value = '新增菜品分类'
    type.value = '1'
  } else {
    dialogTitle.value = '新增套餐分类'
    type.value = '2'
  }
  action.value = 'add'
  categoryName.value = ''
  categorySort.value = ''
  dialogVisible.value = true
  actionType.value = 'add'
}

// 修改
const editHandle = (dat: any) => {
  dialogTitle.value = '修改分类'
  action.value = 'edit'
  categoryName.value = dat.name
  categorySort.value = dat.sort
  categoryId.value = dat.id
  dialogVisible.value = true
  actionType.value = 'edit'
}

// 关闭弹窗
const handleClose = () => {
  dialogVisible.value = false
  classDataRef.value?.resetFields()
}

// 状态修改
const statusHandle = async (row: any) => {
  id.value = row.id
  status.value = row.status
  
  try {
    await ElMessageBox.confirm('确认调整该分类的状态?', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    const res = await enableOrDisableEmployee({ 
      id: id.value, 
      status: !status.value ? 1 : 0 
    })
    
    if (String(res.status) === '200') {
      ElMessage.success('分类状态更改成功！')
      init()
    }
  } catch (err: any) {
    if (err !== 'cancel') {
      ElMessage.error('请求出错了：' + err.message)
    }
  }
}

// 删除
const deleteHandle = async (deleteId: string) => {
  try {
    await ElMessageBox.confirm('此操作将永久删除该分类，是否继续？', '确定删除', {
      confirmButtonText: '删除',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    const res = await deleCategory(deleteId)
    if (res.data.code === 1) {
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

// 数据提交
const submitForm = async (st?: string) => {
  if (!classDataRef.value) return
  
  await classDataRef.value.validate(async (valid: boolean) => {
    if (valid) {
      try {
        if (action.value === 'add') {
          const res = await addCategory({
            name: categoryName.value,
            type: type.value,
            sort: categorySort.value
          })
          
          if (res.data.code === 1) {
            ElMessage.success('分类添加成功！')
            classDataRef.value?.resetFields()
            if (!st) {
              dialogVisible.value = false
            } else {
              // 继续添加，重置表单
              categoryName.value = ''
              categorySort.value = ''
            }
            init()
          } else {
            ElMessage.error(res.data.desc || res.data.msg)
          }
        } else {
          const res = await editCategory({
            id: categoryId.value,
            name: categoryName.value,
            sort: categorySort.value
          })
          
          if (res.data.code === 1) {
            ElMessage.success('分类修改成功！')
            dialogVisible.value = false
            classDataRef.value?.resetFields()
            init()
          } else {
            ElMessage.error(res.data.desc || res.data.msg)
          }
        }
      } catch (err: any) {
        ElMessage.error('请求出错了：' + err.message)
      }
    }
  })
}

// 分页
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
.dashboard {
  &-container {
    margin: 30px;

    .container {
      background: #fff;
      position: relative;
      z-index: 1;
      padding: 30px 28px;
      border-radius: 4px;

      .tableBar {
        display: flex;
        margin-bottom: 20px;
        justify-content: space-between;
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
      //查询黑色按钮样式
      .normal-btn {
        background: #333333;
        color: white;
        margin-left: 20px;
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
<style lang='scss'>
// .customClass {
//   .el-button--primary {
//     background-color: #ffc200 !important ;
//   }
// }
</style>
