<template>
  <div class="code-block-editor">
    <!-- 语言选择 -->
    <div class="language-selector">
      <el-select
        v-model="selectedLanguage"
        placeholder="选择编程语言"
        size="default"
        @change="handleLanguageChange"
      >
        <el-option
          v-for="lang in supportedLanguages"
          :key="lang.value"
          :label="lang.label"
          :value="lang.value"
        >
          <template #default="{ option }">
            <div class="language-option">
              <span class="language-name">{{ option.label }}</span>
              <span class="language-alias">{{ option.value }}</span>
            </div>
          </template>
        </el-option>
      </el-select>
    </div>

    <!-- 代码编辑区域 -->
    <div class="code-editor-wrapper">
      <div class="editor-toolbar">
        <el-button
          size="small"
          @click="formatCode"
          :disabled="!codeContent.trim()"
          title="格式化代码"
        >
          <el-icon><Refresh /></el-icon>
          格式化
        </el-button>
        <el-button
          size="small"
          @click="clearCode"
          :disabled="!codeContent.trim()"
          title="清空代码"
        >
          <el-icon><Delete /></el-icon>
          清空
        </el-button>
        <span class="code-stats">
          行数: {{ lineCount }} | 字符数: {{ codeContent.length }}
        </span>
      </div>

      <textarea
        v-model="codeContent"
        class="code-textarea"
        placeholder="请输入代码..."
        spellcheck="false"
        @input="handleCodeInput"
        @keydown.ctrl.enter="handleInsertCode"
        ref="codeTextareaRef"
      ></textarea>

      <!-- 行号 -->
      <div class="line-numbers" ref="lineNumbersRef">
        <span v-for="i in lineCount" :key="i" class="line-number">{{ i }}</span>
      </div>
    </div>

    <!-- 代码预览 -->
    <div class="code-preview">
      <h3 class="preview-title">
        <el-icon><View /></el-icon>
        代码预览（语法高亮）
      </h3>
      <div class="preview-content">
        <pre v-if="codeContent.trim()" class="code-preview-block"><code :class="`language-${selectedLanguage}`" v-html="highlightedCode"></code></pre>
        <div v-else class="empty-preview">
          <el-icon size="48"><DocumentCopy /></el-icon>
          <p>代码预览区域</p>
          <p class="empty-hint">输入代码后将在这里显示语法高亮效果</p>
        </div>
      </div>
    </div>

    <!-- 操作按钮 -->
    <div class="action-buttons">
      <el-button
        type="primary"
        size="default"
        @click="handleInsertCode"
        :disabled="!codeContent.trim()"
      >
        <el-icon><Plus /></el-icon>
        插入代码块
      </el-button>
      <el-button
        size="default"
        @click="handleCopyCode"
        :disabled="!codeContent.trim()"
      >
        <el-icon><DocumentCopy /></el-icon>
        复制代码
      </el-button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, nextTick } from 'vue'
import Prism from 'prismjs'
import 'prismjs/themes/prism-tomorrow.css'
import 'prismjs/components/prism-markup-templating'
import 'prismjs/components/prism-markup'
import 'prismjs/components/prism-clike'
import 'prismjs/components/prism-javascript'
import 'prismjs/components/prism-typescript'
import 'prismjs/components/prism-jsx'
import 'prismjs/components/prism-tsx'
import 'prismjs/components/prism-python'
import 'prismjs/components/prism-java'
import 'prismjs/components/prism-c'
import 'prismjs/components/prism-cpp'
import 'prismjs/components/prism-csharp'
import 'prismjs/components/prism-php'
import 'prismjs/components/prism-ruby'
import 'prismjs/components/prism-go'
import 'prismjs/components/prism-rust'
import 'prismjs/components/prism-swift'
import 'prismjs/components/prism-kotlin'
import 'prismjs/components/prism-dart'
import 'prismjs/components/prism-sql'
import 'prismjs/components/prism-bash'
import 'prismjs/components/prism-json'
import 'prismjs/components/prism-yaml'
import 'prismjs/components/prism-markup'
import 'prismjs/components/prism-css'
import 'prismjs/components/prism-scss'
import 'prismjs/components/prism-less'
import 'prismjs/components/prism-markdown'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Refresh, Delete, View, Plus, DocumentCopy } from '@element-plus/icons-vue'

const emit = defineEmits(['code-insert'])

const selectedLanguage = ref('javascript')
const codeContent = ref('')
const codeTextareaRef = ref(null)
const lineNumbersRef = ref(null)
const isHighlighting = ref(false)

