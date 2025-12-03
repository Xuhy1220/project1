<template>
  <div class="province-card-container">
    <div class="chart-container" ref="chartRef"></div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, onUnmounted } from 'vue'
import * as echarts from 'echarts'
import { useElectricityData } from '../hooks/useElectricityData'

// 响应式数据
const { data } = useElectricityData()
const chartRef = ref(null)
let chartInstance = null

// 存储窗口大小变化的回调函数
let resizeHandler = null

// 初始化图表
const initChart = () => {
  if (!chartRef.value) return

  // 销毁已有的图表实例
  if (chartInstance) {
    chartInstance.dispose()
  }

  // 创建新的图表实例
  chartInstance = echarts.init(chartRef.value)

  // 定义窗口大小变化的回调函数
  resizeHandler = () => {
    chartInstance.resize()
  }

  // 监听窗口大小变化，自适应调整图表
  window.addEventListener('resize', resizeHandler)

  // 设置图表配置并渲染
  updateChart()
}

// 更新图表数据
const updateChart = () => {
  console.log('ProvinceCard updateChart called:', data.value)

  if (!chartInstance) {
    console.log('ProvinceCard chartInstance not initialized')
    return
  }

  if (!data.value.province) {
    console.log('ProvinceCard province data not available')
    return
  }

  const provinceData = data.value.province
  const chartData = provinceData.map(item => ({
    name: item.name,
    value: item.value,
    percentage: item.percentage
  }))

  console.log('ProvinceCard chart data:', chartData)

  // 图表配置
  const option = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(255, 255, 255, 0.95)',
      borderColor: '#409eff',
      borderWidth: 1,
      textStyle: {
        color: '#303133'
      },
      formatter: (params) => {
        return `${params.name}<br/>` +
               `${params.marker}用电量: ${params.value.toLocaleString()} kWh<br/>` +
               `占比: ${(parseFloat(params.percentage) * 100).toFixed(2)}%`
      }
    },
    legend: {
      orient: 'vertical',
      left: '5%',
      top: 'center',
      textStyle: {
        color: '#606266',
        fontSize: 11
      },
      itemGap: 10,
      itemHeight: 7,
      itemWidth: 7,
      formatter: (name) => {
        const dataItem = chartData.find(item => item.name === name)
        if (dataItem) {
          return `${name} (${(parseFloat(dataItem.percentage) * 100).toFixed(1)}%)`
        }
        return name
      }
    },
    series: [
      {
        name: '省份用电占比',
        type: 'pie',
        radius: ['42%', '72%'],
        center: ['68%', '50%'],
        avoidLabelOverlap: true,
        itemStyle: {
          borderRadius: 6,
          borderColor: '#fff',
          borderWidth: 1.5,
          shadowBlur: 8,
          shadowColor: 'rgba(0, 0, 0, 0.1)'
        },
        label: {
          show: true,
          position: 'outside',
          formatter: '{b}: {d}%',
          color: '#606266',
          fontSize: 11,
          distance: 12,
          rich: {
            name: {
              fontSize: 11,
              color: '#606266'
            },
            percentage: {
              fontSize: 11,
              color: '#303133',
              fontWeight: 'bold'
            }
          }
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 13,
            fontWeight: 'bold'
          },
          itemStyle: {
            shadowBlur: 15,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.25)'
          }
        },
        labelLine: {
          show: true,
          length: 12,
          length2: 10,
          lineStyle: {
            color: '#dcdfe6'
          }
        },
        data: chartData,
        animation: true,
        animationDuration: 1000,
        animationEasing: 'cubicOut'
      }
    ]
  }

  // 设置配置项并渲染图表
  chartInstance.setOption(option)
}

// 监听数据变化，更新图表
watch(data, () => {
  updateChart()
}, { deep: true })

// 组件挂载时初始化图表
onMounted(() => {
  initChart()
})

// 组件卸载时销毁图表实例
onUnmounted(() => {
  if (chartInstance) {
    chartInstance.dispose()
    chartInstance = null
  }

  // 移除窗口大小变化的监听
  if (resizeHandler) {
    window.removeEventListener('resize', resizeHandler)
    resizeHandler = null
  }
})
</script>

<style scoped>
.province-card-container {
  width: 100%;
  height: 100%;
  min-height: 280px;
  max-height: 320px;
}

.chart-container {
  width: 100%;
  height: 100%;
  min-height: 280px;
  max-height: 320px;
  transition: all 0.3s ease;
}

.chart-container:hover {
  transform: scale(1.01);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .province-card-container {
    min-height: 250px;
  }

  .chart-container {
    min-height: 250px;
  }
}

@media (max-width: 576px) {
  .province-card-container {
    min-height: 350px;
  }

  .chart-container {
    min-height: 350px;
  }
}
</style>
