<template>
  <div
    :id="id"
    :class="className"
    :style="{height: height, width: width}"
  />
</template>

<script setup lang="ts">
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import { ref, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'

defineOptions({
  name: 'BasicChart'
})

interface Props {
  className?: string
  id?: string
  width?: string
  height?: string
  title?: string
  chartData?: any
}

const props = withDefaults(defineProps<Props>(), {
  className: 'chart',
  id: 'basicChart',
  width: '100%',
  height: '250px',
  title: 'Requests',
  chartData: () => ({})
})

const chart = ref<echarts.ECharts | null>(null)

const initChart = () => {
  if (!props.chartData?.xData || !props.chartData?.yData) {
    return
  }
  
  const chartDom = document.getElementById(props.id)
  if (!chartDom) return
  
  chart.value = echarts.init(chartDom)
  
  const option: EChartsOption = {
    backgroundColor: '#fff',
    title: {
      text: props.title,
      top: '0',
      textStyle: {
        color: '#000',
        fontSize: 18
      },
      subtextStyle: {
        color: '#90979c',
        fontSize: 16
      }
    },
    tooltip: {
      trigger: 'axis'
    },
    grid: {
      left: '50',
      right: '5%',
      borderWidth: 0,
      top: 60,
      bottom: 34,
      textStyle: {
        color: '#fff'
      }
    },
    xAxis: [{
      type: 'category',
      axisLine: {
        lineStyle: {
          color: '#90979c'
        }
      },
      splitLine: {
        show: false
      },
      axisTick: {
        show: true
      },
      splitArea: {
        show: false
      },
      axisLabel: {
        interval: 0,
        rotate: props.chartData.xData?.length > 10 ? -25 : 0
      },
      data: props.chartData.xData || []
    }],
    yAxis: [{
      type: 'value',
      splitLine: {
        show: false
      },
      axisLine: {
        lineStyle: {
          color: '#90979c'
        }
      },
      axisTick: {
        show: false
      },
      axisLabel: {
        interval: 0
      },
      splitArea: {
        show: false
      }
    }],
    series: [{
      name: '店内',
      type: 'bar',
      stack: 'total',
      barMaxWidth: 15,
      barGap: '10%',
      itemStyle: {
        borderRadius: [10, 10, 0, 0],
        color: new echarts.graphic.LinearGradient(
          0, 0, 0, 1,
          [
            { offset: 0, color: '#FFA868' },
            { offset: 1, color: '#FF9240' }
          ]
        )
      },
      label: {
        show: true,
        color: '#fff',
        position: 'insideTop',
        formatter(p: any) {
          return p.value > 0 ? p.value : ''
        }
      },
      data: props.chartData.yData || []
    }]
  }
  
  chart.value.setOption(option)
}

const init = () => {
  nextTick(() => {
    initChart()
  })
}

watch(
  () => props.chartData,
  () => {
    init()
  }
)

// 响应式处理
const resizeHandler = () => {
  if (chart.value) {
    chart.value.resize()
  }
}

onMounted(() => {
  init()
  window.addEventListener('resize', resizeHandler)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', resizeHandler)
  if (chart.value) {
    chart.value.dispose()
    chart.value = null
  }
})
</script>
