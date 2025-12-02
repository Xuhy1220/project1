<template>
  <div class="home">
    <div class="page-header">
      <h2>数据可视化展示</h2>
      <p>基于 ECharts 的交互式数据图表</p>
    </div>

    <div class=" charts-grid">
      <!-- 展示柱状图 -->
      <div class="chart-card">
        <h3>月度销售趋势</h3>
        <div ref="barChartRef" class="chart-container"></div>
      </div>

      <!-- 折线图 -->
      <div class="chart-card">
        <h3>用户增长趋势</h3>
        <div ref="lineChartRef" class="chart-container"></div>
      </div>

      <!-- 饼图 -->
      <div class="chart-card">
        <h3>产品分类销售占比</h3>
        <div ref="pieChartRef" class="chart-container"></div>
      </div>

      <!-- 雷达图 -->
      <div class="chart-card">
        <h3>产品性能评估</h3>
        <div ref="radarChartRef" class="chart-container"></div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import * as echarts from 'echarts'

// 图表引用
const barChartRef = ref(null)
const lineChartRef = ref(null)
const pieChartRef = ref(null)
const radarChartRef = ref(null)

// 图表实例
let barChart = null
let lineChart = null
let pieChart = null
let radarChart = null

// 初始化柱状图
const initBarChart = () => {
  if (!barChartRef.value) return

  barChart = echarts.init(barChartRef.value)

  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: ['1月', '2月', '3月', '4月', '5月', '6月']
    },
    yAxis: {
      type: 'value',
      name: '销售额(万元)'
    },
    series: [
      {
        name: '销售额',
        type: 'bar',
        data: [120, 200, 150, 180, 220, 250],
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#87cefa' },
            { offset: 1, color: '#1e90ff' }
          ])
        },
        emphasis: {
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#1e90ff' },
              { offset: 1, color: '#87cefa' }
            ])
          }
        }
      }
    ]
  }

  barChart.setOption(option)
}

// 初始化折线图
const initLineChart = () => {
  if (!lineChartRef.value) return

  lineChart = echarts.init(lineChartRef.value)

  const option = {
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['新增用户', '活跃用户']
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: ['1月', '2月', '3月', '4月', '5月', '6月']
    },
    yAxis: {
      type: 'value',
      name: '用户数(万人)'
    },
    series: [
      {
        name: '新增用户',
        type: 'line',
        stack: 'Total',
        data: [120, 132, 101, 134, 90, 230],
        smooth: true,
        lineStyle: {
          width: 3,
          color: '#52c41a'
        },
        symbol: 'circle',
        symbolSize: 8
      },
      {
        name: '活跃用户',
        type: 'line',
        stack: 'Total',
        data: [220, 182, 191, 234, 290, 330],
        smooth: true,
        lineStyle: {
          width: 3,
          color: '#1890ff'
        },
        symbol: 'circle',
        symbolSize: 8
      }
    ]
  }

  lineChart.setOption(option)
}

// 初始化饼图
const initPieChart = () => {
  if (!pieChartRef.value) return

  pieChart = echarts.init(pieChartRef.value)

  const option = {
    tooltip: {
      trigger: 'item'
    },
    legend: {
      top: '5%',
      left: 'center'
    },
    series: [
      {
        name: '销售占比',
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: {
          show: false,
          position: 'center'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 20,
            fontWeight: 'bold'
          }
        },
        labelLine: {
          show: false
        },
        data: [
          { value: 335, name: '家电类' },
          { value: 310, name: '美妆类' },
          { value: 234, name: '食品类' },
          { value: 135, name: '粮油类' },
          { value: 186, name: '家清类' }
        ],
        color: [
          '#ff6b6b',
          '#4ecdc4',
          '#45b7d1',
          '#96ceb4',
          '#feca57'
        ]
      }
    ]
  }

  pieChart.setOption(option)
}

// 初始化雷达图
const initRadarChart = () => {
  if (!radarChartRef.value) return

  radarChart = echarts.init(radarChartRef.value)

  const option = {
    tooltip: {
      trigger: 'item'
    },
    legend: {
      data: ['产品A', '产品B', '产品C']
    },
    radar: {
      indicator: [
        { name: '性能', max: 100 },
        { name: '质量', max: 100 },
        { name: '价格', max: 100 },
        { name: '服务', max: 100 },
        { name: '包装', max: 100 }
      ]
    },
    series: [
      {
        name: '产品评估',
        type: 'radar',
        data: [
          {
            value: [80, 85, 75, 90, 85],
            name: '产品A',
            areaStyle: {
              color: 'rgba(128, 128, 255, 0.3)'
            },
            itemStyle: {
              color: '#8080ff'
            }
          },
          {
            value: [70, 90, 85, 80, 75],
            name: '产品B',
            areaStyle: {
              color: 'rgba(255, 128, 128, 0.3)'
            },
            itemStyle: {
              color: '#ff8080'
            }
          },
          {
            value: [90, 75, 90, 70, 90],
            name: '产品C',
            areaStyle: {
              color: 'rgba(128, 255, 128, 0.3)'
            },
            itemStyle: {
              color: '#80ff80'
            }
          }
        ]
      }
    ]
  }

  radarChart.setOption(option)
}

// 响应式调整
const handleResize = () => {
  barChart?.resize()
  lineChart?.resize()
  pieChart?.resize()
  radarChart?.resize()
}

onMounted(() => {
  initBarChart()
  initLineChart()
  initPieChart()
  initRadarChart()

  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)

  barChart?.dispose()
  lineChart?.dispose()
  pieChart?.dispose()
  radarChart?.dispose()
})
</script>

<style scoped>
.home {
  max-width: 1200px;
  margin: 0 auto;
}

.page-header {
  text-align: center;
  margin-bottom: 3rem;
  color: #333;
}

.page-header h2 {
  font-size: 2.5rem;
  font-weight: 300;
  margin-bottom: 0.5rem;
  color: #2c3e50;
}

.page-header p {
  font-size: 1.1rem;
  color: #7f8c8d;
  margin: 0;
}

.charts-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(500px, 1fr));
  gap: 2rem;
}

.chart-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.chart-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.15);
}

.chart-card h3 {
  font-size: 1.3rem;
  font-weight: 500;
  margin-bottom: 1rem;
  color: #2c3e50;
  border-bottom: 2px solid #3498db;
  padding-bottom: 0.5rem;
}

.chart-container {
  width: 100%;
  height: 400px;
  min-height: 400px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .charts-grid {
    grid-template-columns: 1fr;
    gap: 1.5rem;
  }

  .chart-container {
    height: 300px;
    min-height: 300px;
  }

  .page-header h2 {
    font-size: 2rem;
  }
}
</style>
