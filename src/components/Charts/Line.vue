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
import { ref, onMounted, onBeforeUnmount, nextTick } from 'vue'

defineOptions({
  name: 'LineChart'
})

interface Props {
  className?: string
  id?: string
  width?: string
  height?: string
  title?: string
}

const props = withDefaults(defineProps<Props>(), {
  className: 'chart',
  id: 'lineChart',
  width: '100%',
  height: '300px',
  title: 'Requests'
})

const chart = ref<echarts.ECharts | null>(null)

const initChart = () => {
  const chartDom = document.getElementById(props.id)
  if (!chartDom) return
  
  chart.value = echarts.init(chartDom)
  
  const option: EChartsOption = {
    backgroundColor: '#fff',
    title: {
      top: 20,
      text: props.title,
      textStyle: {
        fontWeight: 'normal',
        fontSize: 16,
        color: '#000'
      },
      left: '1%'
    },
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      top: 20,
      icon: 'rect',
      itemWidth: 14,
      itemHeight: 5,
      itemGap: 13,
      data: ['CMCC', 'CTCC'],
      right: '4%',
      textStyle: {
        fontSize: 12,
        color: '#000'
      }
    },
    grid: {
      top: 100,
      left: '2%',
      right: '2%',
      bottom: '2%',
      containLabel: true
    },
    xAxis: [{
      type: 'category',
      boundaryGap: false,
      axisLine: {
        lineStyle: {
          color: '#57617B'
        }
      },
      axisLabel: {
        interval: 0,
        rotate: -20
      },
      data: ['13:00', '13:05', '13:10', '13:15', '13:20', '13:25', '13:30', '13:35', '13:40', '13:45', '13:50', '13:55']
    }],
    yAxis: [{
      type: 'value',
      name: '(%)',
      axisTick: {
        show: false
      },
      axisLine: {
        lineStyle: {
          color: '#57617B'
        }
      },
      axisLabel: {
        margin: 10,
        fontSize: 14
      },
      splitLine: {
        lineStyle: {
          color: '#EEF3F8'
        }
      }
    }],
    series: [{
      name: 'CMCC',
      type: 'line',
      smooth: true,
      symbol: 'circle',
      symbolSize: 5,
      showSymbol: false,
      lineStyle: {
        width: 2
      },
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          {
            offset: 0,
            color: 'rgba(255, 140, 54, 0.3)'
          },
          {
            offset: 0.8,
            color: 'rgba(255, 140, 54, 0)'
          }
        ]),
        shadowColor: 'rgba(0, 0, 0, 0.1)',
        shadowBlur: 10
      },
      itemStyle: {
        color: '#FF783D',
        borderColor: '#FF783D',
        borderWidth: 12
      },
      data: [220, 182, 191, 134, 150, 120, 110, 125, 145, 122, 165, 122]
    }]
  }
  
  chart.value.setOption(option)
}

const resizeHandler = () => {
  if (chart.value) {
    chart.value.resize()
  }
}

onMounted(() => {
  nextTick(() => {
    initChart()
  })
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

<style lang="scss" scoped>

</style>
