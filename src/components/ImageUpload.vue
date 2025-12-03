<template>
  <div class="image-upload-container">
    <!-- 上传区域 -->
    <div
      class="upload-area"
      @click="triggerFileInput"
      @drop="handleDrop"
      @dragover="handleDragOver"
      @dragleave="handleDragLeave"
      :class="{ 'dragover': isDragOver }"
    >
      <el-icon class="upload-icon"><Plus /></el-icon>
      <p class="upload-text">点击选择图片或拖拽到此处</p>
      <p class="upload-hint">支持 JPG、PNG、WebP 格式，单张图片不超过 5MB</p>
      <input
        ref="fileInputRef"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        @change="handleFileSelect"
        style="display: none;"
      >
    </div>

    <!-- 图片预览列表 -->
    <div v-if="images.length > 0" class="image-preview-list">
      <VueDraggableNext
        v-model="localImages"
        @start="drag = true"
        @end="drag = false; handleImagesReordered()"
        item-key="id"
        class="image-grid"
      >
        <template #item="{ element, index }">
          <div class="image-item" :key="element.id">
            <div class="image-wrapper">
              <img :src="element.dataUrl" :alt="element.name" class="preview-image" @click="handleImageClick(element, index)">
              <div class="image-overlay">
                <el-button
                  size="small"
                  icon="View"
                  @click.stop="handleImageClick(element, index)"
                  title="预览图片"
                >
                </el-button>
                <el-button
                  size="small"
                  icon="Edit"
                  @click.stop="handleReplaceImage(index)"
                  title="替换图片"
                >
                </el-button>
                <el-button
                  size="small"
                  icon="Delete"
                  type="danger"
                  @click.stop="handleRemoveImage(index)"
                  title="删除图片"
                >
                </el-button>
              </div>
            </div>
            <div class="image-info">
              <span class="image-name">{{ element.name }}</span>
              <span class="image-size">{{ formatFileSize(element.size) }}</span>
            </div>
            <div class="drag-handle">
              <el-icon><CaretRight /></el-icon>
            </div>
          </div>
        </template>
      </VueDraggableNext>
    </div>
  </div>

  <!-- 图片预览对话框 -->
  <el-dialog
    v-model="showPreviewDialog"
    title="图片预览"
    width="90vw"
    :fullscreen="isPreviewFullscreen"
  >
    <div class="preview-dialog-content">
      <img
        :src="currentPreviewImage"
        :alt="currentPreviewImageName"
        class="full-preview-image"
      >
      <div class="preview-info">
        <span class="preview-name">{{ currentPreviewImageName }}</span>
        <span class="preview-size">{{ currentPreviewImageSize }}</span>
      </div>
    </div>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="showPreviewDialog = false">关闭</el-button>
        <el-button @click="togglePreviewFullscreen">{{ isPreviewFullscreen ? '退出全屏' : '全屏预览' }}</el-button>
      </span>
    </template>
  </el-dialog>

  <!-- 替换图片的隐藏input -->
  <input
    ref="replaceFileInputRef"
    type="file"
    accept="image/jpeg,image/png,image/webp"
    @change="handleReplaceFileSelect"
    style="display: none;"
  >
</template>

<script setup>
import { ref, watch, computed } from 'vue'
import { VueDraggableNext } from 'vue-draggable-next'
import { ElMessage } from 'element-plus'
import { Plus, CaretRight } from '@element-plus/icons-vue'

