<template>
  <div class="addDish">
    <div class="leftCont">
      <div v-show="seachKey.trim() == ''" class="tabBut">
        <span
          v-for="(item, index) in dishType"
          :key="index"
          :class="{ act: index == keyInd }"
          @click="checkTypeHandle(index, item.id)"
        >
          {{ item.name }}
        </span>
      </div>
      <div class="tabList">
        <div class="table" :class="{ borderNone: !dishList.length }">
          <div v-if="dishList.length == 0" style="padding-left: 10px">
            <Empty />
          </div>
          <el-checkbox-group
            v-if="dishList.length > 0"
            v-model="checkedList"
            @change="checkedListHandle"
          >
            <div
              v-for="(item, index) in dishList"
              :key="item.name + item.id"
              class="items"
            >
              <el-checkbox :key="index" :label="item.name">
                <div class="item">
                  <span style="flex: 3; text-align: left">{{
                    item.dishName
                  }}</span>
                  <span>{{ item.status == 0 ? '停售' : '在售' }}</span>
                  <span>{{
                    ((Number(item.price).toFixed(2) * 100) / 100)
                  }}</span>
                </div>
              </el-checkbox>
            </div>
          </el-checkbox-group>
        </div>
      </div>
    </div>
    <div class="ritCont">
      <div class="tit">已选菜品({{ checkedListAll.length }})</div>
      <div class="items">
        <div
          v-for="(item, ind) in checkedListAll"
          :key="ind"
          class="item"
        >
          <span>{{ item.dishName || item.name }}</span>
          <span class="price"
            >￥ {{ ((Number(item.price).toFixed(2) * 100) / 100) }}
          </span>
          <span class="del" @click="delCheck(item.name)">
            <img src="./../../../assets/icons/btn_clean@2x.png" alt="删除" />
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { getCategoryList, queryDishList } from '@/api/dish'
import Empty from '@/components/Empty/index.vue'

defineOptions({
  name: 'AddDish'
})

interface Props {
  value?: number | string
  checkList?: any[]
  seachKey?: string
}

const props = withDefaults(defineProps<Props>(), {
  value: '',
  checkList: () => [],
  seachKey: ''
})

const emit = defineEmits<{
  checkList: [value: any[]]
}>()

const dishType = ref<any[]>([])
const dishList = ref<any[]>([])
const allDishList = ref<any[]>([])
const dishListCache = ref<any[]>([])
const keyInd = ref(0)
const searchValue = ref('')
const checkedList = ref<any[]>([])
const checkedListAll = ref<any[]>([])
const ids = ref(new Set())

watch(
  () => props.seachKey,
  (value) => {
    if (value?.trim()) {
      getDishForName(value)
    }
  }
)

const init = () => {
  getDishType()
  checkedList.value = props.checkList.map((it: any) => it.name)
  checkedListAll.value = [...props.checkList].reverse()
}

// 获取菜品分类
const getDishType = async () => {
  try {
    const res = await getCategoryList({ type: 1 })
    if (res?.data?.code === 1) {
      dishType.value = res.data.data
      if (dishType.value.length > 0) {
        getDishList(dishType.value[0].id)
      }
    } else {
      ElMessage.error(res.data.msg)
    }
  } catch (error) {
    console.error('获取菜品分类失败')
  }
}

// 通过分类ID获取菜品列表
const getDishList = async (id: number) => {
  try {
    const res = await queryDishList({ categoryId: id })
    if (res?.data?.code === 1) {
      if (res.data.data.length === 0) {
        dishList.value = []
        return
      }
      
      const newArr = res.data.data.map((n: any) => ({
        ...n,
        dishId: n.id,
        copies: 1,
        dishName: n.name
      }))
      
      dishList.value = newArr
      if (!ids.value.has(id)) {
        allDishList.value = [...allDishList.value, ...newArr]
      }
      ids.value.add(id)
    } else {
      ElMessage.error(res.data.msg)
    }
  } catch (error) {
    console.error('获取菜品列表失败')
  }
}

// 关键词搜索菜品
const getDishForName = async (name: string) => {
  try {
    const res = await queryDishList({ name })
    if (res?.data?.code === 1) {
      const newArr = res.data.data.map((n: any) => ({
        ...n,
        dishId: n.id,
        dishName: n.name
      }))
      dishList.value = newArr
    } else {
      ElMessage.error(res.data.msg)
    }
  } catch (error) {
    console.error('搜索菜品失败')
  }
}

