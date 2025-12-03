import { ref, onMounted, onUnmounted } from 'vue'

export const useCardInteractions = () => {
  const draggingCardId = ref(null)
  const hoveredCardId = ref(null)
  const updatedCardId = ref(null)

  // 处理卡片折叠/展开
  const handleToggleCollapse = (cardId) => {
    // 这里可以添加折叠/展开的动画逻辑或其他处理
    console.log(`Toggle collapse for card: ${cardId}`)
  }

  // 处理卡片拖拽开始
  const handleDragStart = (evt) => {
    if (evt.item && evt.item.dataset && evt.item.dataset.cardId) {
      const cardId = evt.item.dataset.cardId
      draggingCardId.value = cardId

      // 为拖拽元素添加样式
      if (evt.item) {
        evt.item.classList.add('dragging')
      }

      // 设置拖拽数据
      if (evt.dataTransfer) {
        evt.dataTransfer.effectAllowed = 'move'
        evt.dataTransfer.setData('text/plain', cardId)
      }

      console.log(`Start dragging card: ${cardId}`)
    }
  }

  // 处理卡片拖拽结束
  const handleDragEnd = (evt) => {
    if (evt.item) {
      evt.item.classList.remove('dragging')
    }

    if (draggingCardId.value) {
      console.log(`End dragging card: ${draggingCardId.value}`)
      draggingCardId.value = null
    }
  }

  // 处理卡片拖拽进入
  const handleDragEnter = (evt, cardId) => {
    if (evt.preventDefault) {
      evt.preventDefault()
    }

    if (evt.dataTransfer) {
      evt.dataTransfer.dropEffect = 'move'
    }

    if (cardId !== draggingCardId.value) {
      hoveredCardId.value = cardId

      // 为目标元素添加样式
      const targetElement = evt.currentTarget
      if (targetElement) {
        targetElement.classList.add('drag-over')
      }

      console.log(`Drag enter card: ${cardId}`)
    }

    return false
  }

  // 处理卡片拖拽离开
  const handleDragLeave = (evt, cardId) => {
    if (cardId === hoveredCardId.value) {
      hoveredCardId.value = null

      // 移除目标元素的样式
      const targetElement = evt.currentTarget
      if (targetElement) {
        targetElement.classList.remove('drag-over')
      }

      console.log(`Drag leave card: ${cardId}`)
    }
  }

  // 处理卡片拖拽放置
  const handleDragOver = (evt) => {
    if (evt.preventDefault) {
      evt.preventDefault()
    }

    if (evt.dataTransfer) {
      evt.dataTransfer.dropEffect = 'move'
    }

    return false
  }

  // 处理卡片拖拽放置
  const handleDrop = (evt, cardId) => {
    if (evt.stopPropagation) {
      evt.stopPropagation()
    }

    if (evt.preventDefault) {
      evt.preventDefault()
    }

    // 移除目标元素的样式
    const targetElement = evt.currentTarget
    if (targetElement) {
      targetElement.classList.remove('drag-over')
    }

    const draggedCardId = evt.dataTransfer ? evt.dataTransfer.getData('text/plain') : null

    if (draggedCardId && draggedCardId !== cardId) {
      console.log(`Drop card ${draggedCardId} onto card ${cardId}`)

      // 这里可以添加卡片位置交换的逻辑
      // 通常这个逻辑会在父组件中处理，因为需要更新卡片数组
    }

    return false
  }

  // 处理卡片更新
  const handleCardUpdate = (cardId) => {
    updatedCardId.value = cardId

    // 触发更新动画
    setTimeout(() => {
      updatedCardId.value = null
    }, 1000)

    console.log(`Update card: ${cardId}`)
  }

  // 处理卡片点击
  const handleCardClick = (cardId) => {
    console.log(`Click card: ${cardId}`)

    // 这里可以添加卡片点击的逻辑，比如打开详情页
  }

  // 处理卡片双击
  const handleCardDoubleClick = (cardId) => {
    console.log(`Double click card: ${cardId}`)

    // 这里可以添加卡片双击的逻辑，比如编辑卡片
  }

  // 添加全局拖拽事件监听（可选）
  onMounted(() => {
    // 可以在这里添加全局的拖拽事件监听
    // 比如监听拖拽开始、结束等事件
  })

  // 移除全局拖拽事件监听
  onUnmounted(() => {
    // 可以在这里移除全局的拖拽事件监听
  })

  return {
    draggingCardId,
    hoveredCardId,
    updatedCardId,
    handleToggleCollapse,
    handleDragStart,
    handleDragEnd,
    handleDragEnter,
    handleDragLeave,
    handleDragOver,
    handleDrop,
    handleCardUpdate,
    handleCardClick,
    handleCardDoubleClick
  }
}
