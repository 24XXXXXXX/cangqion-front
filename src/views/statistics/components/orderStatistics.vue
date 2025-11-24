<template>
  <div class="container">
    <h2 class="homeTitle">订单统计</h2>
    <div class="charBox">
      <div class="orderProportion">
        <div>
          <p>订单完成率</p>
          <p>{{ ((orderdata?.orderCompletionRate || 0) * 100).toFixed(1) }}%</p>
        </div>
        <div class="symbol">=</div>
        <div>
          <p>有效订单</p>
          <p>{{ orderdata?.validOrderCount || 0 }}</p>
        </div>
        <div class="symbol">/</div>
        <div>
          <p>订单总数</p>
          <p>{{ orderdata?.totalOrderCount || 0 }}</p>
        </div>
      </div>
      <div id="ordermain" style="width: 100%; height: 300px"></div>
      <ul class="orderListLine">
        <li class="one"><span></span>订单总数（个）</li>
        <li class="three"><span></span>有效订单（个）</li>
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
import { watch, nextTick, onMounted, onBeforeUnmount, toRefs } from 'vue'
import * as echarts from 'echarts'

defineOptions({
  name: 'OrderStatistics'
})

interface Props {
  orderdata?: any
  overviewData?: any
}

const props = defineProps<Props>()
const { orderdata } = toRefs(props)

let myChart: echarts.ECharts | null = null

const initChart = () => {
  const chartDom = document.getElementById('ordermain')
  if (!chartDom || !orderdata.value?.data?.dateList) return
  
  if (!myChart) {
    myChart = echarts.init(chartDom)
  }
    
    console.log('orderdata:', orderdata.value)
    var option: any
    option = {
      // legend: {
      //   itemHeight: 3, //图例高
      //   itemWidth: 12, //图例宽
      //   icon: 'rect', //图例
      //   show: true,
      //   top: 'bottom',
      //   data: ['订单完成率', '有效订单', '订单总数'],
      // },
      tooltip: {
        trigger: 'axis',
        backgroundColor: '#fff', //背景颜色（此时为默认色）
        borderRadius: 2, //边框圆角
        textStyle: {
          color: '#333', //字体颜色
          fontSize: 12, //字体大小
          fontWeight: 300,
        },
      },
      grid: {
        top: '5%',
        left: '20',
        right: '50',
        bottom: '12%',
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        axisLabel: {
          //X轴字体颜色
          color: '#666',
          fontSize: 12,
        },
        axisLine: {
          //X轴线颜色
          lineStyle: {
            color: '#E5E4E4',
            width: 1, //x轴线的宽度
          },
        },
        data: orderdata.value?.data?.dateList || []
      },
      yAxis: [
        {
          type: 'value',
          min: 0,
          //max: 500,
          interval: 50,
          axisLabel: {
            color: '#666',
            fontSize: 12,
            // formatter: "{value} ml",//单位
          },
        }, //左侧值
      ],
      series: [
        {
          name: '订单总数',
          type: 'line',
          // stack: 'Total',
          smooth: false, //否平滑曲线
          showSymbol: false, //未显示鼠标上移的圆点
          symbolSize: 10,
          // symbol:"circle", //设置折线点定位实心点
          itemStyle: {
            color: '#FFD000',
          },
          lineStyle: {
            color: '#FFD000',
          },
          emphasis: {
            itemStyle: {
              color: '#fff',
              borderWidth: 5,
              borderColor: '#FFC100',
            },
          },
          data: orderdata.value?.data?.orderCountList || []
        },
        {
          name: '有效订单',
          type: 'line',
          // stack: 'Total',
          smooth: false, //否平滑曲线
          showSymbol: false, //未显示鼠标上移的圆点
          symbolSize: 10, //圆点大小
          // symbol:"circle", //设置折线点定位实心点
          itemStyle: {
            color: '#FD7F7F',
          },
          lineStyle: {
            color: '#FD7F7F',
          },
          emphasis: {
            itemStyle: {
              // 圆点颜色
              color: '#fff',
              borderWidth: 5,
              borderColor: '#FD7F7F',
            },
          },
          data: orderdata.value?.data?.validOrderCountList || []
        }
      ]
    }
    myChart.setOption(option)
  }

watch(
  orderdata,
  () => {
    nextTick(() => {
      initChart()
    })
  }
)

onMounted(() => {
  nextTick(() => {
    initChart()
  })
})

onBeforeUnmount(() => {
  if (myChart) {
    myChart.dispose()
    myChart = null
  }
})
</script>
