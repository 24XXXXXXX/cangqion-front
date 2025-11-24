<template>
  <div class="addBrand-container">
    <div class="container">
      <el-form ref="ruleFormRef"
               :model="ruleForm"
               :rules="rules"
               :inline="true"
               label-width="180px"
               class="demo-ruleForm">
        <div>
          <el-form-item label="套餐名称:"
                        prop="name">
            <el-input v-model="name"
                      placeholder="请填写套餐名称"
                      maxlength="14" />
          </el-form-item>
          <el-form-item label="套餐分类:"
                        prop="idType">
            <el-select v-model="idType"
                       placeholder="请选择套餐分类"
                       @change="$forceUpdate()">
              <el-option v-for="(item, index) in setMealList"
                         :key="index"
                         :label="item.name"
                         :value="item.id" />
            </el-select>
          </el-form-item>
        </div>
        <div>
          <el-form-item label="套餐价格:"
                        prop="price">
            <el-input v-model="price"
                      placeholder="请设置套餐价格" />
          </el-form-item>
        </div>
        <div>
          <el-form-item label="套餐菜品:"
                        required>
            <el-form-item>
              <div class="addDish">
                <span v-if="dishTable.length == 0"
                      class="addBut"
                      @click="openAddDish('new')">
                  + 添加菜品</span>
                <div v-if="dishTable.length != 0"
                     class="content">
                  <div class="addBut"
                       style="margin-bottom: 20px"
                       @click="openAddDish('change')">
                    + 添加菜品
                  </div>
                  <div class="table">
                    <el-table :data="dishTable"
                              style="width: 100%">
                      <el-table-column prop="name"
                                       label="名称"
                                       width="180"
                                       align="center" />
                      <el-table-column prop="price"
                                       label="原价"
                                       width="180"
                                       align="center">
                        <template #default="scope">
                          {{ Number(scope.row.price).toFixed(2) }}
                        </template>
                      </el-table-column>
                      <el-table-column prop="address"
                                       label="份数"
                                       align="center">
                        <template #default="scope">
                          <el-input-number v-model="scope.row.copies"
                                           size="small"
                                           :min="1"
                                           :max="99"
                                           label="描述文字" />
                        </template>
                      </el-table-column>
                      <el-table-column prop="address"
                                       label="操作"
                                       width="180px"
                                       align="center">
                        <template #default="scope">
                          <el-button type="danger"
                                     size="small"
                                     link
                                     @click="delDishHandle(scope.$index)">
                            删除
                          </el-button>
                        </template>
                      </el-table-column>
                    </el-table>
                  </div>
                </div>
              </div>
            </el-form-item>
          </el-form-item>
        </div>
        <div>
          <el-form-item label="套餐图片:"
                        required
                        prop="image">
            <image-upload :prop-image-url="imageUrl"
                          @imageChange="imageChange">
              图片大小不超过2M<br>仅能上传 PNG JPEG JPG类型图片<br>建议上传200*200或300*300尺寸的图片
            </image-upload>
          </el-form-item>
        </div>
        <!-- <el-form-item
          label="商品码:"
          prop="code"
        >
          <el-input
            v-model="ruleForm.code"
            placeholder="请输入商品码"
          />
        </el-form-item> -->
        <div class="address">
          <el-form-item label="套餐描述:">
            <el-input v-model="description"
                      type="textarea"
                      :rows="3"
                      maxlength="200"
                      placeholder="套餐描述，最长200字" />
          </el-form-item>
        </div>
        <div class="subBox address">
          <el-form-item>
            <el-button @click="() => $router.back()">
              取消
            </el-button>
            <el-button type="primary"
                       :class="{ continue: actionType === 'add' }"
                       @click="submitForm(false)">
              保存
            </el-button>
            <el-button v-if="actionType == 'add'"
                       type="primary"
                       @click="submitForm(true)">
              保存并继续添加
            </el-button>
          </el-form-item>
        </div>
      </el-form>
    </div>
    <el-dialog
      v-if="dialogVisible"
      title="添加菜品"
      class="addDishList"
      v-model="dialogVisible"
      width="60%"
      :before-close="handleClose"
    >
      <el-input
        v-model="value"
        class="seachDish"
        placeholder="请输入菜品名称进行搜索"
        style="width: 293px; height: 40px"
        size="small"
        clearable
        @keyup.enter="seachHandle"
      >
        <template #prefix>
          <el-icon class="el-input__icon" style="cursor: pointer" @click="seachHandle">
            <Search />
          </el-icon>
        </template>
      </el-input>
      <AddDish
        v-if="dialogVisible"
        ref="adddishRef"
        :check-list="checkList"
        :seach-key="seachKey"
        :dish-list="dishList"
        @check-list="getCheckList"
      />
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="handleClose">取 消</el-button>
          <el-button type="primary" @click="addTableList">添 加</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { Search } from '@element-plus/icons-vue'
import ImageUpload from '@/components/ImgUpload/index.vue'
import AddDish from './components/AddDish.vue'
import { querySetmealById, addSetmeal, editSetmeal } from '@/api/setMeal'
import { getCategoryList } from '@/api/dish'
import { useUserStore } from '@/stores/user'

