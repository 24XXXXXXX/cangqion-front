<template>
  <div class="container">
    <h2 class="homeTitle">
      订单管理<i>{{ days[1] }}</i
      ><span><router-link to="/order">订单明细</router-link></span>
    </h2>
    <div class="orderviewBox">
      <ul>
        <li>
          <span class="status"
            ><i class="iconfont icon-waiting"></i>待接单</span
          >
          <span class="num tip"
            ><router-link to="/order?status=2">{{
              orderviewData.waitingOrders || 0
            }}</router-link></span
          >
        </li>
        <li>
          <span class="status"
            ><i class="iconfont icon-staySway"></i>待派送</span
          >
          <span class="num tip"
            ><router-link to="/order?status=3">{{
              orderviewData.deliveredOrders || 0
            }}</router-link></span
          >
        </li>
        <li>
          <span class="status"
            ><i class="iconfont icon-complete"></i>已完成</span
          >
          <span class="num"
            ><router-link to="/order?status=5">{{
              orderviewData.completedOrders || 0
            }}</router-link></span
          >
        </li>
        <li>
          <span class="status"><i class="iconfont icon-cancel"></i>已取消</span>
          <span class="num"
            ><router-link to="/order?status=6">{{
              orderviewData.cancelledOrders || 0
            }}</router-link></span
          >
        </li>
        <li>
          <span class="status"><i class="iconfont icon-all"></i>全部订单</span>
          <span class="num"
            ><router-link to="/order">{{
              orderviewData.allOrders || 0
            }}</router-link></span
          >
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { getday } from '@/utils/formValidate'

defineOptions({
  name: 'Orderview'
})

interface Props {
  orderviewData?: any
}

const props = withDefaults(defineProps<Props>(), {
  orderviewData: () => ({
    waitingOrders: 0,
    deliveredOrders: 0,
    completedOrders: 0,
    cancelledOrders: 0,
    allOrders: 0
  })
})

const orderviewData = computed(() => {
  return props.orderviewData || {
    waitingOrders: 0,
    deliveredOrders: 0,
    completedOrders: 0,
    cancelledOrders: 0,
    allOrders: 0
  }
})

const days = computed(() => getday())
</script>
