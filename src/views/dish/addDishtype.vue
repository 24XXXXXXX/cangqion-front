<template>
  <div :key="vueRest"
       class="addBrand-container">
    <div :key="restKey"
         class="container">
      <el-form ref="ruleFormRef"
               :model="ruleForm"
               :rules="rules"
               :inline="true"
               label-width="180px"
               class="demo-ruleForm">
        <div>
          <el-form-item label="菜品名称:"
                        prop="name">
            <el-input v-model="dishName"
                      placeholder="请填写菜品名称"
                      maxlength="20" />
          </el-form-item>
          <el-form-item label="菜品分类:"
                        prop="categoryId">
            <el-select v-model="dishCategoryId"
                       placeholder="请选择菜品分类">
              <el-option v-for="(item, index) in dishList"
                         :key="index"
                         :label="item.name"
                         :value="item.id" />
            </el-select>
          </el-form-item>
        </div>
        <div>
          <el-form-item label="菜品价格:"
                        prop="price">
            <el-input v-model="dishPrice"
                      placeholder="请设置菜品价格" />
          </el-form-item>
        </div>
        <el-form-item label="口味做法配置:">
          <el-form-item>
            <div class="flavorBox">
              <span v-if="dishFlavors.length == 0"
                    class="addBut"
                    @click="addFlavore">
                + 添加口味</span>
              <div v-if="dishFlavors.length != 0"
                   class="flavor">
                <div class="title">
                  <span>口味名（3个字内）</span>
                  <!-- <span class="des-box">口味标签（输入标签回车添加）</span> -->
                </div>
                <div class="cont">
                  <div v-for="(item, index) in dishFlavors"
                       :key="index"
                       class="items">
                    <div class="itTit">
                      <!-- :dish-flavors-data="filterDishFlavorsData()" -->
                      <SelectInput :dish-flavors-data="leftDishFlavors"
                                   :index="index"
                                   :value="item.name"
                                   @select="selectHandle" />
                    </div>
                    <div class="labItems"
                         style="display: flex">
                      <span v-for="(it, ind) in item.value"
                            :key="ind">{{ it }}
                        <i @click="delFlavorLabel(index, ind)">X</i></span>
                      <div class="inputBox"
                           :style="inputStyle" />
                    </div>
                    <span class="delFlavor delBut non"
                          @click="delFlavor(item.name)">删除</span>
                  </div>
                </div>
                <div v-if="
                       leftDishFlavors.length &&
                         dishFlavors.length < dishFlavorsData.length
                     "
                     class="addBut"
                     @click="addFlavore">
                  添加口味
                </div>
              </div>
            </div>
          </el-form-item>
        </el-form-item>
        <div>
          <el-form-item label="菜品图片:"
                        prop="image">
            <image-upload :prop-image-url="imageUrl"
                          @imageChange="imageChange">
              图片大小不超过2M<br>仅能上传 PNG JPEG JPG类型图片<br>建议上传200*200或300*300尺寸的图片
            </image-upload>
          </el-form-item>
        </div>
        <div class="address">
          <el-form-item label="菜品描述:"
                        prop="region">
            <el-input v-model="dishDescription"
                      type="textarea"
                      :rows="3"
                      maxlength="200"
                      placeholder="菜品描述，最长200字" />
          </el-form-item>
        </div>
        <div class="subBox address">
          <el-button @click="() => $router.back()">
            取消
          </el-button>
          <el-button type="primary"
                     :class="{ continue: actionType === 'add' }"
                     @click="submitForm()">
            保存
          </el-button>
          <el-button v-if="actionType == 'add'"
                     type="primary"
                     @click="submitForm('goAnd')">
            保存并继续添加
          </el-button>
        </div>
      </el-form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import SelectInput from './components/SelectInput.vue'
import ImageUpload from '@/components/ImgUpload/index.vue'
import {
  queryDishById,
  addDish,
  editDish,
  getCategoryList
} from '@/api/dish'
import { useUserStore } from '@/stores/user'

defineOptions({
  name: 'AddDish'
})

const route = useRoute()
const router = useRouter()

const ruleFormRef = ref<FormInstance>()

const restKey = ref(0)
const textarea = ref('')
const value = ref('')
const imageUrl = ref('')
const actionType = ref('')
const dishList = ref<any[]>([])
const dishFlavorsData = ref<any[]>([]) // 原始口味数据
const dishFlavors = ref<any[]>([]) // 待上传口味的数据
const leftDishFlavors = ref<any[]>([]) // 下拉框剩余可选择的口味数据
const vueRest = ref('1')
const flavorIndex = ref(0)
const inputStyle = { flex: 1 }

// 使用 ref 替代 reactive 来避免输入框显示问题
const dishName = ref('')
const dishId = ref('')
const dishPrice = ref('')
const dishCode = ref('')
const dishImage = ref('')
const dishDescription = ref('')
const dishFlavorsArr = ref<any[]>([])
const dishStatus = ref(true)
const dishCategoryId = ref('')

