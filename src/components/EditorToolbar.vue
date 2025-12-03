<template>
  <div class="editor-toolbar">
    <!-- 字体格式 -->
    <div class="toolbar-group">
      <el-dropdown @command="handleFontSize">
        <el-button size="small" :disabled="!quill">
          <el-icon><ZoomIn /></el-icon>
          {{ currentFontSize || '16px' }}
          <el-icon class="el-icon--right"><ArrowDown /></el-icon>
        </el-button>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item command="10px">10px</el-dropdown-item>
            <el-dropdown-item command="12px">12px</el-dropdown-item>
            <el-dropdown-item command="14px">14px</el-dropdown-item>
            <el-dropdown-item command="16px">16px</el-dropdown-item>
            <el-dropdown-item command="18px">18px</el-dropdown-item>
            <el-dropdown-item command="20px">20px</el-dropdown-item>
            <el-dropdown-item command="24px">24px</el-dropdown-item>
            <el-dropdown-item command="28px">28px</el-dropdown-item>
            <el-dropdown-item command="32px">32px</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>

      <el-dropdown @command="handleFontFamily">
        <el-button size="small" :disabled="!quill">
          {{ currentFontFamily || 'Arial' }}
          <el-icon class="el-icon--right"><ArrowDown /></el-icon>
        </el-button>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item command="Arial">Arial</el-dropdown-item>
            <el-dropdown-item command="Helvetica">Helvetica</el-dropdown-item>
            <el-dropdown-item command="Times New Roman">Times New Roman</el-dropdown-item>
            <el-dropdown-item command="Courier New">Courier New</el-dropdown-item>
            <el-dropdown-item command="Verdana">Verdana</el-dropdown-item>
            <el-dropdown-item command="Georgia">Georgia</el-dropdown-item>
            <el-dropdown-item command="Palatino">Palatino</el-dropdown-item>
            <el-dropdown-item command="Garamond">Garamond</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>

    <!-- 文本样式 -->
    <div class="toolbar-group">
      <el-button
        size="small"
        @click="handleFormat('bold')"
        :disabled="!quill"
        :type="isFormatActive('bold') ? 'primary' : 'default'"
      >
        粗体
      </el-button>

      <el-button
        size="small"
        @click="handleFormat('italic')"
        :disabled="!quill"
        :type="isFormatActive('italic') ? 'primary' : 'default'"
      >
        斜体
      </el-button>

      <el-button
        size="small"
        @click="handleFormat('underline')"
        :disabled="!quill"
        :type="isFormatActive('underline') ? 'primary' : 'default'"
      >
        下划线
      </el-button>

      <el-button
        size="small"
        @click="handleFormat('strike')"
        :disabled="!quill"
        :type="isFormatActive('strike') ? 'primary' : 'default'"
      >
        删除线
      </el-button>
    </div>

    <!-- 文本颜色 -->
    <div class="toolbar-group">
      <el-color-picker
        v-model="textColor"
        size="small"
        :disabled="!quill"
        @change="handleTextColor"
        show-alpha
        placeholder="文本颜色"
      />

      <el-color-picker
        v-model="bgColor"
        size="small"
        :disabled="!quill"
        @change="handleBgColor"
        show-alpha
        placeholder="背景颜色"
      />
    </div>

    <!-- 对齐方式 -->
    <div class="toolbar-group">
      <el-button
        size="small"
        @click="handleFormat('align', '')"
        :disabled="!quill"
        :type="isFormatActive('align', '') ? 'primary' : 'default'"
      >
        左对齐
      </el-button>

      <el-button
        size="small"
        @click="handleFormat('align', 'center')"
        :disabled="!quill"
        :type="isFormatActive('align', 'center') ? 'primary' : 'default'"
      >
        居中
      </el-button>

      <el-button
        size="small"
        @click="handleFormat('align', 'right')"
        :disabled="!quill"
        :type="isFormatActive('align', 'right') ? 'primary' : 'default'"
      >
        右对齐
      </el-button>

      <el-button
        size="small"
        @click="handleFormat('align', 'justify')"
        :disabled="!quill"
        :type="isFormatActive('align', 'justify') ? 'primary' : 'default'"
      >
        两端对齐
      </el-button>
    </div>

    <!-- 列表 -->
    <div class="toolbar-group">
      <el-button
        size="small"
        @click="handleFormat('list', 'ordered')"
        :disabled="!quill"
        :type="isFormatActive('list', 'ordered') ? 'primary' : 'default'"
      >
        有序列表
      </el-button>

      <el-button
        size="small"
        @click="handleFormat('list', 'bullet')"
        :disabled="!quill"
        :type="isFormatActive('list', 'bullet') ? 'primary' : 'default'"
      >
        无序列表
      </el-button>
    </div>

    <!-- 缩进 -->
    <div class="toolbar-group">
      <el-button
        size="small"
        @click="handleFormat('indent', '-1')"
        :disabled="!quill"
      >
        <el-icon><Remove /></el-icon>
      </el-button>

      <el-button
        size="small"
        @click="handleFormat('indent', '+1')"
        :disabled="!quill"
      >
        <el-icon><Plus /></el-icon>
      </el-button>
    </div>

    <!-- 链接 -->
    <div class="toolbar-group">
      <el-button size="small" @click="handleInsertLink" :disabled="!quill">
        <el-icon><Link /></el-icon>
        插入链接
      </el-button>
    </div>

    <!-- 图片 -->
    <div class="toolbar-group">
      <el-button size="small" @click="$emit('image-upload')" :disabled="!quill">
        <el-icon><Picture /></el-icon>
        上传图片
      </el-button>
    </div>

    <!-- 代码块 -->
    <div class="toolbar-group">
      <el-button size="small" @click="$emit('code-block')" :disabled="!quill">
        插入代码
      </el-button>
    </div>

    <!-- 其他功能 -->
    <div class="toolbar-group">
      <el-button size="small" @click="handleRemoveFormat" :disabled="!quill">
        <el-icon><Delete /></el-icon>
        清除格式
      </el-button>

      <el-button size="small" @click="$emit('fullscreen')" :disabled="!quill">
        <el-icon><FullScreen /></el-icon>
        全屏
      </el-button>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue'
