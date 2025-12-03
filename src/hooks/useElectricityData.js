import { ref, onUnmounted } from 'vue'

// 生成随机用电量数据
const generateRandomData = (type, count) => {
  const data = []
  const now = new Date()

  for (let i = 0; i < count; i++) {
    let timestamp
    let label

    switch (type) {
      case 'day':
        timestamp = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (count - i - 1))
        label = timestamp.getMonth() + 1 + '/' + timestamp.getDate()
        break
      case 'week':
        timestamp = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (count - i - 1) * 7)
        label = '第' + Math.ceil((timestamp.getDate() + timestamp.getDay()) / 7) + '周'
        break
      case 'month':
        timestamp = new Date(now.getFullYear(), now.getMonth() - (count - i - 1), 1)
        label = timestamp.getFullYear() + '年' + (timestamp.getMonth() + 1) + '月'
        break
      default:
        timestamp = new Date()
        label = '未知'
    }

    data.push({
      timestamp: timestamp.getTime(),
      label: label,
      value: Math.floor(Math.random() * 1000) + 500, // 500-1500之间的随机数
      growthRate: (Math.random() * 20 - 10).toFixed(2) // -10% 到 10% 的增长率
    })
  }

  return data
}

// 生成省级用电量占比数据
const generateProvinceData = () => {
  const provinces = ['北京', '上海', '广东', '江苏', '浙江', '山东', '河南', '四川', '湖北', '湖南']
  return provinces.map(province => ({
    name: province,
    value: Math.floor(Math.random() * 100) + 50, // 50-150之间的随机数
    percentage: ((Math.random() * 20 + 5) / 100).toFixed(4) // 5%-25% 的占比
  })).sort((a, b) => b.value - a.value).slice(0, 8) // 取前8个省份
}

// 生成实时指标数据
const generateMetricData = () => {
  return {
    totalUsage: Math.floor(Math.random() * 100000) + 50000, // 50000-150000
    peakUsage: Math.floor(Math.random() * 10000) + 5000, // 5000-15000
    avgUsage: Math.floor(Math.random() * 8000) + 4000, // 4000-12000
    usageTrend: Math.random() > 0.5 ? 'up' : 'down',
    trendValue: (Math.random() * 15).toFixed(2) // 0-15%
  }
}

export const useElectricityData = () => {
  const data = ref({
    metrics: generateMetricData(),
    trend: generateRandomData('day', 30), // 默认显示30天数据
    province: generateProvinceData()
  })

  // 调试信息
  console.log('useElectricityData - Initial data:', data.value)
  console.log('useElectricityData - Initial metrics:', data.value.metrics)
  console.log('useElectricityData - Initial trend data length:', data.value.trend.length)
  console.log('useElectricityData - Initial province data:', data.value.province)

  const loading = ref(false)
  const refreshInterval = ref(null)

  // 模拟网络请求延迟
  const simulateDelay = (ms = 500) => {
    return new Promise(resolve => setTimeout(resolve, ms))
  }

  // 获取数据
  const fetchData = async (dimension = 'day') => {
    console.log('useElectricityData - fetchData called with dimension:', dimension)
    loading.value = true
    await simulateDelay()

    try {
      // 根据维度生成不同数量的数据
      let trendCount
      switch (dimension) {
        case 'day':
          trendCount = 30 // 30天
          break
        case 'week':
          trendCount = 12 // 12周
          break
        case 'month':
          trendCount = 12 // 12月
          break
        default:
          trendCount = 30
      }

      console.log('useElectricityData - Generating trend data with count:', trendCount)

      // 更新数据
      data.value = {
        metrics: generateMetricData(),
        trend: generateRandomData(dimension, trendCount),
        province: generateProvinceData()
      }

      console.log('useElectricityData - Data updated successfully:', data.value)
      console.log('useElectricityData - New metrics:', data.value.metrics)
      console.log('useElectricityData - New trend data length:', data.value.trend.length)
      console.log('useElectricityData - New province data:', data.value.province)
    } catch (error) {
      console.error('获取数据失败:', error)
    } finally {
      loading.value = false
      console.log('useElectricityData - fetchData completed, loading:', loading.value)
    }
  }

  // 刷新数据
  const refreshData = async (dimension = 'day') => {
    console.log('useElectricityData - refreshData called')
    await fetchData(dimension)
  }

  // 测试数据更新功能
  const testDataUpdate = () => {
    console.log('useElectricityData - testDataUpdate called')

    // 更新部分数据
    data.value.metrics = generateMetricData()

    // 添加一些新的趋势数据
    const newTrendData = generateRandomData('day', 5)
    data.value.trend = [...data.value.trend.slice(-25), ...newTrendData]

    // 更新省份数据
    data.value.province = generateProvinceData()

    console.log('useElectricityData - 数据更新完成')
  }

  // 自动刷新数据（可选功能）
  const startAutoRefresh = (intervalMs = 30000) => {
    if (refreshInterval.value) {
      clearInterval(refreshInterval.value)
    }

    refreshInterval.value = setInterval(() => {
      fetchData()
    }, intervalMs)
  }

  const stopAutoRefresh = () => {
    if (refreshInterval.value) {
      clearInterval(refreshInterval.value)
      refreshInterval.value = null
    }
  }

  // 组件卸载时清除定时器
  onUnmounted(() => {
    stopAutoRefresh()
  })

  return {
    data,
    loading,
    fetchData,
    refreshData,
    testDataUpdate,
    startAutoRefresh,
    stopAutoRefresh
  }
}
