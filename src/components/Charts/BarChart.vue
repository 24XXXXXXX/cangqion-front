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
  name: 'BarChart'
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
  id: 'barChart',
  width: '100%',
  height: '250px',
  title: 'Requests',
  chartData: () => ({})
})

const chart = ref<echarts.ECharts | null>(null)

const initChart = () => {
  if (!props.chartData?.legendData || !props.chartData?.seriesData) {
    return
  }
  
  const chartDom = document.getElementById(props.id)
  if (!chartDom) return
  
  chart.value = echarts.init(chartDom)
  
  const colorList = ['#389BFF', '#FFC200', '#52C41A', '#08979C', '#597EF7', '#B37FEB', '#FF7875', '#5CDBD3', '#FFC53D']
  
  const option: EChartsOption = {
    title: {
      text: props.title,
      left: 'left'
    },
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b} : {c} ({d}%)'
    },
    legend: {
      type: 'scroll',
      orient: 'vertical',
      left: 0,
      top: 50,
      bottom: 20,
      data: props.chartData.legendData,
      selected: props.chartData.selected
    },
    series: [
      {
        name: '占比',
        type: 'pie',
        radius: '65%',
        left: 80,
        center: ['40%', '50%'],
        data: props.chartData.seriesData,
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        },
        itemStyle: {
          color: (params: any) => colorList[params.dataIndex % colorList.length]
        }
      }
    ]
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