const props = defineProps({
  images: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['images-selected', 'image-removed', 'image-replaced'])

const fileInputRef = ref(null)
const replaceFileInputRef = ref(null)
const isDragOver = ref(false)
const drag = ref(false)
const localImages = ref([])
const showPreviewDialog = ref(false)
const currentPreviewImage = ref('')
const currentPreviewImageName = ref('')
const currentPreviewImageSize = ref('')
const isPreviewFullscreen = ref(false)
const replaceImageIndex = ref(null)

// 监听 props.images 变化
watch(() => props.images, (newImages) => {
  localImages.value = newImages.map(img => ({
    ...img,
    id: img.id || `image-${Date.now()}-${Math.random()}`
  }))
}, { immediate: true, deep: true })

// 触发文件选择
const triggerFileInput = () => {
  if (fileInputRef.value) {
    fileInputRef.value.click()
  }
}

// 处理文件选择
const handleFileSelect = (event) => {
  const files = event.target.files
  if (files.length === 0) return

  processFiles(files)

  // 清空input值，允许重复选择同一文件
  event.target.value = ''
}

// 处理拖拽文件
const handleDrop = (event) => {
  event.preventDefault()
  isDragOver.value = false

  const files = event.dataTransfer.files
  if (files.length === 0) return

  // 过滤非图片文件
  const imageFiles = Array.from(files).filter(file => file.type.startsWith('image/'))
  if (imageFiles.length === 0) {
    ElMessage.warning('请选择图片文件')
    return
  }

  processFiles(imageFiles)
}

// 处理拖拽进入
const handleDragOver = (event) => {
  event.preventDefault()
  isDragOver.value = true
}

// 处理拖拽离开
const handleDragLeave = () => {
  isDragOver.value = false
}

// 处理图片点击（预览）
const handleImageClick = (image, index) => {
  currentPreviewImage.value = image.dataUrl
  currentPreviewImageName.value = image.name
  currentPreviewImageSize.value = formatFileSize(image.size)
  showPreviewDialog.value = true
}

// 处理替换图片
const handleReplaceImage = (index) => {
  replaceImageIndex.value = index
  if (replaceFileInputRef.value) {
    replaceFileInputRef.value.click()
  }
}

// 处理替换文件选择
const handleReplaceFileSelect = (event) => {
  const file = event.target.files[0]
  if (!file) return

  if (!validateFile(file)) return

  // 读取文件并替换
  const reader = new FileReader()
  reader.onload = (e) => {
    const newImage = {
      id: `image-${Date.now()}-${Math.random()}`,
      name: file.name,
      size: file.size,
      dataUrl: e.target.result,
      file: file
    }

    // 更新本地图片
    localImages.value[replaceImageIndex.value] = newImage

    // 通知父组件
    emit('image-replaced', {
      index: replaceImageIndex.value,
      image: newImage
    })

    ElMessage.success('图片替换成功')
  }

  reader.onerror = () => {
    ElMessage.error('图片读取失败')
  }

  reader.readAsDataURL(file)

  // 清空input值
  event.target.value = ''
  replaceImageIndex.value = null
}

// 处理删除图片
const handleRemoveImage = (index) => {
  const removedImage = localImages.value[index]
  localImages.value.splice(index, 1)
  emit('image-removed', index)
  ElMessage.success('图片删除成功')
}

// 处理图片重新排序
const handleImagesReordered = () => {
  if (!drag.value) return

  // 通知父组件图片顺序已更改
  emit('images-selected', localImages.value)
  ElMessage.success('图片顺序已更新')
}

// 切换预览全屏模式
const togglePreviewFullscreen = () => {
  isPreviewFullscreen.value = !isPreviewFullscreen.value
}

// 验证文件
const validateFile = (file) => {
  // 验证文件类型
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']
  if (!allowedTypes.includes(file.type)) {
    ElMessage.error('请选择 JPG、PNG 或 WebP 格式的图片')
    return false
  }

  // 验证文件大小（5MB）
  const maxSize = 5 * 1024 * 1024
  if (file.size > maxSize) {
    ElMessage.error('图片大小不能超过 5MB')
    return false
  }

  return true
}

// 处理文件
const processFiles = (files) => {
  const validFiles = []
  const invalidFiles = []

  // 验证并过滤文件
  Array.from(files).forEach(file => {
    if (validateFile(file)) {
      validFiles.push(file)
    } else {
      invalidFiles.push(file.name)
    }
  })

  if (invalidFiles.length > 0) {
    ElMessage.warning(`以下文件不符合要求已被过滤: ${invalidFiles.join(', ')}`)
  }

  if (validFiles.length === 0) {
    return
  }

  // 读取并处理有效文件
  const newImages = []

  validFiles.forEach(file => {
    const reader = new FileReader()

    reader.onload = (e) => {
      const imageData = {
        id: `image-${Date.now()}-${Math.random()}`,
        name: file.name,
        size: file.size,
        dataUrl: e.target.result,
        file: file
      }

      newImages.push(imageData)

      // 当所有文件都读取完成后
      if (newImages.length === validFiles.length) {
        // 添加到本地图片列表
        localImages.value = [...localImages.value, ...newImages]

        // 通知父组件
        emit('images-selected', newImages)

        ElMessage.success(`成功上传 ${validFiles.length} 张图片`)
      }
    }

    reader.onerror = () => {
      ElMessage.error(`图片 ${file.name} 读取失败`)
    }

    reader.readAsDataURL(file)
  })
}

// 格式化文件大小
const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes'

  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))

  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}
