<template>
  <div class="metric-card-container">
    <div class="metric-grid">
      <!-- 总用电量 -->
      <div class="metric-item">
        <div class="metric-label">总用电量</div>
        <div class="metric-value" :class="{ 'updated': updated }">
          {{ formatNumber(metrics.totalUsage) }}
          <span class="unit">kWh</span>
        </div>
        <div class="metric-trend" :class="metrics.usageTrend">
          <el-icon v-if="metrics.usageTrend === 'up'"><ArrowUp /></el-icon>
          <el-icon v-else><ArrowDown /></el-icon>
          <span>{{ Math.abs(metrics.trendValue) }}%</span>
        </div>
      </div>

      <!-- 峰值用电量 -->
      <div class="metric-item">
        <div class="metric-label">峰值用电量</div>
        <div class="metric-value" :class="{ 'updated': updated }">
          {{ formatNumber(metrics.peakUsage) }}
          <span class="unit">kWh</span>
        </div>
        <div class="metric-trend neutral">
          <el-icon><Minus /></el-icon>
          <span>--</span>
        </div>
      </div>

      <!-- 平均用电量 -->
      <div class="metric-item">
        <div class="metric-label">平均用电量</div>
        <div class="metric-value" :class="{ 'updated': updated }">
          {{ formatNumber(metrics.avgUsage) }}
          <span class="unit">kWh</span>
        </div>
        <div class="metric-trend neutral">
          <el-icon><Minus /></el-icon>
          <span>--</span>
        </div>
      </div>

      <!-- 用电趋势 -->
      <div class="metric-item">
        <div class="metric-label">用电趋势</div>
        <div class="metric-value trend-indicator" :class="metrics.usageTrend">
          {{ metrics.usageTrend === 'up' ? '上升' : '下降' }}
        </div>
        <div class="metric-trend" :class="metrics.usageTrend">
          <el-icon v-if="metrics.usageTrend === 'up'"><ArrowUp /></el-icon>
          <el-icon v-else><ArrowDown /></el-icon>
          <span>{{ metrics.trendValue }}%</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { ArrowUp, ArrowDown, Minus } from '@element-plus/icons-vue'
import { useElectricityData } from '../hooks/useElectricityData'

// 使用自定义 Hook 获取数据
const { data } = useElectricityData()
const updated = ref(false)

// 计算属性，获取指标数据
const metrics = computed(() => data.value.metrics || {
  totalUsage: 0,
  peakUsage: 0,
  avgUsage: 0,
  usageTrend: 'up',
  trendValue: 0
})

// 格式化数字（添加千位分隔符）
const formatNumber = (num) => {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}

// 监听数据变化，触发更新动画
watch(metrics, () => {
  updated.value = true

  // 1秒后移除更新状态
  setTimeout(() => {
    updated.value = false
  }, 1000)
}, { deep: true })
</script>

<style scoped>
.metric-card-container {
  width: 100%;
}

.metric-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
}

.metric-item {
  display: flex;
  flex-direction: column;
  padding: 20px;
  background-color: #fafafa;
  border-radius: 8px;
  border-left: 4px solid #409eff;
  transition: all 0.3s ease;
}

.metric-item:hover {
  background-color: #f5f5f5;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  transform: translateY(-2px);
}

.metric-label {
  font-size: 14px;
  color: #909399;
  margin-bottom: 10px;
  font-weight: 400;
}

.metric-value {
  font-size: 28px;
  font-weight: 700;
  color: #303133;
  margin-bottom: 8px;
  line-height: 1;
  transition: all 0.3s ease;
}

.metric-value.updated {
  animation: metric-update 1s ease;
}

@keyframes metric-update {
  0% {
    color: #303133;
    transform: scale(1);
  }
  50% {
    color: #409eff;
    transform: scale(1.1);
  }
  100% {
    color: #303133;
    transform: scale(1);
  }
}

.metric-value.trend-indicator {
  font-size: 20px;
  color: #409eff;
}

.metric-value.trend-indicator.up {
  color: #f56c6c;
}

.metric-value.trend-indicator.down {
  color: #67c23a;
}

.unit {
  font-size: 16px;
  color: #909399;
  margin-left: 4px;
  font-weight: 400;
}

.metric-trend {
  display: flex;
  align-items: center;
  font-size: 12px;
  font-weight: 500;
  transition: all 0.3s ease;
}

.metric-trend .el-icon {
  font-size: 14px;
  margin-right: 2px;
}

.metric-trend.up {
  color: #f56c6c;
}

.metric-trend.down {
  color: #67c23a;
}

.metric-trend.neutral {
  color: #909399;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .metric-grid {
    grid-template-columns: 1fr;
    gap: 15px;
  }

  .metric-item {
    padding: 15px;
  }

  .metric-value {
    font-size: 24px;
  }

  .metric-value.trend-indicator {
    font-size: 18px;
  }
}
</style>
