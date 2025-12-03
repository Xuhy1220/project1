<template>
  <div class="trend-card-container">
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

console.log('TrendCard - 组件初始化')

// 初始化图表
const initChart = () => {
  console.log('TrendCard - initChart called')

  if (!chartRef.value) {
    console.log('TrendCard - chartRef is null')
    return
  }

  try {
    // 销毁已有的图表实例
    if (chartInstance) {
      chartInstance.dispose()
    }

    // 创建新的图表实例
    chartInstance = echarts.init(chartRef.value)
    console.log('TrendCard - 图表实例创建成功')

    // 设置简单的图表配置（确保能显示）
    const simpleOption = {
      title: {
        text: '用电趋势分析',
        left: 'center',
        textStyle: {
          color: '#303133',
          fontSize: 16
        }
      },
      tooltip: {
        trigger: 'axis'
      },
      legend: {
        data: ['用电量', '增长率'],
        bottom: 10
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '15%',
        containLabel: true
      },
      xAxis: {
        type: 'category',
        data: data.value.trend ? data.value.trend.map(item => item.label) : ['1', '2', '3', '4', '5'],
        axisLabel: {
          rotate: 45
        }
      },
      yAxis: [
        {
          type: 'value',
          name: '用电量(kWh)'
        },
        {
          type: 'value',
          name: '增长率(%)',
          position: 'right'
        }
      ],
      series: [
        {
          name: '用电量',
          type: 'line',
          data: data.value.trend ? data.value.trend.map(item => item.value) : [820, 932, 901, 934, 1290],
          smooth: true,
          lineStyle: {
            color: '#409eff'
          },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(64, 158, 255, 0.3)' },
              { offset: 1, color: 'rgba(64, 158, 255, 0.05)' }
            ])
          }
        },
        {
          name: '增长率',
          type: 'bar',
          yAxisIndex: 1,
          data: data.value.trend ? data.value.trend.map(item => parseFloat(item.growthRate)) : [5.3, 2.4, -1.2, 3.6, 4.1],
          itemStyle: {
            color: (params) => {
              return params.value >= 0 ? '#67c23a' : '#f56c6c'
            }
          }
        }
      ]
    }

    // 设置配置项并渲染图表
    chartInstance.setOption(simpleOption)
    console.log('TrendCard - 图表渲染成功')

    // 监听窗口大小变化
    const resizeHandler = () => {
      chartInstance.resize()
    }
    window.addEventListener('resize', resizeHandler)

    // 组件卸载时清理
    onUnmounted(() => {
      if (chartInstance) {
        chartInstance.dispose()
        chartInstance = null
      }
      window.removeEventListener('resize', resizeHandler)
    })

  } catch (error) {
    console.error('TrendCard - 图表初始化失败:', error)
  }
}

// 组件挂载时初始化图表
onMounted(() => {
  console.log('TrendCard - 组件挂载')
  // 延迟初始化，确保DOM已准备好
  setTimeout(() => {
    initChart()
  }, 100)
})
</script>

<style scoped>
.trend-card-container {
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
  .trend-card-container {
    min-height: 250px;
  }

  .chart-container {
    min-height: 250px;
  }
}
</style>
