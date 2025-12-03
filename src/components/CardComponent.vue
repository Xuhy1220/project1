<template>
  <div
    class="card-container"
    :class="{
      'collapsed': card.collapsed,
      'dragging': dragging,
      'drag-over': dragOver,
      'updated': updated
    }"
    :style="{ width: card.width }"
    @click="handleClick"
    @dblclick="handleDoubleClick"
  >
    <!-- 卡片头部 -->
    <div class="card-header">
      <div class="card-title">
        <el-icon :class="{ 'drag-handle': true }">
          <Menu />
        </el-icon>
        <span>{{ card.title }}</span>
      </div>
      <div class="card-actions">
        <!-- 刷新按钮 -->
        <el-button
          size="small"
          @click.stop="handleRefresh"
          title="刷新卡片数据"
        >
          <el-icon><Refresh /></el-icon>
        </el-button>

        <!-- 折叠/展开按钮 -->
        <el-button
          size="small"
          @click.stop="handleToggleCollapse"
          title="折叠/展开卡片"
        >
          折叠/展开
        </el-button>

        <!-- 更多操作按钮 -->
        <el-dropdown @command="handleDropdownCommand">
          <el-button size="small" title="更多操作">
            <el-icon><More /></el-icon>
          </el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="export">导出数据</el-dropdown-item>
              <el-dropdown-item command="settings">卡片设置</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </div>

    <!-- 卡片内容区域（确保能正确渲染） -->
    <div v-if="!isCollapsed" class="card-content">
      <!-- 根据卡片类型渲染不同的内容组件 -->
      <div v-if="card.type === 'metric'">
        <MetricCard />
      </div>
      <div v-else-if="card.type === 'trend'">
        <TrendCard />
      </div>
      <div v-else-if="card.type === 'province'">
        <ProvinceCard />
      </div>
      <div v-else>
        <div style="padding: 20px; text-align: center; color: #999;">
          未知卡片类型: {{ card.type }}
        </div>
      </div>
    </div>

    <!-- 卡片折叠状态的提示 -->
    <div v-if="isCollapsed" class="card-collapsed-hint">
      <el-icon><Document /></el-icon>
      <span>卡片已折叠，点击展开</span>
    </div>

    <!-- 卡片加载状态（骨架屏） -->
    <div v-if="loading" class="card-loading">
      <SkeletonComponent />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Menu,
  Refresh,

  More,
  Document,
  Download,
  Setting
} from '@element-plus/icons-vue'
import MetricCard from './MetricCard.vue'
import TrendCard from './TrendCard.vue'
import ProvinceCard from './ProvinceCard.vue'
import SkeletonComponent from './SkeletonComponent.vue'
import { useElectricityData } from '../hooks/useElectricityData'

// Props
const props = defineProps({
  card: {
    type: Object,
    required: true,
    default: () => ({})
  }
})

// 调试信息
console.log('CardComponent - 渲染卡片:', props.card)
console.log('CardComponent - 卡片类型:', props.card.type)

// 确保卡片默认是展开状态
const isCollapsed = ref(props.card.collapsed || false)

// 处理折叠/展开
const handleToggleCollapseLocal = () => {
  isCollapsed.value = !isCollapsed.value
  emit('toggle-collapse', props.card.id)
}

// Emits
const emit = defineEmits(['toggle-collapse', 'update', 'refresh'])

// 响应式数据
const { data, loading, refreshData } = useElectricityData()
const dragging = ref(false)
const dragOver = ref(false)
const updated = ref(false)
const cardLoading = ref(false)

// 处理卡片点击
const handleClick = () => {
  // 如果卡片是折叠状态，点击会展开
  if (props.card.collapsed) {
    handleToggleCollapse()
  }
}

// 处理卡片双击
const handleDoubleClick = () => {
  // 双击卡片可以快速折叠/展开
  handleToggleCollapse()
}

// 处理卡片折叠/展开
const handleToggleCollapse = () => {
  emit('toggle-collapse', props.card.id)
}