import {
  ZoomIn,
  ArrowDown,
  Delete,
  FullScreen,
  Plus,
  Remove,
  Link,
  Picture
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const props = defineProps({
  quill: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['image-upload', 'code-block', 'fullscreen'])

const textColor = ref('')
const bgColor = ref('')
const currentFontSize = ref('16px')
const currentFontFamily = ref('Arial')

// 检查格式是否激活
const isFormatActive = (format, value = null) => {
  if (!props.quill) return false

  const range = props.quill.getSelection()
  if (!range) return false

  const formats = props.quill.getFormat(range.index)
  return value === null ? formats[format] : formats[format] === value
}

// 处理格式
const handleFormat = (format, value = null) => {
  if (!props.quill) return

  try {
    const range = props.quill.getSelection()

    // 如果没有选中文本，创建一个空的选区
    if (!range) {
      const length = props.quill.getLength()
      props.quill.setSelection(length, 0)
    }

    // 使用 formatText 方法来设置格式，这是更底层的 API
    if (value === null) {
      // 对于没有值的命令，执行切换操作
      const currentFormat = props.quill.getFormat(range ? range.index : 0)
      const newFormat = !currentFormat[format]

      // 如果有选中文本，只对选中的文本应用格式
      if (range && range.length > 0) {
        props.quill.formatText(range.index, range.length, format, newFormat)
      } else {
        // 如果没有选中文本，设置当前光标位置的格式
        props.quill.format(format, newFormat)
      }
    } else {
      // 对于有值的命令，直接设置格式
      if (range && range.length > 0) {
        props.quill.formatText(range.index, range.length, format, value)
      } else {
        props.quill.format(format, value)
      }
    }

    // 更新当前状态
    updateCurrentState()
  } catch (error) {
    console.error(`处理格式失败: ${format}`, error)
    ElMessage.error(`处理格式失败: ${format}`)
  }
}

// 处理字体大小
const handleFontSize = (size) => {
  currentFontSize.value = size
  handleFormat('size', size)
}

// 处理字体
const handleFontFamily = (family) => {
  currentFontFamily.value = family
  handleFormat('font', family)
}

// 处理文本颜色
const handleTextColor = (color) => {
  handleFormat('color', color || '#000000')
}

// 处理背景颜色
const handleBgColor = (color) => {
  handleFormat('background', color || '#ffffff')
}

// 处理插入链接
const handleInsertLink = () => {
  if (!props.quill) return

  const range = props.quill.getSelection()
  if (!range) {
    ElMessage.warning('请先选择要插入链接的文本')
    return
  }

  const selectedText = props.quill.getText(range.index, range.length)

  ElMessageBox.prompt(
    selectedText ? `为选中的文本"${selectedText}"插入链接` : '插入链接',
    '插入链接',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      inputPattern: /^https?:\/\/.+/,
      inputErrorMessage: '请输入有效的 URL 地址（以 http:// 或 https:// 开头）'
    }
  ).then(({ value }) => {
    try {
      if (selectedText) {
        props.quill.formatText(range.index, range.length, 'link', value)
      } else {
        props.quill.insertText(range.index, value, 'link', value)
        props.quill.setSelection(range.index + value.length)
      }
      ElMessage.success('链接插入成功')
    } catch (error) {
      console.error('插入链接失败:', error)
      ElMessage.error('插入链接失败')
    }
  }).catch(() => {
    // 取消插入
  })
}

// 处理清除格式
const handleRemoveFormat = () => {
  if (!props.quill) return

  const range = props.quill.getSelection()
  if (!range || range.length === 0) {
    ElMessage.warning('请先选择要清除格式的文本')
    return
  }

  try {
    props.quill.removeFormat(range.index, range.length)
    ElMessage.success('格式清除成功')

    // 重置颜色选择器
    textColor.value = ''
    bgColor.value = ''

    // 更新当前状态
    updateCurrentState()
  } catch (error) {
    console.error('清除格式失败:', error)
    ElMessage.error('清除格式失败')
  }
}

// 更新当前状态
const updateCurrentState = () => {
  if (!props.quill) return

  const range = props.quill.getSelection()
  if (!range) return

  const formats = props.quill.getFormat(range.index)

  // 更新字体大小
  if (formats.size) {
    currentFontSize.value = formats.size
  }

  // 更新字体
  if (formats.font) {
    currentFontFamily.value = formats.font
  }

  // 更新文本颜色
  if (formats.color) {
    textColor.value = formats.color
  } else {
    textColor.value = ''
  }

  // 更新背景颜色
  if (formats.background) {
    bgColor.value = formats.background
  } else {
    bgColor.value = ''
  }
}

// 监听选择变化
onMounted(() => {
  if (props.quill) {
    props.quill.on('selection-change', updateCurrentState)
  }
})

// 监听 quill 实例变化
watch(() => props.quill, (newQuill) => {
  if (newQuill) {
    newQuill.on('selection-change', updateCurrentState)
    updateCurrentState() // 初始更新
  }
}, { immediate: true })
</script>

<style scoped>
.editor-toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  padding: 12px;
  background: #fafafa;
  border: 1px solid #e4e7ed;
  border-bottom: none;
  border-radius: 8px 8px 0 0;
}

.toolbar-group {
  display: flex;
  gap: 4px;
  padding: 0 8px;
  border-right: 1px solid #e4e7ed;
}

.toolbar-group:last-child {
  border-right: none;
}

/* 自定义颜色选择器样式 */
:deep(.el-color-picker) {
  display: inline-flex;
  align-items: center;
}

:deep(.el-color-picker__trigger) {
  padding: 0;
  width: 36px;
  height: 36px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fff;
  border: 1px solid #dcdfe6;
  transition: all 0.3s;
}

:deep(.el-color-picker__trigger:hover) {
  border-color: #409eff;
  background: #fff;
}

:deep(.el-color-picker__icon) {
  color: #606266;
}

/* 字体选择器样式 */
:deep(.el-dropdown-menu) {
  max-height: 300px;
  overflow-y: auto;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .editor-toolbar {
    gap: 8px;
    padding: 8px;
  }

  .toolbar-group {
    padding: 0 4px;
    gap: 2px;
  }

  :deep(.el-button) {
    padding: 0 8px;
    min-width: 32px;
  }
}
</style>