// 创建表单数据对象用于验证
const ruleForm = reactive({
  get name() { return dishName.value },
  set name(val) { dishName.value = val },
  get id() { return dishId.value },
  set id(val) { dishId.value = val },
  get price() { return dishPrice.value },
  set price(val) { dishPrice.value = val },
  get code() { return dishCode.value },
  set code(val) { dishCode.value = val },
  get image() { return dishImage.value },
  set image(val) { dishImage.value = val },
  get description() { return dishDescription.value },
  set description(val) { dishDescription.value = val },
  get dishFlavors() { return dishFlavorsArr.value },
  set dishFlavors(val) { dishFlavorsArr.value = val },
  get status() { return dishStatus.value },
  set status(val) { dishStatus.value = val },
  get categoryId() { return dishCategoryId.value },
  set categoryId(val) { dishCategoryId.value = val }
})

const rules = computed<FormRules>(() => ({
  name: [
    {
      required: true,
      validator: (rule: any, value: string, callback: Function) => {
        if (!value) {
          callback(new Error('请输入菜品名称'))
        } else {
          const reg = /^([A-Za-z0-9\u4e00-\u9fa5]){2,20}$/
          if (!reg.test(value)) {
            callback(new Error('菜品名称输入不符，请输入2-20个字符'))
          } else {
            callback()
          }
        }
      },
      trigger: 'blur'
    }
  ],
  categoryId: [
    { required: true, message: '请选择菜品分类', trigger: 'change' }
  ],
  image: {
    required: true,
    message: '菜品图片不能为空'
  },
  price: [
    {
      required: true,
      validator: (rules: any, value: string, callback: Function) => {
        const reg = /^([1-9]\d{0,5}|0)(\.\d{1,2})?$/
        if (!reg.test(value) || Number(value) <= 0) {
          callback(
            new Error(
              '菜品价格格式有误，请输入大于零且最多保留两位小数的金额'
            )
          )
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ],
  code: [{ required: true, message: '请填写商品码', trigger: 'blur' }]
}))

// 监听口味变化
watch(dishFlavors, () => {
  getLeftDishFlavors()
}, { deep: true })

// 过滤已选择的口味下拉框无法再次选择
const getLeftDishFlavors = () => {
  const arr: any[] = []
  dishFlavorsData.value.forEach(item => {
    if (dishFlavors.value.findIndex(item1 => item.name === item1.name) === -1) {
      arr.push(item)
    }
  })
  leftDishFlavors.value = arr
}

const selectHandle = (val: any, key: number, ind: number) => {
  const arrDate = [...dishFlavors.value]
  const findIndex = dishFlavorsData.value.findIndex(item => item.name === val)
  arrDate[key] = JSON.parse(JSON.stringify(dishFlavorsData.value[findIndex]))
  dishFlavors.value = arrDate
}

const init = async () => {
  try {
    const res = await queryDishById(route.query.id)
    if (res?.data?.code === 1) {
      const data = res.data.data
      dishName.value = data.name || ''
      dishId.value = data.id || ''
      dishPrice.value = String(data.price)
      dishCode.value = data.code || ''
      dishImage.value = data.image || ''
      dishDescription.value = data.description || ''
      dishStatus.value = data.status == '1'
      dishCategoryId.value = data.categoryId || ''
      dishFlavors.value =
        data.flavors?.map((obj: any) => ({
          ...obj,
          value: JSON.parse(obj.value)
        })) || []
      getLeftDishFlavors()
      imageUrl.value = data.image
    } else {
      ElMessage.error(res.data.msg)
    }
  } catch (error: any) {
    ElMessage.error('获取菜品信息失败')
  }
}

// 按钮 - 添加口味
const addFlavore = () => {
  dishFlavors.value.push({ name: '', value: [] })
}

// 按钮 - 删除口味
const delFlavor = (name: string) => {
  const ind = dishFlavors.value.findIndex(item => item.name === name)
  dishFlavors.value.splice(ind, 1)
}

// 按钮 - 删除口味标签
const delFlavorLabel = (index: number, ind: number) => {
  dishFlavors.value[index].value.splice(ind, 1)
}

// 口味位置记录
const flavorPosition = (idx: number) => {
  flavorIndex.value = idx
}

// 添加口味标签
const keyDownHandle = (val: any) => {
  if (event) {
    event.cancelBubble = true
    event.preventDefault()
    event.stopPropagation()
  }

  if (val.target.innerText.trim() !== '') {
    dishFlavors.value[flavorIndex.value].flavorData.push(val.target.innerText)
    val.target.innerText = ''
  }
}

// 获取菜品分类
const getDishList = async () => {
  try {
    const res = await getCategoryList({ type: 1 })
    if (res.data.code === 1) {
      dishList.value = res.data.data
    } else {
      ElMessage.error(res.data.msg)
    }
  } catch (error) {
    console.error('获取菜品分类失败')
  }
}

// 获取口味列表
const getFlavorListHand = () => {
  dishFlavorsData.value = [
    { name: '甜味', value: ['无糖', '少糖', '半糖', '多糖', '全糖'] },
    { name: '温度', value: ['热饮', '常温', '去冰', '少冰', '多冰'] },
    { name: '忌口', value: ['不要葱', '不要蒜', '不要香菜', '不要辣'] },
    { name: '辣度', value: ['不辣', '微辣', '中辣', '重辣'] }
  ]
}

const submitForm = async (st?: string) => {
  if (!ruleFormRef.value) return
  
  console.log('提交前的数据:', {
    name: dishName.value,
    price: dishPrice.value,
    categoryId: dishCategoryId.value,
    image: dishImage.value
  })
  
  await ruleFormRef.value.validate(async (valid: boolean) => {
    if (valid) {
      if (!dishImage.value) {
        ElMessage.error('菜品图片不能为空')
        return
      }
      
      const params: any = {
        name: dishName.value,
        id: dishId.value,
        price: dishPrice.value,
        code: dishCode.value,
        image: dishImage.value,
        description: dishDescription.value,
        categoryId: dishCategoryId.value,
        status: actionType.value === 'add' ? 0 : dishStatus.value ? 1 : 0
      }
      params.flavors = dishFlavors.value.map(obj => ({
        ...obj,
        value: JSON.stringify(obj.value)
      }))
      
      try {
        if (actionType.value === 'add') {
          delete params.id
          // 添加必要的创建用户信息
          const userInfo = useUserStore().userInfo
          params.createUser = userInfo.id
          
          console.log('发送添加菜品请求，参数:', params)
          const res = await addDish(params)
          console.log('添加菜品响应:', res)
          
          if (res.data && res.data.code === 1) {
            ElMessage.success('菜品添加成功！')
            if (!st) {
              router.push({ path: '/dish' })
            } else {
              // 重置表单
              dishFlavors.value = []
              imageUrl.value = ''
              dishName.value = ''
              dishId.value = ''
              dishPrice.value = ''
              dishCode.value = ''
              dishImage.value = ''
              dishDescription.value = ''
              dishStatus.value = true
              dishCategoryId.value = ''
              dishFlavorsArr.value = []
              restKey.value++
            }
          } else {
            ElMessage.error(res.data.desc || res.data.msg)
          }
        } else {
          delete params.createTime
          delete params.updateTime
          // 编辑时添加必要的更新用户信息
          const userInfo = useUserStore().userInfo
          params.updateUser = userInfo.id
          
          const res = await editDish(params)
          if (res?.data?.code === 1) {
            ElMessage.success('菜品修改成功！')
            router.push({ path: '/dish' })
          } else {
            ElMessage.error(res.data?.desc || res.data?.msg || '修改失败')
          }
        }
      } catch (err: any) {
        ElMessage.error('请求出错了：' + err.message)
      }
    }
  })
}

const imageChange = (value: string) => {
  dishImage.value = value
}

onMounted(() => {
  getDishList()
  getFlavorListHand()
  actionType.value = route.query.id ? 'edit' : 'add'
  if (route.query.id) {
    init()
  }
})
</script>
<style lang="scss" scoped>
.addBrand-container {
  .el-form--inline .el-form-item__content {
    width: 293px;
  }

  .el-input {
    width: 350px;
  }

  .address {
    .el-form-item__content {
      width: 777px !important;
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
      .upload-item {
        .el-form-item__error {
          top: 90%;
        }
      }
    }
  }
}

.flavorBox {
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

  .flavor {
    border: solid 1px #dfe2e8;
    border-radius: 3px;
    padding: 15px;
    background: #fafafb;

    .title {
      color: #606168;
      .des-box {
        padding-left: 44px;
      }
    }

    .cont {
      .items {
        display: flex;
        margin: 10px 0;

        .itTit {
          width: 150px;
          margin-right: 15px;

          input {
            width: 100%;
            // line-height: 40px;
            // border-radius: 3px;
            // padding: 0 10px;
          }
        }

        .labItems {
          flex: 1;
          display: flex;
          flex-wrap: wrap;
          border-radius: 3px;
          min-height: 39px;
          border: solid 1px #d8dde3;
          background: #fff;
          padding: 0 5px;

          span {
            display: inline-block;
            color: #ffc200;
            margin: 5px;
            line-height: 26px;
            padding: 0 10px;
            background: #fffbf0;
            border: 1px solid #fbe396;
            border-radius: 4px;
            font-size: 12px;

            i {
              cursor: pointer;
              font-style: normal;
            }
          }

          .inputBox {
            display: inline-block;
            width: 100%;
            height: 36px;
            line-height: 36px;
            overflow: hidden;
          }
        }

        .delFlavor {
          display: inline-block;
          padding: 0 10px;
          color: #f19c59;
          cursor: pointer;
        }
      }
    }
  }
}
</style>