// 处理卡片刷新
const handleRefresh = async () => {
  cardLoading.value = true
  emit('refresh', props.card.id)

  try {
    // 模拟刷新数据
    await new Promise(resolve => setTimeout(resolve, 1000))
    updated.value = true

    // 1秒后移除更新状态
    setTimeout(() => {
      updated.value = false
    }, 1000)

    ElMessage.success(`${props.card.title} 数据已刷新`)
  } catch (error) {
    ElMessage.error(`刷新 ${props.card.title} 数据失败`)
  } finally {
    cardLoading.value = false
  }
}

// 处理下拉菜单命令
const handleDropdownCommand = (command) => {
  switch (command) {
    case 'export':
      handleExportData()
      break
    case 'settings':
      handleCardSettings()
      break
    default:
      break
  }
}

// 处理数据导出
const handleExportData = () => {
  // 模拟导出数据
  ElMessageBox.confirm(
    `确定要导出 ${props.card.title} 的数据吗？`,
    '导出数据',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'info'
    }
  ).then(() => {
    // 模拟导出过程
    setTimeout(() => {
      ElMessage.success(`${props.card.title} 数据已导出`)
    }, 1500)
  }).catch(() => {
    ElMessage.info('已取消导出')
  })
}

// 处理卡片设置
const handleCardSettings = () => {
  ElMessageBox.alert(
    `这是 ${props.card.title} 的设置面板，您可以在这里调整卡片的显示样式、数据刷新频率等。`,
    '卡片设置',
    {
      confirmButtonText: '确定',
      type: 'info'
    }
  )
}

// 监听数据变化，更新卡片状态
watch(data, () => {
  updated.value = true

  // 1秒后移除更新状态
  setTimeout(() => {
    updated.value = false
  }, 1000)
}, { deep: true })
</script>

<style scoped>
.card-container {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  margin-bottom: 20px;
  transition: all 0.3s ease;
  overflow: hidden;
}

/* 卡片悬停效果 */
.card-container:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

/* 卡片拖拽状态 */
.card-container.dragging {
  opacity: 0.5;
  transform: rotate(2deg);
}

/* 卡片拖拽目标状态 */
.card-container.drag-over {
  border: 2px dashed #409eff;
  background-color: #f0f9ff;
}

/* 卡片更新状态 */
.card-container.updated {
  animation: card-update 1s ease;
}

@keyframes card-update {
  0% {
    background-color: white;
  }
  50% {
    background-color: #f0f9ff;
  }
  100% {
    background-color: white;
  }
}

/* 卡片头部 */
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px;
  border-bottom: 1px solid #f0f0f0;
  background-color: #fafafa;
  cursor: move;
}

.card-header:hover {
  background-color: #f5f5f5;
}

.card-title {
  display: flex;
  align-items: center;
  font-size: 16px;
  font-weight: 500;
  color: #303133;
}

.drag-handle {
  margin-right: 8px;
  cursor: grab;
  color: #909399;
  transition: color 0.3s ease;
}

.drag-handle:hover {
  color: #409eff;
}

.drag-handle:active {
  cursor: grabbing;
}

.card-actions {
  display: flex;
  align-items: center;
  gap: 5px;
}

/* 卡片内容区域 */
.card-content {
  padding: 20px;
  min-height: 200px;
}

/* 卡片折叠状态 */
.card-container.collapsed .card-content {
  display: none;
}

.card-collapsed-hint {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 30px;
  color: #909399;
  font-size: 14px;
}

.card-collapsed-hint .el-icon {
  margin-right: 8px;
  font-size: 18px;
}

/* 卡片加载状态 */
.card-loading {
  padding: 20px;
}

/* 卡片内容过渡动画 */
.card-content-enter-active,
.card-content-leave-active {
  transition: all 0.3s ease;
}

.card-content-enter-from,
.card-content-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .card-container {
    width: 100% !important;
  }

  .card-header {
    padding: 10px;
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }

  .card-content {
    padding: 15px;
  }

  .card-collapsed-hint {
    padding: 20px;
  }
}
</style>
