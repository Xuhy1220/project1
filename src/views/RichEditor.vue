<template>
  <div class="rich-editor-container">
    <el-card class="editor-card" shadow="hover">
      <template #header>
        <div class="card-header">
          <h2>增强型富文本编辑器</h2>
          <div class="header-actions">
            <el-button @click="exportContent('text')" size="small" :disabled="!hasContent">
              <el-icon><DocumentCopy /></el-icon>
              导出文本
            </el-button>
            <el-button @click="exportContent('html')" size="small" :disabled="!hasContent">
              <el-icon><Document /></el-icon>
              导出HTML
            </el-button>
            <el-button @click="clearDraft" size="small" type="danger" :disabled="!hasContent">
              <el-icon><Delete /></el-icon>
              清空草稿
            </el-button>
          </div>
        </div>
      </template>

      <!-- 工具栏 -->
      <EditorToolbar
        :quill="quillInstance"
        @image-upload="handleImageUpload"
        @code-block="handleCodeBlock"
        @fullscreen="toggleFullscreen"
      />

      <!-- 编辑器容器 -->
      <div
        ref="editorRef"
        class="editor-wrapper"
        :class="{ 'fullscreen': isFullscreen }"
      ></div>

      <!-- 状态信息 -->
      <div class="editor-status">
        <span v-if="lastSavedTime" class="save-status">
          <el-icon size="12"><Check /></el-icon>
          上次保存: {{ lastSavedTime }}
        </span>
        <span class="word-count">
          字数: {{ wordCount }}
        </span>
      </div>
    </el-card>
  </div>

  <!-- 图片上传对话框 -->
  <el-dialog
    v-model="showImageDialog"
    title="上传图片"
    width="500px"
    @close="clearImageUpload"
  >
    <ImageUpload
      @images-selected="handleImagesSelected"
      @image-removed="handleImageRemoved"
      @image-replaced="handleImageReplaced"
      :images="selectedImages"
    />
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="showImageDialog = false">取消</el-button>
        <el-button type="primary" @click="insertImagesToEditor" :disabled="selectedImages.length === 0">
          插入图片
        </el-button>
      </span>
    </template>
  </el-dialog>

  <!-- 代码块对话框 -->
  <el-dialog
    v-model="showCodeDialog"
    title="插入代码块"
    width="600px"
  >
    <CodeBlockEditor
      @code-insert="handleCodeInsert"
    />
  </el-dialog>

  <!-- 图片预览对话框 -->
  <el-image-viewer
    v-if="showImageViewer"
    :url-list="imageViewerUrls"
    :initial-index="imageViewerIndex"
    @close="showImageViewer = false"
  />
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, computed } from 'vue'
import Quill from 'quill'
import 'quill/dist/quill.snow.css'
import { useEditor } from '../hooks/useEditor'
import { useAutoSave } from '../hooks/useAutoSave'
import EditorToolbar from '../components/EditorToolbar.vue'
import ImageUpload from '../components/ImageUpload.vue'
import CodeBlockEditor from '../components/CodeBlockEditor.vue'
import { DocumentCopy, Document, Delete, Check } from '@element-plus/icons-vue'

const editorRef = ref(null)
const quillInstance = ref(null)
const isFullscreen = ref(false)
const showImageDialog = ref(false)
const showCodeDialog = ref(false)
const showImageViewer = ref(false)
const imageViewerUrls = ref([])
const imageViewerIndex = ref(0)
const selectedImages = ref([])

// 自定义 Hooks
const {
  initializeEditor,
  getContent,
  setContent,
  clearContent,
  wordCount,
  hasContent
} = useEditor(editorRef, quillInstance)

const {
  lastSavedTime,
  saveDraft,
  loadDraft,
  clearAutoSave
} = useAutoSave('rich-editor-draft', 30000, getContent, setContent)

// 初始化编辑器
onMounted(async () => {
  await initializeEditor()

  // 加载草稿
  const draftLoaded = await loadDraft()
  if (draftLoaded) {
    ElMessage.success('草稿已恢复')
  }

  // 监听内容变化，自动保存
  quillInstance.value.on('text-change', () => {
    saveDraft()
  })

  // 监听全屏快捷键
  document.addEventListener('keydown', handleKeyDown)
})

onBeforeUnmount(() => {
  document.removeEventListener('keydown', handleKeyDown)
  clearAutoSave()
})

// 处理键盘事件
const handleKeyDown = (event) => {
  // ESC 退出全屏
  if (event.key === 'Escape' && isFullscreen.value) {
    toggleFullscreen()
  }
}