// 支持的编程语言
const supportedLanguages = [
  { label: 'JavaScript', value: 'javascript' },
  { label: 'TypeScript', value: 'typescript' },
  { label: 'JSX', value: 'jsx' },
  { label: 'TSX', value: 'tsx' },
  { label: 'Python', value: 'python' },
  { label: 'Java', value: 'java' },
  { label: 'C', value: 'c' },
  { label: 'C++', value: 'cpp' },
  { label: 'C#', value: 'csharp' },
  { label: 'PHP', value: 'php' },
  { label: 'Ruby', value: 'ruby' },
  { label: 'Go', value: 'go' },
  { label: 'Rust', value: 'rust' },
  { label: 'Swift', value: 'swift' },
  { label: 'Kotlin', value: 'kotlin' },
  { label: 'Dart', value: 'dart' },
  { label: 'SQL', value: 'sql' },
  { label: 'Bash', value: 'bash' },
  { label: 'JSON', value: 'json' },
  { label: 'YAML', value: 'yaml' },
  { label: 'XML', value: 'xml' },
  { label: 'HTML', value: 'markup' },
  { label: 'CSS', value: 'css' },
  { label: 'SCSS', value: 'scss' },
  { label: 'Less', value: 'less' },
  { label: 'Markdown', value: 'markdown' }
]

// 计算行数
const lineCount = computed(() => {
  if (!codeContent.value) return 1
  return codeContent.value.split('\n').length
})

// 计算高亮后的代码
const highlightedCode = computed(() => {
  if (!codeContent.value.trim() || isHighlighting.value) return ''

  try {
    isHighlighting.value = true

    // 使用 Prism 进行语法高亮
    const grammar = Prism.languages[selectedLanguage.value] || Prism.languages.plaintext
    const html = Prism.highlight(codeContent.value, grammar, selectedLanguage.value)

    isHighlighting.value = false
    return html
  } catch (error) {
    console.error('代码高亮失败:', error)
    isHighlighting.value = false
    return codeContent.value.replace(/</g, '&lt;').replace(/>/g, '&gt;')
  }
})

// 处理语言变化
const handleLanguageChange = () => {
  // 重新计算高亮
  highlightedCode.value // 触发计算
}

// 处理代码输入
const handleCodeInput = () => {
  // 滚动行号同步
  nextTick(() => {
    if (codeTextareaRef.value && lineNumbersRef.value) {
      lineNumbersRef.value.scrollTop = codeTextareaRef.value.scrollTop
    }
  })
}

// 格式化代码
const formatCode = () => {
  if (!codeContent.value.trim()) return

  ElMessage.info('代码格式化功能需要额外的格式化库支持')
  // 这里可以集成 prettier 或其他代码格式化工具
}

// 清空代码
const clearCode = () => {
  ElMessageBox.confirm(
    '确定要清空所有代码吗？此操作不可恢复。',
    '确认清空',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    codeContent.value = ''
    ElMessage.success('代码已清空')
  }).catch(() => {
    ElMessage.info('已取消清空操作')
  })
}

// 复制代码
const handleCopyCode = () => {
  if (!codeContent.value.trim()) return

  // 使用 Clipboard API 复制代码
  navigator.clipboard.writeText(codeContent.value).then(() => {
    ElMessage.success('代码已复制到剪贴板')
  }).catch((error) => {
    console.error('复制代码失败:', error)
    ElMessage.error('复制代码失败，请手动复制')
  })
}

// 插入代码块
const handleInsertCode = () => {
  if (!codeContent.value.trim()) {
    ElMessage.warning('请先输入代码内容')
    return
  }

  // 准备代码数据
  const codeData = {
    code: codeContent.value,
    language: selectedLanguage.value,
    languageLabel: supportedLanguages.find(lang => lang.value === selectedLanguage.value)?.label || selectedLanguage.value
  }

  // 通知父组件插入代码块
  emit('code-insert', codeData)

  // 重置代码内容
  codeContent.value = ''
}

// 组件挂载时初始化
onMounted(() => {
  // 设置默认代码示例
  codeContent.value = `// 在这里输入你的代码
function example() {
  console.log("Hello, World!");
  return true;
}

example();`

  // 确保行号滚动同步
  if (codeTextareaRef.value && lineNumbersRef.value) {
    codeTextareaRef.value.addEventListener('scroll', () => {
      lineNumbersRef.value.scrollTop = codeTextareaRef.value.scrollTop
    })
  }
})

// 监听代码内容变化，自动调整文本区域高度
watch(codeContent, (newContent) => {
  if (!codeTextareaRef.value) return

  // 重置高度以获取正确的 scrollHeight
  codeTextareaRef.value.style.height = 'auto'
  codeTextareaRef.value.style.height = Math.max(codeTextareaRef.value.scrollHeight, 300) + 'px'
}, { immediate: true })
</script>

<style scoped>
.code-block-editor {
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 20px;
}

/* 语言选择器样式 */
.language-selector {
  width: 100%;
  max-width: 300px;
}

.language-selector :deep(.el-select) {
  width: 100%;
}

