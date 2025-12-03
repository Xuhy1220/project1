import { ref, onMounted, computed } from 'vue'
import Quill from 'quill'

export function useEditor(editorRef, quillInstance) {
  const isInitialized = ref(false)
  const contentChanged = ref(false)

  // 初始化编辑器
  const initializeEditor = async () => {
    if (isInitialized.value || !editorRef.value) return

    try {
      // 创建 Quill 实例
      quillInstance.value = new Quill(editorRef.value, {
        theme: 'snow',
        modules: {
          toolbar: false // 自定义工具栏
        },
        placeholder: '开始编写内容...',
        readOnly: false
      })

      isInitialized.value = true
      console.log('Quill 编辑器初始化成功')

      return true
    } catch (error) {
      console.error('Quill 编辑器初始化失败:', error)
      return false
    }
  }

  // 获取内容
  const getContent = (type = 'html') => {
    if (!quillInstance.value) return ''

    switch (type) {
      case 'html':
        return quillInstance.value.root.innerHTML
      case 'text':
        return quillInstance.value.getText()
      case 'delta':
        return quillInstance.value.getContents()
      default:
        return quillInstance.value.root.innerHTML
    }
  }

  // 设置内容
  const setContent = (content, type = 'html') => {
    if (!quillInstance.value || !content) return

    try {
      quillInstance.value.enable(false) // 临时禁用编辑器

      switch (type) {
        case 'html':
          quillInstance.value.root.innerHTML = content
          break
        case 'text':
          quillInstance.value.setText(content)
          break
        case 'delta':
          quillInstance.value.setContents(content)
          break
        default:
          quillInstance.value.root.innerHTML = content
      }

      quillInstance.value.enable(true)
      return true
    } catch (error) {
      console.error('设置编辑器内容失败:', error)
      quillInstance.value.enable(true)
      return false
    }
  }

  // 清空内容
  const clearContent = () => {
    if (!quillInstance.value) return

    try {
      quillInstance.value.setText('')
      contentChanged.value = false
      return true
    } catch (error) {
      console.error('清空编辑器内容失败:', error)
      return false
    }
  }

  // 字数统计
  const wordCount = computed(() => {
    if (!quillInstance.value) return 0

    const text = quillInstance.value.getText()
    // 统计字符数，包括中文
    return text.length
  })

  // 判断是否有内容
  const hasContent = computed(() => {
    if (!quillInstance.value) return false

    const text = quillInstance.value.getText().trim()
    return text.length > 0
  })

  // 编辑器命令执行
  const executeCommand = (command, value = null) => {
    if (!quillInstance.value) return false

    try {
      const range = quillInstance.value.getSelection()

      // 如果没有选中文本，先将光标定位到当前位置
      if (!range) {
        quillInstance.value.setSelection(quillInstance.value.getLength())
      }

      if (value === null) {
        // 对于没有值的命令，执行切换操作
        const currentFormat = quillInstance.value.getFormat(range ? range.index : 0)
        quillInstance.value.format(command, !currentFormat[command])
      } else {
        // 对于有值的命令，直接设置格式
        quillInstance.value.format(command, value)
      }

      return true
    } catch (error) {
      console.error(`执行编辑器命令失败: ${command}`, error)
      return false
    }
  }

  // 插入链接
  const insertLink = (url, text = url) => {
    if (!quillInstance.value) return

    const range = quillInstance.value.getSelection()
    if (range && range.length > 0) {
      // 如果有选中文本，将选中的文本转为链接
      quillInstance.value.formatText(range.index, range.length, 'link', url)
    } else {
      // 如果没有选中文本，插入链接文本
      quillInstance.value.insertText(range.index, text, 'link', url)
      quillInstance.value.setSelection(range.index + text.length)
    }
  }

  // 移除格式
  const removeFormat = () => {
    if (!quillInstance.value) return

    const range = quillInstance.value.getSelection()
    if (range && range.length > 0) {
      quillInstance.value.removeFormat(range.index, range.length)
    }
  }

  // 获取选中的文本
  const getSelectedText = () => {
    if (!quillInstance.value) return ''

    const range = quillInstance.value.getSelection()
    if (range && range.length > 0) {
      return quillInstance.value.getText(range.index, range.length)
    }
    return ''
  }

  return {
    isInitialized,
    contentChanged,
    initializeEditor,
    getContent,
    setContent,
    clearContent,
    wordCount,
    hasContent,
    executeCommand,
    insertLink,
    removeFormat,
    getSelectedText
  }
}