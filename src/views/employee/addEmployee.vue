<template>
  <div class="addBrand-container">
    <HeadLable :title="title"
               :goback="true" />
    <div class="container">
      <el-form ref="ruleFormRef"
               :model="ruleForm"
               :rules="rules"
               :inline="false"
               :validate-on-rule-change="false"
               label-width="180px"
               class="demo-ruleForm">
        <!--          <el-form-item label="员工职级" prop="region">-->
        <!--            <el-select v-model="ruleForm.region" placeholder="请选择品牌名称">-->
        <!--              <el-option label="区域一" value="shanghai"></el-option>-->
        <!--              <el-option label="区域二" value="beijing"></el-option>-->
        <!--            </el-select>-->
        <!--            <el-button @click="submitForm('ruleForm')" type="primary" class="continue" style="margin-left: 10px;" >+新增职级</el-button>-->
        <!--          </el-form-item>-->
        <el-form-item label="账号:"
                      prop="username">
          <el-input v-model="username"
                    type="text"
                    placeholder="请输入账号"
                    maxlength="20"
                    autocomplete="off"
                    clearable />
        </el-form-item>
        <el-form-item label="员工姓名:"
                      prop="name">
          <el-input v-model="name"
                    type="text"
                    placeholder="请输入员工姓名"
                    maxlength="12"
                    autocomplete="off"
                    clearable />
        </el-form-item>
        <!-- <el-form-item
          label="密码:"
          prop="password"
        >
          <el-input
            v-model="ruleForm.password"
            type="password"
            autocomplete="off"
            placeholder="请输入密码"
          />
        </el-form-item> -->
        <!-- <el-form-item
          label="确认密码:"
          prop="rePassword"
        >
          <el-input
            v-model="ruleForm.rePassword"
            type="password"
            autocomplete="off"
            placeholder="请输入确认密码"
          />
        </el-form-item> -->
        <el-form-item label="手机号:"
                      prop="phone">
          <el-input v-model="phone"
                    type="tel"
                    placeholder="请输入手机号"
                    maxlength="11"
                    autocomplete="off"
                    clearable />
        </el-form-item>
        <el-form-item label="性别:"
                      prop="sex">
          <el-radio-group v-model="sex">
            <el-radio label="男" />
            <el-radio label="女" />
          </el-radio-group>
        </el-form-item>
        <el-form-item label="身份证号:"
                      prop="idNumber"
                      class="idNumber">
          <el-input v-model="idNumber"
                    type="text"
                    placeholder="请输入身份证号"
                    maxlength="20"
                    autocomplete="off"
                    clearable />
        </el-form-item>
        <div class="subBox address">
          <!-- <el-form-item> -->
          <el-button @click="() => $router.push('/employee')">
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
          <!-- </el-form-item> -->
        </div>
      </el-form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import HeadLable from '@/components/HeadLable/index.vue'
import { queryEmployeeById, addEmployee, editEmployee } from '@/api/employee'
import { useUserStore } from '@/stores/user'

defineOptions({
  name: 'AddEmployee'
})

const route = useRoute()
const router = useRouter()

const ruleFormRef = ref<FormInstance>()
const title = ref('添加员工')
const actionType = ref('')

// 使用 ref 替代 reactive 来避免绑定问题
const username = ref('')
const name = ref('')
const phone = ref('')
const sex = ref('男')
const idNumber = ref('')

// 创建表单数据对象用于验证
const ruleForm = reactive({
  get username() { return username.value },
  set username(val) { username.value = val },
  get name() { return name.value },
  set name(val) { name.value = val },
  get phone() { return phone.value },
  set phone(val) { phone.value = val },
  get sex() { return sex.value },
  set sex(val) { sex.value = val },
  get idNumber() { return idNumber.value },
  set idNumber(val) { idNumber.value = val }
})

// 验证手机号
const isCellPhone = (val: string) => {
  return /^1(3|4|5|6|7|8)\d{9}$/.test(val)
}

const checkphone = (rule: any, value: any, callback: any) => {
  if (value === '') {
    callback(new Error('请输入手机号'))
  } else if (!isCellPhone(value)) {
    callback(new Error('请输入正确的手机号!'))
  } else {
    callback()
  }
}

// 验证身份证
const validID = (rule: any, value: any, callback: any) => {
  const reg = /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/
  if (value === '') {
    callback(new Error('请输入身份证号码'))
  } else if (reg.test(value)) {
    callback()
  } else {
    callback(new Error('身份证号码不正确'))
  }
}

