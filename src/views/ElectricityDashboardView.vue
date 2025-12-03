<template>
  <div class="dashboard-container">
    <!-- 页面标题和控制区 -->
    <div class="dashboard-header">
      <h1>省级用电量数据看板</h1>
      <div class="control-panel">
        <!-- 维度切换 -->
        <el-radio-group v-model="selectedDimension" size="small" @change="handleDimensionChange">
          <el-radio-button label="day">日数据</el-radio-button>
          <el-radio-button label="week">周数据</el-radio-button>
          <el-radio-button label="month">月数据</el-radio-button>
        </el-radio-group>

        <!-- 布局切换 -->
        <el-select v-model="selectedLayout" size="small" @change="handleLayoutChange" style="margin-left: 10px;">
          <el-option label="布局一" value="layout1"></el-option>
          <el-option label="布局二" value="layout2"></el-option>
          <el-option label="布局三" value="layout3"></el-option>
        </el-select>

        <!-- 刷新按钮 -->
        <el-button size="small" @click="handleRefresh" style="margin-left: 10px;">
          <el-icon><Refresh /></el-icon>
          刷新数据
        </el-button>

        <!-- 测试数据更新按钮 -->
        <el-button size="small" @click="handleTestDataUpdate" style="margin-left: 10px;">
          <el-icon><Refresh /></el-icon>
          测试数据更新
        </el-button>
      </div>
    </div>

    <!-- 骨架屏 -->
    <div v-if="loading" class="skeleton-container">
      <div v-for="i in 6" :key="i" class="skeleton-card">
        <div class="skeleton-header"></div>
        <div class="skeleton-content"></div>
      </div>
    </div>

    <!-- 看板内容区 -->
    <div v-else class="dashboard-content">
      <!-- 简化布局：使用硬编码卡片数据确保显示 -->
      <div class="dashboard-grid">
        <div v-for="element in effectiveCards" :key="element.id" :style="{ width: element.width, marginBottom: '20px' }">
          <!-- 卡片组件 -->
          <CardComponent
            :card="element"
            @toggle-collapse="handleToggleCollapse"
            @update="handleCardUpdate"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Refresh } from '@element-plus/icons-vue'
import { VueDraggableNext as draggable } from 'vue-draggable-next'
import CardComponent from '../components/CardComponent.vue'
import { useElectricityData } from '../hooks/useElectricityData'
import { useLayoutManager } from '../hooks/useLayoutManager'
import { useCardInteractions } from '../hooks/useCardInteractions'

// 使用自定义 Hooks
const { data, loading, fetchData, refreshData, testDataUpdate } = useElectricityData()
const { layouts, selectedLayout, currentCards, handleLayoutChange, toggleCardCollapse } = useLayoutManager(data)
const { handleDragStart, handleDragEnd, handleCardUpdate } = useCardInteractions()

// 测试数据更新功能
const handleTestDataUpdate = () => {
  testDataUpdate()
  ElMessage.success('测试数据更新完成')
}

// 确保使用有效的卡片数据（优先使用硬编码测试数据）
const effectiveCards = ref([
  { id: 'metric-card', type: 'metric', title: '实时用电指标', collapsed: false, width: '100%' },
  { id: 'trend-card', type: 'trend', title: '用电趋势分析', collapsed: false, width: '60%' },
  { id: 'province-card', type: 'province', title: '省份用电占比', collapsed: false, width: '40%' }
])

console.log('ElectricityDashboardView - 使用的卡片数据:', effectiveCards.value)

// 维度管理
const selectedDimension = ref('day')

// 处理维度变化
const handleDimensionChange = (dimension) => {
  fetchData(dimension)
  ElMessage.info(`已切换到${dimension === 'day' ? '日' : dimension === 'week' ? '周' : '月'}数据`)
}

// 处理卡片折叠/展开
const handleToggleCollapse = (cardId) => {
  toggleCardCollapse(cardId)
}

// 处理刷新
const handleRefresh = () => {
  refreshData(selectedDimension.value)
  ElMessage.success('数据已刷新')
}

// 页面挂载时获取初始数据
onMounted(() => {
  fetchData(selectedDimension.value)
})
</script>

<style scoped>
.dashboard-container {
  width: 100%;
  min-height: 100vh;
  background-color: #f5f7fa;
  padding: 20px;
}

.dashboard-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding: 15px;
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.dashboard-header h1 {
  margin: 0;
  font-size: 24px;
  color: #303133;
}

.control-panel {
  display: flex;
  align-items: center;
}

.dashboard-content {
  width: 100%;
}

/* 骨架屏样式 */
.skeleton-container {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 20px;
  width: 100%;
}

.skeleton-card {
  background-color: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.skeleton-header {
  width: 60%;
  height: 24px;
  background-color: #f2f2f2;
  border-radius: 4px;
  margin-bottom: 15px;
  animation: skeleton-loading 1.5s infinite;
}

.skeleton-content {
  width: 100%;
  height: 200px;
  background-color: #f2f2f2;
  border-radius: 4px;
  animation: skeleton-loading 1.5s infinite;
}

@keyframes skeleton-loading {
  0% {
    opacity: 0.5;
  }
  50% {
    opacity: 1;
  }
  100% {
    opacity: 0.5;
  }
}

/* 看板网格布局 */
.dashboard-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  width: 100%;
}

.dashboard-grid > div {
  box-sizing: border-box;
}


/* 响应式设计 */
@media (max-width: 768px) {
  .dashboard-container {
    padding: 10px;
  }

  .dashboard-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 15px;
  }

  .control-panel {
    width: 100%;
    flex-wrap: wrap;
    gap: 10px;
  }

  .control-panel .el-radio-group,
  .control-panel .el-select,
  .control-panel .el-button {
    margin-left: 0 !important;
    width: 100%;
  }

  .skeleton-container {
    grid-template-columns: 1fr;
  }

  .dashboard-grid {
    flex-direction: column;
    gap: 15px;
  }

  .dashboard-grid > div {
    width: 100% !important;
  }
}
</style>
