<template>
  <div class="dashboard-container home">
    <!-- 营业数据 -->
    <Overview :overviewData="overviewData" />
    <!-- end -->
    <!-- 订单管理 -->
    <Orderview :orderviewData="orderviewData" />
    <!-- end -->
    <div class="homeMain">
      <!-- 菜品总览 -->
      <CuisineStatistics :dishesData="dishesData" />
      <!-- end -->
      <!-- 套餐总览 -->
      <SetMealStatistics :setMealData="setMealData" />
      <!-- end -->
    </div>
    <!-- 订单信息 -->
    <OrderList
      :order-statics="orderStatics"
      @getOrderListBy3Status="getOrderListBy3Status"
    />
    <!-- end -->
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import {
  getBusinessData,
  getOrderData,
  getOverviewDishes,
  getSetMealStatistics
} from '@/api/index'
import { getOrderListBy } from '@/api/order'
// 组件
import Overview from './components/overview.vue'
import Orderview from './components/orderview.vue'
import CuisineStatistics from './components/cuisineStatistics.vue'
import SetMealStatistics from './components/setMealStatistics.vue'
import OrderList from './components/orderList.vue'

defineOptions({
  name: 'Dashboard'
})

const overviewData = ref<any>({})
const orderviewData = ref<any>({})
const dishesData = ref<any>({})
const setMealData = ref<any>({})
const orderStatics = ref<any>({})

// 获取营业数据
const fetchBusinessData = async () => {
  try {
    const data = await getBusinessData()
    overviewData.value = data.data.data
  } catch (error) {
    console.error('获取营业数据失败:', error)
  }
}

// 获取今日订单
const fetchOrderStatisticsData = async () => {
  try {
    const data = await getOrderData()
    orderviewData.value = data.data.data || {}
  } catch (error) {
    console.error('获取订单数据失败:', error)
  }
}

// 获取菜品总览数据
const fetchOverStatisticsData = async () => {
  try {
    const data = await getOverviewDishes()
    dishesData.value = data.data.data
  } catch (error) {
    console.error('获取菜品数据失败:', error)
  }
}

// 获取套餐总览数据
const fetchSetMealStatisticsData = async () => {
  try {
    const data = await getSetMealStatistics()
    setMealData.value = data.data.data
  } catch (error) {
    console.error('获取套餐数据失败:', error)
  }
}

// 获取待处理，待派送，派送中数量
const getOrderListBy3Status = async () => {
  try {
    const res = await getOrderListBy({})
    if (res.data.code === 1) {
      orderStatics.value = res.data.data
    } else {
      ElMessage.error(res.data.msg)
    }
  } catch (err: any) {
    ElMessage.error('请求出错了：' + err.message)
  }
}

// 初始化
const init = () => {
  nextTick(() => {
    fetchBusinessData()
    fetchOrderStatisticsData()
    fetchOverStatisticsData()
    fetchSetMealStatisticsData()
  })
}

onMounted(() => {
  init()
})
</script>

<style lang="scss">
</style>