.language-option {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.language-name {
  font-weight: 500;
  color: #606266;
}

.language-alias {
  font-size: 12px;
  color: #909399;
  background: #f5f7fa;
  padding: 2px 6px;
  border-radius: 3px;
}

/* 代码编辑区域样式 */
.code-editor-wrapper {
  position: relative;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  overflow: hidden;
  background: #1e1e1e;
}

.editor-toolbar {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  background: #2d2d30;
  border-bottom: 1px solid #1e1e1e;
}

.editor-toolbar :deep(.el-button) {
  padding: 0 12px;
}

.code-stats {
  margin-left: auto;
  font-size: 12px;
  color: #858585;
  font-family: 'Monaco', 'Menlo', monospace;
}

.code-textarea {
  width: 100%;
  min-height: 300px;
  max-height: 600px;
  padding: 16px 16px 16px 60px;
  background: #1e1e1e;
  color: #d4d4d4;
  border: none;
  resize: vertical;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 14px;
  line-height: 1.6;
  outline: none;
  overflow-y: auto;
}

.code-textarea::placeholder {
  color: #6a6a6a;
}

.line-numbers {
  position: absolute;
  top: 49px;
  left: 0;
  width: 44px;
  min-height: 300px;
  padding: 16px 8px;
  background: #1e1e1e;
  border-right: 1px solid #2d2d30;
  text-align: right;
  font-family: 'Monaco', 'Menlo', monospace;
  font-size: 14px;
  line-height: 1.6;
  color: #858585;
  overflow-y: hidden;
  pointer-events: none;
}

.line-number {
  display: block;
  user-select: none;
}

/* 代码预览样式 */
.code-preview {
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  overflow: hidden;
  background: #fafafa;
}

.preview-title {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  background: #fff;
  border-bottom: 1px solid #e4e7ed;
}

.preview-content {
  padding: 16px;
  min-height: 200px;
}

.code-preview-block {
  margin: 0;
  border-radius: 6px;
  overflow: auto;
  background: #1e1e1e;
}

.code-preview-block code {
  display: block;
  padding: 16px;
  font-family: 'Monaco', 'Menlo', monospace;
  font-size: 14px;
  line-height: 1.6;
  white-space: pre;
  overflow-x: auto;
}

.empty-preview {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 200px;
  color: #909399;
  text-align: center;
}

.empty-preview :deep(.el-icon) {
  margin-bottom: 12px;
}

.empty-preview p {
  margin: 4px 0;
}

.empty-hint {
  font-size: 12px;
  color: #c0c4cc;
}

/* 操作按钮样式 */
.action-buttons {
  display: flex;
  justify-content: center;
  gap: 16px;
  padding-top: 20px;
  border-top: 1px solid #f0f0f0;
}

.action-buttons :deep(.el-button) {
  min-width: 120px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .code-block-editor {
    padding: 12px;
    gap: 16px;
  }

  .language-selector {
    max-width: 100%;
  }

  .editor-toolbar {
    padding: 8px 12px;
    gap: 8px;
  }

  .editor-toolbar :deep(.el-button) {
    padding: 0 8px;
    font-size: 12px;
  }

  .code-stats {
    display: none;
  }

  .code-textarea {
    padding: 12px 12px 12px 50px;
    font-size: 13px;
  }

  .line-numbers {
    top: 41px;
    width: 36px;
    padding: 12px 6px;
    font-size: 13px;
  }

  .preview-content {
    padding: 12px;
  }

  .code-preview-block code {
    padding: 12px;
    font-size: 13px;
  }

  .action-buttons {
    flex-direction: column;
    align-items: center;
  }

  .action-buttons :deep(.el-button) {
    width: 100%;
    max-width: 200px;
  }
}
</style>

<style>
/* Prism 主题样式增强 */
pre[class*="language-"],
code[class*="language-"] {
  text-shadow: none;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', 'Consolas', 'source-code-pro', monospace;
}

pre[class*="language-"] {
  background: #1e1e1e;
  border-radius: 6px;
  overflow: auto;
}

code[class*="language-"] {
  color: #d4d4d4;
}

/* 自定义 Prism 样式 */
.token.comment,
.token.prolog,
.token.doctype,
.token.cdata {
  color: #6a9955;
}

.token.punctuation {
  color: #d4d4d4;
}

.token.property,
.token.tag,
.token.boolean,
.token.number,
.token.constant,
.token.symbol,
.token.deleted {
  color: #b5cea8;
}

.token.selector,
.token.attr-name,
.token.string,
.token.char,
.token.builtin,
.token.inserted {
  color: #ce9178;
}

.token.operator,
.token.entity,
.token.url,
.language-css .token.string,
.style .token.string {
  color: #d4d4d4;
}

.token.atrule,
.token.attr-value,
.token.keyword {
  color: #569cd6;
}

.token.function,
.token.class-name {
  color: #dcdcaa;
}

.token.regex,
.token.important,
.token.variable {
  color: #9cdcfe;
}

.token.important,
.token.bold {
  font-weight: bold;
}

.token.italic {
  font-style: italic;
}

.token.entity {
  cursor: help;
}
</style>