defineOptions({
  name: 'AddSetmeal'
})

const route = useRoute()
const router = useRouter()

const ruleFormRef = ref<FormInstance>()
const adddishRef = ref<any>()

const value = ref('')
const setMealList = ref<any[]>([])
const seachKey = ref('')
const dishList = ref<any[]>([])
const imageUrl = ref('')
const actionType = ref('')
const dishTable = ref<any[]>([])
const dialogVisible = ref(false)
const checkList = ref<any[]>([])

// 使用 ref 替代 reactive 来避免输入框显示问题
const name = ref('')
const categoryId = ref('')
const price = ref('')
const code = ref('')
const image = ref('')
const description = ref('')
const dishListData = ref<any[]>([])
const status = ref(true)
const idType = ref('')

// 创建表单数据对象用于验证
const ruleForm = reactive({
  get name() { return name.value },
  set name(val) { name.value = val },
  get categoryId() { return categoryId.value },
  set categoryId(val) { categoryId.value = val },
  get price() { return price.value },
  set price(val) { price.value = val },
  get code() { return code.value },
  set code(val) { code.value = val },
  get image() { return image.value },
  set image(val) { image.value = val },
  get description() { return description.value },
  set description(val) { description.value = val },
  get dishList() { return dishListData.value },
  set dishList(val) { dishListData.value = val },
  get status() { return status.value },
  set status(val) { status.value = val },
  get idType() { return idType.value },
  set idType(val) { idType.value = val }
})

const rules = computed<FormRules>(() => ({
  name: {
    required: true,
    validator: (rule: any, value: string, callback: Function) => {
      if (!value) {
        callback(new Error('请输入套餐名称'))
      } else {
        const reg = /^([A-Za-z0-9\u4e00-\u9fa5]){2,20}$/
        if (!reg.test(value)) {
          callback(new Error('套餐名称输入不符，请输入2-20个字符'))
        } else {
          callback()
        }
      }
    },
    trigger: 'blur'
  },
  idType: {
    required: true,
    message: '请选择套餐分类',
    trigger: 'change'
  },
  image: {
    required: true,
    message: '套餐图片不能为空'
  },
  price: {
    required: true,
    validator: (rules: any, value: string, callback: Function) => {
      const reg = /^([1-9]\d{0,5}|0)(\.\d{1,2})?$/
      if (!reg.test(value) || Number(value) <= 0) {
        callback(
          new Error(
            '套餐价格格式有误，请输入大于零且最多保留两位小数的金额'
          )
        )
      } else {
        callback()
      }
    },
    trigger: 'blur'
  }
}))

const init = async () => {
  if (!route.query.id) return
  try {
    const res = await querySetmealById(route.query.id as string)
    if (res?.data?.code === 1) {
      const data = res.data.data
      name.value = data.name || ''
      categoryId.value = data.categoryId || ''
      price.value = data.price || ''
      code.value = data.code || ''
      image.value = data.image || ''
      description.value = data.description || ''
      status.value = data.status == '1'
      imageUrl.value = data.image
      checkList.value = data.setmealDishes
      dishTable.value = data.setmealDishes.reverse()
      idType.value = data.categoryId
    } else {
      ElMessage.error(res.data.msg)
    }
  } catch (error: any) {
    ElMessage.error('获取套餐信息失败')
  }
}

const seachHandle = () => {
  seachKey.value = value.value
}

// 获取套餐分类
const getDishTypeList = async () => {
  try {
    const res = await getCategoryList({ type: 2, page: 1, pageSize: 1000 })
    if (res?.data?.code === 1) {
      setMealList.value = res.data.data.map((obj: any) => ({
        ...obj,
        idType: obj.id
      }))
    } else {
      ElMessage.error(res.data.msg)
    }
  } catch (error) {
    console.error('获取套餐分类失败')
  }
}

// 删除套餐菜品
const delDishHandle = (index: number) => {
  dishTable.value.splice(index, 1)
  checkList.value = dishTable.value
}

// 获取添加菜品数据 - 确定加菜倒序展示
const getCheckList = (value: any[]) => {
  checkList.value = [...value].reverse()
}

// 添加菜品
const openAddDish = (st: string) => {
  seachKey.value = ''
  dialogVisible.value = true
}

// 取消添加菜品
const handleClose = () => {
  dialogVisible.value = false
  checkList.value = JSON.parse(JSON.stringify(dishTable.value))
}

// 保存添加菜品列表
const addTableList = () => {
  dishTable.value = JSON.parse(JSON.stringify(checkList.value))
  dishTable.value.forEach((n: any) => {
    n.copies = 1
  })
  dialogVisible.value = false
}