const rules: FormRules = {
  name: [
    {
      required: true,
      message: '请输入员工姓名',
      trigger: 'blur'
    }
  ],
  username: [
    {
      required: true,
      validator: (rule: any, value: string, callback: Function) => {
        if (!value) {
          callback(new Error('请输入账号'))
        } else {
          const reg = /^[a-zA-Z0-9]{3,20}$/  // 允许大小写字母
          if (!reg.test(value)) {
            callback(new Error('账号输入不符，请输入3-20个字母或数字'))
          } else {
            callback()
          }
        }
      },
      trigger: 'blur'
    }
  ],
  phone: [{ required: true, validator: checkphone, trigger: 'blur' }],
  idNumber: [{ required: true, validator: validID, trigger: 'blur' }]
}

const init = async () => {
  const id = route.query.id
  try {
    const res = await queryEmployeeById(id)
    if (res.data.code === 1) {
      const data = res.data.data
      username.value = data.username || ''
      name.value = data.name || ''
      phone.value = data.phone || ''
      sex.value = data.sex === '0' ? '女' : '男'
      idNumber.value = data.idNumber || ''
    } else {
      ElMessage.error(res.data.msg)
    }
  } catch (error: any) {
    ElMessage.error('获取员工信息失败')
  }
}

const submitForm = (isContinue: boolean) => {
  ruleFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      const params: any = {
        username: username.value,
        name: name.value,
        phone: phone.value,
        sex: sex.value === '女' ? '0' : '1',
        idNumber: idNumber.value
      }
      
      try {
        if (actionType.value === 'add') {
          // 添加必要的创建用户信息
          const userInfo = useUserStore().userInfo
          params.createUser = userInfo.id
          
          console.log('发送添加员工请求，参数:', params)
          const res = await addEmployee(params)
          console.log('添加员工响应:', res)
          
          if (res.data && res.data.code === 1) {
            ElMessage.success('员工添加成功！')
            if (!isContinue) {
              router.push({ path: '/employee' })
            } else {
              // 重置表单
              username.value = ''
              name.value = ''
              phone.value = ''
              sex.value = '男'
              idNumber.value = ''
              ruleFormRef.value?.resetFields()
            }
          } else {
            ElMessage.error(res.data?.msg || '添加失败')
          }
        } else {
          // 编辑时添加必要的更新用户信息
          const userInfo = useUserStore().userInfo
          params.updateUser = userInfo.id
          params.id = route.query.id
          
          const res = await editEmployee(params)
          if (res.data && res.data.code === 1) {
            ElMessage.success('员工信息修改成功！')
            router.push({ path: '/employee' })
          } else {
            ElMessage.error(res.data?.msg || '修改失败')
          }
        }
      } catch (error: any) {
        console.error('提交失败:', error)
        ElMessage.error(error.response?.data?.msg || error.message || '操作失败')
      }
    } else {
      ElMessage.warning('请填写完整信息')
    }
  })
}

onMounted(() => {
  actionType.value = route.query.id ? 'edit' : 'add'
  if (route.query.id) {
    title.value = '修改员工信息'
    init()
  }
})
</script>

<style lang="scss" scoped>
.addBrand {
  &-container {
    margin: 30px;
    margin-top: 0px;
    .HeadLable {
      background-color: transparent;
      margin-bottom: 0px;
      padding-left: 0px;
    }
    .container {
      position: relative;
      z-index: 1;
      background: #fff;
      padding: 30px;
      border-radius: 4px;
      // min-height: 500px;
      .subBox {
        padding-top: 30px;
        text-align: center;
        border-top: solid 1px $gray-5;
      }
    }
    .idNumber {
      margin-bottom: 39px;
    }

    .el-form-item {
      margin-bottom: 29px;
    }
    
    :deep(.el-input) {
      width: 293px;
      
      .el-input__wrapper {
        width: 100% !important;
        box-shadow: 0 0 0 1px #E5E4E4 inset;
        
        &:hover {
          box-shadow: 0 0 0 1px #bac0cd inset;
        }
        
        &.is-focus {
          box-shadow: 0 0 0 1px #ffc200 inset;
        }
      }
      
      .el-input__inner {
        width: 100% !important;
        color: #333 !important;
        opacity: 1 !important;
        visibility: visible !important;
        background: transparent !important;
        border: none !important;
        font-size: 14px !important;
        -webkit-text-fill-color: #333 !important;
        
        // 修复占位符样式
        &::placeholder {
          color: #999 !important;
          opacity: 1 !important;
          -webkit-text-fill-color: #999 !important;
        }
        
        // 确保输入时实时显示
        &:focus,
        &:active,
        &:hover {
          color: #333 !important;
          -webkit-text-fill-color: #333 !important;
        }
        
        // 修复输入时文字不显示的问题
        &:not(:placeholder-shown) {
          color: #333 !important;
          -webkit-text-fill-color: #333 !important;
        }
      }
    }
    
    // 确保表单验证不影响输入显示
    :deep(.el-form-item.is-error .el-input__inner) {
      color: #333 !important;
    }
  }
}
</style>
