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

// 初始化图表
const initChart = () => {
  if (!chartRef.value) return

  // 销毁已有的图表实例
  if (chartInstance) {
    chartInstance.dispose()
  }

  // 创建新的图表实例
  chartInstance = echarts.init(chartRef.value)

  // 监听窗口大小变化，自适应调整图表
  window.addEventListener('resize', () => {
    chartInstance.resize()
  })

  // 设置图表配置并渲染
  updateChart()
}

// 更新图表数据
const updateChart = () => {
  if (!chartInstance || !data.value.province) return

  const provinceData = data.value.province
  const chartData = provinceData.map(item => ({
    name: item.name,
    value: item.value,
    percentage: item.percentage
  }))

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
      left: 'left',
      top: 'center',
      textStyle: {
        color: '#606266',
        fontSize: 12
      },
      itemGap: 12,
      itemHeight: 8,
      itemWidth: 8,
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
        radius: ['40%', '70%'],
        center: ['70%', '50%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 8,
          borderColor: '#fff',
          borderWidth: 2,
          shadowBlur: 10,
          shadowColor: 'rgba(0, 0, 0, 0.1)'
        },
        label: {
          show: true,
          position: 'outside',
          formatter: '{b}: {d}%',
          color: '#606266',
          fontSize: 12,
          distance: 15,
          rich: {
            name: {
              fontSize: 12,
              color: '#606266'
            },
            percentage: {
              fontSize: 12,
              color: '#303133',
              fontWeight: 'bold'
            }
          }
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 14,
            fontWeight: 'bold'
          },
          itemStyle: {
            shadowBlur: 20,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.3)'
          }
        },
        labelLine: {
          show: true,
          length: 15,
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
  window.removeEventListener('resize', () => {
    if (chartInstance) {
      chartInstance.resize()
    }
  })
})
</script>

<style scoped>
.province-card-container {
  width: 100%;
  height: 100%;
  min-height: 300px;
}

.chart-container {
  width: 100%;
  height: 100%;
  min-height: 300px;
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