</script>

<style scoped>
.image-upload-container {
  width: 100%;
}

/* 上传区域样式 */
.upload-area {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  border: 2px dashed #dcdfe6;
  border-radius: 8px;
  background: #fafafa;
  cursor: pointer;
  transition: all 0.3s;
  margin-bottom: 20px;
}

.upload-area:hover {
  border-color: #409eff;
  background: #f0f9ff;
}

.upload-area.dragover {
  border-color: #67c23a;
  background: #f0f9ff;
}

.upload-icon {
  font-size: 48px;
  color: #dcdfe6;
  margin-bottom: 16px;
  transition: color 0.3s;
}

.upload-area:hover .upload-icon,
.upload-area.dragover .upload-icon {
  color: #409eff;
}

.upload-text {
  font-size: 16px;
  color: #606266;
  margin-bottom: 8px;
  font-weight: 500;
}

.upload-hint {
  font-size: 13px;
  color: #909399;
  text-align: center;
  line-height: 1.4;
}

/* 图片预览列表样式 */
.image-preview-list {
  margin-top: 20px;
}

.image-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 16px;
}

.image-item {
  position: relative;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  overflow: hidden;
  background: #fff;
  transition: all 0.3s;
  cursor: move;
}

.image-item:hover {
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.image-wrapper {
  position: relative;
  width: 100%;
  padding-top: 100%; /* 1:1 比例 */
  background: #f5f7fa;
}

.preview-image {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: all 0.3s;
}

.image-item:hover .preview-image {
  transform: scale(1.1);
}

.image-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  opacity: 0;
  transition: opacity 0.3s;
}

.image-item:hover .image-overlay {
  opacity: 1;
}

.image-overlay :deep(.el-button) {
  background: rgba(255, 255, 255, 0.2);
  border: none;
  color: white;
  backdrop-filter: blur(10px);
  transition: all 0.3s;
}

.image-overlay :deep(.el-button:hover) {
  background: rgba(255, 255, 255, 0.3);
  color: white;
}

.image-info {
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.image-name {
  font-size: 13px;
  color: #606266;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.image-size {
  font-size: 12px;
  color: #909399;
}

.drag-handle {
  position: absolute;
  top: 8px;
  right: 8px;
  width: 24px;
  height: 24px;
  background: rgba(0, 0, 0, 0.5);
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  opacity: 0;
  transition: opacity 0.3s;
  cursor: grab;
}

.image-item:hover .drag-handle {
  opacity: 1;
}

.drag-handle:active {
  cursor: grabbing;
}

/* 图片预览对话框样式 */
.preview-dialog-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px;
}

.full-preview-image {
  max-width: 100%;
  max-height: 70vh;
  object-fit: contain;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.preview-info {
  margin-top: 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.preview-name {
  font-size: 14px;
  color: #606266;
  font-weight: 500;
}

.preview-size {
  font-size: 12px;
  color: #909399;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .image-grid {
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
    gap: 12px;
  }

  .upload-area {
    padding: 30px 15px;
  }

  .upload-icon {
    font-size: 36px;
  }

  .upload-text {
    font-size: 14px;
  }

  .upload-hint {
    font-size: 12px;
  }
}
</style>