const submitForm = async (st: boolean) => {
  if (!ruleFormRef.value) return
  
  await ruleFormRef.value.validate(async (valid: boolean) => {
    if (valid) {
      if (dishTable.value.length === 0) {
        ElMessage.error('套餐下菜品不能为空')
        return
      }
      if (!image.value) {
        ElMessage.error('套餐图片不能为空')
        return
      }
      
      const params: any = {
        name: name.value,
        categoryId: idType.value,
        price: price.value,
        code: code.value,
        image: image.value,
        description: description.value,
        dishList: dishListData.value,
        status: status.value
      }
      params.setmealDishes = dishTable.value.map((obj: any) => ({
        copies: obj.copies,
        dishId: obj.dishId,
        name: obj.name,
        price: obj.price
      }))
      params.status = actionType.value === 'add' ? 0 : status.value ? 1 : 0
      params.categoryId = idType.value
      
      try {
        if (actionType.value === 'add') {
          delete params.id
          // 添加必要的创建用户信息
          const userInfo = useUserStore().userInfo
          params.createUser = userInfo.id
          
          const res = await addSetmeal(params)
          if (res?.data?.code === 1) {
            ElMessage.success('套餐添加成功！')
            if (!st) {
              router.push({ path: '/setmeal' })
            } else {
              ruleFormRef.value?.resetFields()
              dishList.value = []
              dishTable.value = []
              // 重置表单
              name.value = ''
              categoryId.value = ''
              price.value = ''
              code.value = ''
              image.value = ''
              description.value = ''
              dishListData.value = []
              status.value = true
              idType.value = ''
              imageUrl.value = ''
            }
          } else {
            ElMessage.error(res.data.msg)
          }
        } else {
          delete params.updateTime
          // 编辑时添加必要的更新用户信息
          const userInfo = useUserStore().userInfo
          params.updateUser = userInfo.id
          
          const res = await editSetmeal(params)
          if (res.data.code === 1) {
            ElMessage.success('套餐修改成功！')
            router.push({ path: '/setmeal' })
          }
        }
      } catch (err: any) {
        ElMessage.error('请求出错了：' + err.message)
      }
    }
  })
}

const imageChange = (value: string) => {
  image.value = value
}

onMounted(() => {
  getDishTypeList()
  actionType.value = route.query.id ? 'edit' : 'add'
  if (actionType.value === 'edit') {
    init()
  }
})
</script>
<style>
.avatar-uploader .el-icon-plus:after {
  position: absolute;
  display: inline-block;
  content: ' ' !important;
  left: calc(50% - 20px);
  top: calc(50% - 40px);
  width: 40px;
  height: 40px;
  background: url('./../../assets/icons/icon_upload@2x.png') center center
    no-repeat;
  background-size: 20px;
}
</style>
<style lang="scss">
// .el-form-item__error {
//   top: 90%;
// }
.addBrand-container {
  .avatar-uploader .el-upload {
    border: 1px dashed #d9d9d9;
    border-radius: 6px;
    cursor: pointer;
    position: relative;
    overflow: hidden;
  }

  .avatar-uploader .el-upload:hover {
    border-color: #ffc200;
  }

  .avatar-uploader-icon {
    font-size: 28px;
    color: #8c939d;
    width: 200px;
    height: 160px;
    line-height: 160px;
    text-align: center;
  }

  .avatar {
    width: 200px;
    height: 160px;
    display: block;
  }

  // .el-form--inline .el-form-item__content {
  //   width: 293px;
  // }

  .el-input {
    width: 293px;
  }

  .address {
    .el-form-item__content {
      width: 777px !important;
    }
  }
  .el-input__prefix {
    top: 2px;
  }

  .addDish {
    .el-input {
      width: 130px;
    }

    .el-input-number__increase {
      border-left: solid 1px #fbe396;
      background: #fffbf0;
    }

    .el-input-number__decrease {
      border-right: solid 1px #fbe396;
      background: #fffbf0;
    }

    input {
      border: 1px solid #fbe396;
    }

    .table {
      border: solid 1px #ebeef5;
      border-radius: 3px;

      th {
        padding: 5px 0;
      }

      td {
        padding: 7px 0;
      }
    }
  }

  .addDishList {
    .seachDish {
      position: absolute;
      top: 12px;
      right: 20px;
    }

    .el-dialog__footer {
      padding-top: 27px;
    }

    .el-dialog__body {
      padding: 0;
      border-bottom: solid 1px #efefef;
    }
    .seachDish {
      .el-input__inner {
        height: 40px;
        line-height: 40px;
      }
    }
  }
}
</style>
<style lang="scss" scoped>
.addBrand {
  &-container {
    margin: 30px;

    .container {
      position: relative;
      z-index: 1;
      background: #fff;
      padding: 30px;
      border-radius: 4px;
      min-height: 500px;

      .subBox {
        padding-top: 30px;
        text-align: center;
        border-top: solid 1px $gray-5;
      }
      .el-input {
        width: 350px;
      }
      .addDish {
        width: 777px;

        .addBut {
          background: #ffc200;
          display: inline-block;
          padding: 0px 20px;
          border-radius: 3px;
          line-height: 40px;
          cursor: pointer;
          border-radius: 4px;
          color: #333333;
          font-weight: 500;
        }

        .content {
          background: #fafafb;
          padding: 20px;
          border: solid 1px #d8dde3;
          border-radius: 3px;
        }
      }
    }
  }
}
</style>
