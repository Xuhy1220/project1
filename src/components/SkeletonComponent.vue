<template>
  <div class="skeleton-container">
    <slot>
      <!-- 默认骨架屏结构 -->
      <div class="skeleton-content">
        <div class="skeleton-header">
          <div class="skeleton-title"></div>
          <div class="skeleton-actions">
            <div class="skeleton-action-item"></div>
            <div class="skeleton-action-item"></div>
            <div class="skeleton-action-item"></div>
          </div>
        </div>
        <div class="skeleton-body">
          <div class="skeleton-rows">
            <div class="skeleton-row"></div>
            <div class="skeleton-row"></div>
            <div class="skeleton-row"></div>
            <div class="skeleton-row"></div>
            <div class="skeleton-row"></div>
          </div>
        </div>
      </div>
    </slot>
  </div>
</template>

<script setup>
// 骨架屏组件，用于显示加载状态
// 可以通过 slot 自定义骨架屏结构
</script>

<style scoped>
.skeleton-container {
  width: 100%;
  height: 100%;
  min-height: 200px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.skeleton-content {
  width: 100%;
  height: 100%;
  padding: 20px;
  box-sizing: border-box;
}

.skeleton-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.skeleton-title {
  width: 150px;
  height: 24px;
  background-color: #f2f2f2;
  border-radius: 4px;
  animation: skeleton-loading 1.5s infinite;
}

.skeleton-actions {
  display: flex;
  gap: 8px;
}

.skeleton-action-item {
  width: 36px;
  height: 32px;
  background-color: #f2f2f2;
  border-radius: 4px;
  animation: skeleton-loading 1.5s infinite 0.2s;
}

.skeleton-body {
  width: 100%;
  height: calc(100% - 64px);
}

.skeleton-rows {
  display: flex;
  flex-direction: column;
  gap: 12px;
  height: 100%;
  justify-content: center;
}

.skeleton-row {
  height: 16px;
  background-color: #f2f2f2;
  border-radius: 4px;
  animation: skeleton-loading 1.5s infinite 0.4s;
}

.skeleton-row:nth-child(1) {
  width: 90%;
}

.skeleton-row:nth-child(2) {
  width: 85%;
}

.skeleton-row:nth-child(3) {
  width: 95%;
}

.skeleton-row:nth-child(4) {
  width: 88%;
}

.skeleton-row:nth-child(5) {
  width: 92%;
}

/* 骨架屏动画 */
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

/* 响应式设计 */
@media (max-width: 768px) {
  .skeleton-content {
    padding: 15px;
  }

  .skeleton-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 15px;
  }

  .skeleton-actions {
    width: 100%;
    justify-content: flex-end;
  }

  .skeleton-body {
    height: calc(100% - 100px);
  }
}

@media (max-width: 576px) {
  .skeleton-content {
    padding: 10px;
  }

  .skeleton-title {
    width: 120px;
  }

  .skeleton-actions {
    justify-content: space-between;
  }

  .skeleton-action-item {
    width: 32px;
    height: 28px;
  }
}
</style>