// 图片上传处理
const handleImageUpload = () => {
  showImageDialog.value = true
}

// 代码块处理
const handleCodeBlock = () => {
  showCodeDialog.value = true
}

// 全屏切换
const toggleFullscreen = () => {
  isFullscreen.value = !isFullscreen.value

  if (isFullscreen.value) {
    document.body.style.overflow = 'hidden'
  } else {
    document.body.style.overflow = ''
  }
}

// 处理图片选择
const handleImagesSelected = (images) => {
  selectedImages.value = [...selectedImages.value, ...images]
}

// 处理图片移除
const handleImageRemoved = (index) => {
  selectedImages.value.splice(index, 1)
}

// 处理图片替换
const handleImageReplaced = ({ index, image }) => {
  selectedImages.value[index] = image
}

// 插入图片到编辑器
const insertImagesToEditor = () => {
  selectedImages.value.forEach(image => {
    const range = quillInstance.value.getSelection()
    if (range) {
      const delta = quillInstance.value.insertEmbed(
        range.index,
        'image',
        image.dataUrl
      )
      quillInstance.value.setSelection(range.index + 1)
    }
  })

  selectedImages.value = []
  showImageDialog.value = false
  ElMessage.success('图片插入成功')
}

// 清空图片上传
const clearImageUpload = () => {
  selectedImages.value = []
}

// 处理代码插入
const handleCodeInsert = (codeData) => {
  const range = quillInstance.value.getSelection()
  if (range) {
    // 创建代码块内容
    const codeBlock = {
      type: 'code-block',
      language: codeData.language,
      code: codeData.code
    }

    // 插入代码块
    quillInstance.value.insertText(range.index, `\n${codeData.code}\n`, 'code-block')
    quillInstance.value.setSelection(range.index + codeData.code.length + 2)
  }

  showCodeDialog.value = false
  ElMessage.success('代码块插入成功')
}

// 导出内容
const exportContent = (type) => {
  const content = getContent(type)

  if (!content) {
    ElMessage.warning('没有内容可导出')
    return
  }

  // 创建下载链接
  const blob = new Blob([content], {
    type: type === 'html' ? 'text/html' : 'text/plain'
  })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `document.${type === 'html' ? 'html' : 'txt'}`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)

  ElMessage.success(`内容已导出为${type === 'html' ? 'HTML' : '文本'}文件`)
}

// 清空草稿
const clearDraft = () => {
  ElMessageBox.confirm(
    '确定要清空所有内容吗？此操作不可恢复。',
    '确认清空',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    clearContent()
    clearAutoSave()
    ElMessage.success('草稿已清空')
  }).catch(() => {
    ElMessage.info('已取消清空操作')
  })
}
</script>

<style scoped>
.rich-editor-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.editor-card {
  border-radius: 12px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
}

.card-header h2 {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
}

.header-actions {
  display: flex;
  gap: 8px;
}

.editor-wrapper {
  margin: 16px 0;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  min-height: 400px;
  transition: all 0.3s ease;
}

.editor-wrapper.fullscreen {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 9999;
  margin: 0;
  border: none;
  border-radius: 0;
  min-height: 100vh;
  background: white;
}

.editor-status {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-top: 1px solid #f0f0f0;
  font-size: 14px;
  color: #606266;
}

.save-status {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #67c23a;
}

.word-count {
  color: #909399;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}
</style>

<style>
/* Quill 编辑器自定义样式 */
.ql-container {
  font-size: 16px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}

.ql-editor {
  min-height: 400px;
  padding: 20px;
}

.ql-editor.ql-blank::before {
  color: #bbb;
  font-style: normal;
}

/* 图片居中样式 */
.ql-editor img {
  display: block;
  margin: 0 auto;
  max-width: 100%;
  height: auto;
}

/* 代码块样式 */
.ql-editor pre.ql-syntax {
  background-color: #23241f;
  color: #f8f8f2;
  overflow: visible;
  padding: 16px;
  border-radius: 8px;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', 'Consolas', 'source-code-pro', monospace;
  font-size: 14px;
  line-height: 1.6;
}

.ql-editor pre.ql-syntax::before {
  content: attr(data-language);
  display: block;
  margin-bottom: 12px;
  font-weight: 600;
  color: #66d9ef;
}

/* 全屏模式下的工具栏调整 */
.editor-wrapper.fullscreen .ql-toolbar {
  position: sticky;
  top: 0;
  z-index: 10000;
  background: white;
  border-bottom: 1px solid #e4e7ed;
}
</style>