// 点击分类
const checkTypeHandle = (ind: number, id: number) => {
  keyInd.value = ind
  getDishList(id)
}

// 添加菜品
const checkedListHandle = (value: string[]) => {
  checkedListAll.value.reverse()
  
  const list = allDishList.value.filter((item: any) => {
    return value.some(it => item.name === it)
  })
  
  const dishListCat = [...checkedListAll.value, ...list]
  const arrData: any[] = []
  
  checkedListAll.value = dishListCat.filter((item: any) => {
    if (arrData.length === 0) {
      arrData.push(item.name)
      return true
    } else {
      const st = arrData.some(it => item.name === it)
      if (!st) {
        arrData.push(item.name)
        return true
      }
      return false
    }
  })
  
  // 如果是减菜
  if (value.length < arrData.length) {
    checkedListAll.value = checkedListAll.value.filter((item: any) => {
      return value.some(it => it === item.name)
    })
  }
  
  emit('checkList', checkedListAll.value)
  checkedListAll.value.reverse()
}

const open = (done: any) => {
  dishListCache.value = JSON.parse(JSON.stringify(props.checkList))
}

const close = (done: any) => {
  // checkList 从 props 传入，不能直接修改
}

// 删除
const delCheck = (name: string) => {
  const index = checkedList.value.findIndex(it => it === name)
  const indexAll = checkedListAll.value.findIndex((it: any) => it.name === name)

  checkedList.value.splice(index, 1)
  checkedListAll.value.splice(indexAll, 1)
  emit('checkList', checkedListAll.value)
}

onMounted(() => {
  init()
})

defineExpose({
  open,
  close
})
</script>

<style lang="scss">
.addDish {
  .el-checkbox__label {
    width: 100%;
  }
  .empty-box {
    margin-top: 50px;
    margin-bottom: 0px;
  }
}
</style>

<style lang="scss" scoped>
.addDish {
  padding: 0 20px;
  display: flex;
  line-height: 40px;
  .empty-box {
    img {
      width: 190px;
      height: 147px;
    }
  }

  .borderNone {
    border: none !important;
  }
  span,
  .tit {
    color: #333;
  }
  .leftCont {
    display: flex;
    border-right: solid 1px #efefef;
    width: 60%;
    padding: 15px;
    .tabBut {
      width: 110px;
      font-weight: bold;
      border-right: solid 2px #f4f4f4;
      span {
        display: block;
        text-align: center;
        cursor: pointer;
        position: relative;
      }
    }
    .act {
      border-color: $mine !important;
      color: $mine !important;
    }
    .act::after {
      content: ' ';
      display: inline-block;
      background-color: $mine;
      width: 2px;
      height: 40px;
      position: absolute;
      right: -2px;
    }
    .tabList {
      flex: 1;
      padding: 15px;
      height: 400px;
      overflow-y: scroll;
      .table {
        border: solid 1px #f4f4f4;
        border-bottom: solid 1px #f4f4f4;
        .items {
          border-bottom: solid 1px #f4f4f4;
          padding: 0 10px;
          display: flex;
          .el-checkbox,
          .el-checkbox__label {
            width: 100%;
          }
          .item {
            display: flex;
            padding-right: 20px;
            span {
              display: inline-block;
              text-align: center;
              flex: 1;
              font-weight: normal;
            }
          }
        }
      }
    }
  }
  .ritCont {
    width: 40%;
    .tit {
      margin: 0 15px;
      font-weight: bold;
    }
    .items {
      height: 338px;
      padding: 4px 15px;
      overflow: scroll;
    }
    .item {
      box-shadow: 0px 1px 4px 3px rgba(0, 0, 0, 0.03);
      display: flex;
      text-align: center;
      padding: 0 10px;
      margin-bottom: 20px;
      border-radius: 6px;
      color: #818693;
      span:first-child {
        text-align: left;
        color: #20232a;
        flex: 70%;
      }
      .price {
        display: inline-block;
        flex: 70%;
        text-align: left;
      }
      .del {
        cursor: pointer;
        img {
          position: relative;
          top: 5px;
          width: 20px;
        }
      }
    }
  }
}
</style>
