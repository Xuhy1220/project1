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
  if (!chartInstance || !data.value.trend) return

  const trendData = data.value.trend
  const xAxisData = trendData.map(item => item.label)
  const seriesData = trendData.map(item => item.value)
  const growthRateData = trendData.map(item => parseFloat(item.growthRate))

  // 图表配置
  const option = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(255, 255, 255, 0.95)',
      borderColor: '#409eff',
      borderWidth: 1,
      textStyle: {
        color: '#303133'
      },
      formatter: (params) => {
        let result = params[0].axisValue + '<br/>'
        params.forEach(param => {
          let value = param.value
          let unit = ''

          if (param.seriesName === '用电量') {
            value = value.toLocaleString()
            unit = 'kWh'
          } else if (param.seriesName === '增长率') {
            value = (value > 0 ? '+' : '') + value.toFixed(2)
            unit = '%'
          }

          result += `${param.marker}${param.seriesName}: ${value}${unit}<br/>`
        })
        return result
      }
    },
    legend: {
      data: ['用电量', '增长率'],
      top: 10,
      right: 20,
      textStyle: {
        color: '#606266'
      },
      itemGap: 15,
      itemHeight: 8,
      itemWidth: 8
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '15%',
      containLabel: true
    },
    xAxis: [
      {
        type: 'category',
        data: xAxisData,
        axisLine: {
          lineStyle: {
            color: '#dcdfe6'
          }
        },
        axisLabel: {
          color: '#909399',
          rotate: 45,
          margin: 15
        },
        splitLine: {
          show: false
        }
      }
    ],
    yAxis: [
      {
        type: 'value',
        name: '用电量(kWh)',
        nameTextStyle: {
          color: '#909399',
          padding: [0, 0, 0, 10]
        },
        axisLine: {
          lineStyle: {
            color: '#dcdfe6'
          }
        },
        axisLabel: {
          color: '#909399',
          formatter: (value) => {
            if (value >= 10000) {
              return (value / 10000).toFixed(1) + '万'
            } else if (value >= 1000) {
              return (value / 1000).toFixed(1) + 'k'
            }
            return value
          }
        },
        splitLine: {
          lineStyle: {
            color: '#f0f0f0',
            type: 'dashed'
          }
        }
      },
      {
        type: 'value',
        name: '增长率(%)',
        nameTextStyle: {
          color: '#909399',
          padding: [0, 10, 0, 0]
        },
        position: 'right',
        axisLine: {
          lineStyle: {
            color: '#dcdfe6'
          }
        },
        axisLabel: {
          color: '#909399',
          formatter: (value) => {
            return (value > 0 ? '+' : '') + value.toFixed(1)
          }
        },
        splitLine: {
          show: false
        }
      }
    ],
    series: [
      {
        name: '用电量',
        type: 'line',
        smooth: true,
        data: seriesData,
        lineStyle: {
          width: 3,
          color: '#409eff'
        },
        itemStyle: {
          color: '#409eff',
          borderColor: '#ffffff',
          borderWidth: 2,
          shadowBlur: 8,
          shadowColor: 'rgba(64, 158, 255, 0.5)'
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            {
              offset: 0,
              color: 'rgba(64, 158, 255, 0.3)'
            },
            {
              offset: 1,
              color: 'rgba(64, 158, 255, 0.05)'
            }
          ])
        },
        emphasis: {
          itemStyle: {
            color: '#409eff',
            borderColor: '#ffffff',
            borderWidth: 3,
            shadowBlur: 12,
            shadowColor: 'rgba(64, 158, 255, 0.7)'
          }
        }
      },
      {
        name: '增长率',
        type: 'bar',
        yAxisIndex: 1,
        data: growthRateData,
        itemStyle: {
          color: (params) => {
            return params.value >= 0 ? '#67c23a' : '#f56c6c'
          },
          borderRadius: [4, 4, 0, 0]
        },
        emphasis: {
          itemStyle: {
            opacity: 0.8,
            shadowBlur: 8,
            shadowColor: 'rgba(0, 0, 0, 0.2)'
          }
        }
      }
    ],
    animation: true,
    animationDuration: 1000,
    animationEasing: 'cubicOut'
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
