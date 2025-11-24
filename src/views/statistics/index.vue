<template>
  <div class="dashboard-container home">
    <!-- 标题 -->
    <TitleIndex @sendTitleInd="getTitleNum" :flag="flag" :tateData="tateData" />
    <!-- end -->
    <div class="homeMain">
      <!-- 营业额统计 -->
      <TurnoverStatistics :turnoverdata="turnoverData" />
      <!-- end -->
      <!-- 用户统计 -->
      <UserStatistics :userdata="userData" />
      <!-- end -->
    </div>
    <div class="homeMain homecon">
      <!-- 订单统计 -->
      <OrderStatistics :orderdata="orderData" :overviewData="overviewData" />
      <!-- end -->
      <!-- 销量排名TOP10 -->
      <Top :top10data="top10Data" />
      <!-- end -->
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, nextTick, onMounted } from 'vue'
import {
  get1stAndToday,
  past7Day,
  past30Day,
  pastWeek,
  pastMonth
} from '@/utils/formValidate'
import {
  getTurnoverStatistics,
  getUserStatistics,
  getOrderStatistics,
  getTop
} from '@/api/index'
import TitleIndex from './components/titleIndex.vue'
import TurnoverStatistics from './components/turnoverStatistics.vue'
import UserStatistics from './components/userStatistics.vue'
import OrderStatistics from './components/orderStatistics.vue'
import Top from './components/top10.vue'

defineOptions({
  name: 'Statistics'
})

const overviewData = ref<any>({})
const flag = ref(2)
const tateData = ref<any[]>([])
const turnoverData = ref<any>({})
const userData = ref<any>({})
const orderData = ref<any>({
  data: {}
})
const top10Data = ref<any>({})

// 获取基本数据
const init = (begin: string, end: string) => {
  nextTick(() => {
    fetchTurnoverStatisticsData(begin, end)
    fetchUserStatisticsData(begin, end)
    fetchOrderStatisticsData(begin, end)
    fetchTopData(begin, end)
  })
}

// 获取营业额统计数据
const fetchTurnoverStatisticsData = async (begin: string, end: string) => {
  try {
    const data = await getTurnoverStatistics({ begin, end })
    const turnoverDataRes = data.data.data
    turnoverData.value = {
      dateList: turnoverDataRes.dateList.split(','),
      turnoverList: turnoverDataRes.turnoverList.split(',')
    }
  } catch (error) {
    console.error('获取营业额统计失败')
  }
}

// 获取用户统计数据
const fetchUserStatisticsData = async (begin: string, end: string) => {
  try {
    const data = await getUserStatistics({ begin, end })
    const userDataRes = data.data.data
    userData.value = {
      dateList: userDataRes.dateList.split(','),
      totalUserList: userDataRes.totalUserList.split(','),
      newUserList: userDataRes.newUserList.split(',')
    }
  } catch (error) {
    console.error('获取用户统计失败')
  }
}

// 获取订单统计数据
const fetchOrderStatisticsData = async (begin: string, end: string) => {
  try {
    const data = await getOrderStatistics({ begin, end })
    const orderDataRes = data.data.data
    orderData.value = {
      data: {
        dateList: orderDataRes.dateList.split(','),
        orderCountList: orderDataRes.orderCountList.split(','),
        validOrderCountList: orderDataRes.validOrderCountList.split(',')
      },
      totalOrderCount: orderDataRes.totalOrderCount,
      validOrderCount: orderDataRes.validOrderCount,
      orderCompletionRate: orderDataRes.orderCompletionRate
    }
  } catch (error) {
    console.error('获取订单统计失败')
  }
}

// 获取排行数据
const fetchTopData = async (begin: string, end: string) => {
  try {
    const data = await getTop({ begin, end })
    const top10DataRes = data.data.data
    top10Data.value = {
      nameList: top10DataRes.nameList.split(',').reverse(),
      numberList: top10DataRes.numberList.split(',').reverse()
    }
  } catch (error) {
    console.error('获取排行数据失败')
  }
}

// 获取当前选中的tab时间
const getTitleNum = (data: number) => {
  switch (data) {
    case 1:
      tateData.value = get1stAndToday()
      break
    case 2:
      tateData.value = past7Day()
      break
    case 3:
      tateData.value = past30Day()
      break
    case 4:
      tateData.value = pastWeek()
      break
    case 5:
      tateData.value = pastMonth()
      break
  }
  init(tateData.value[0], tateData.value[1])
}

onMounted(() => {
  getTitleNum(2)
})
</script>

<style lang="scss">
</style>
