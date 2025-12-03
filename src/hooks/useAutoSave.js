import { ref, onMounted, onBeforeUnmount } from 'vue'
import debounce from 'lodash.debounce'

export function useAutoSave(key, interval, getContent, setContent) {
  const lastSavedTime = ref(null)
  const isAutoSaving = ref(false)
  let autoSaveTimer = null
  let debouncedSave = null

  // 生成唯一的 localStorage key
  const getStorageKey = () => {
    return `vue3-rich-editor-${key}`
  }

  // 保存草稿
  const saveDraft = async (isImmediate = false) => {
    if (isAutoSaving.value) return

    try {
      isAutoSaving.value = true

      // 获取当前内容
      const content = getContent('html')
      const textContent = getContent('text')

      // 如果内容为空，不保存
      if (!textContent.trim()) {
        isAutoSaving.value = false
        return false
      }

      // 创建保存数据
      const saveData = {
        content,
        timestamp: Date.now(),
        textLength: textContent.length
      }

      // 保存到 localStorage
      localStorage.setItem(getStorageKey(), JSON.stringify(saveData))

      // 更新最后保存时间
      lastSavedTime.value = new Date().toLocaleString()

      console.log('草稿已保存')

      isAutoSaving.value = false
      return true
    } catch (error) {
      console.error('保存草稿失败:', error)
      isAutoSaving.value = false
      return false
    }
  }

  // 加载草稿
  const loadDraft = async () => {
    try {
      const savedData = localStorage.getItem(getStorageKey())

      if (!savedData) return false

      const { content, timestamp } = JSON.parse(savedData)

      // 如果内容为空，不加载
      if (!content || !content.trim()) {
        clearAutoSave()
        return false
      }

      // 加载内容到编辑器
      const success = setContent(content, 'html')

      if (success) {
        lastSavedTime.value = new Date(timestamp).toLocaleString()
        console.log('草稿已加载')
        return true
      }

      return false
    } catch (error) {
      console.error('加载草稿失败:', error)
      clearAutoSave()
      return false
    }
  }

  // 清空自动保存
  const clearAutoSave = () => {
    localStorage.removeItem(getStorageKey())
    lastSavedTime.value = null
    console.log('自动保存已清空')
  }

  // 启动自动保存定时器
  const startAutoSave = () => {
    stopAutoSave()

    // 创建防抖函数
    debouncedSave = debounce(() => {
      saveDraft()
    }, 1000) // 1秒防抖

    // 设置定时自动保存
    autoSaveTimer = setInterval(() => {
      debouncedSave()
    }, interval)
  }

  // 停止自动保存定时器
  const stopAutoSave = () => {
    if (autoSaveTimer) {
      clearInterval(autoSaveTimer)
      autoSaveTimer = null
    }

    if (debouncedSave) {
      debouncedSave.cancel()
      debouncedSave = null
    }
  }

  // 检查是否有未保存的更改
  const hasUnsavedChanges = () => {
    try {
      const savedData = localStorage.getItem(getStorageKey())

      if (!savedData) return false

      const { content } = JSON.parse(savedData)
      const currentContent = getContent('html')

      return content !== currentContent
    } catch (error) {
      console.error('检查未保存更改失败:', error)
      return false
    }
  }

  // 获取保存的草稿信息
  const getDraftInfo = () => {
    try {
      const savedData = localStorage.getItem(getStorageKey())

      if (!savedData) return null

      const { content, timestamp, textLength } = JSON.parse(savedData)

      return {
        content,
        timestamp,
        textLength,
        lastSaved: new Date(timestamp).toLocaleString()
      }
    } catch (error) {
      console.error('获取草稿信息失败:', error)
      return null
    }
  }

  // 组件挂载时启动自动保存
  onMounted(() => {
    startAutoSave()
  })

  // 组件卸载时停止自动保存
  onBeforeUnmount(() => {
    stopAutoSave()
  })

  return {
    lastSavedTime,
    isAutoSaving,
    saveDraft,
    loadDraft,
    clearAutoSave,
    hasUnsavedChanges,
    getDraftInfo,
    startAutoSave,
    stopAutoSave
  }
}