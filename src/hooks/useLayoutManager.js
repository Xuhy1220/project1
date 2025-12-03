import { ref, computed, watch } from 'vue'

// 定义预设布局
const presetLayouts = {
  layout1: [
    { id: 'metric-card', type: 'metric', title: '实时用电指标', collapsed: false, width: '100%' },
    { id: 'trend-card', type: 'trend', title: '用电趋势分析', collapsed: false, width: '60%' },
    { id: 'province-card', type: 'province', title: '省份用电占比', collapsed: false, width: '40%' }
  ],
  layout2: [
    { id: 'metric-card', type: 'metric', title: '实时用电指标', collapsed: false, width: '50%' },
    { id: 'trend-card', type: 'trend', title: '用电趋势分析', collapsed: false, width: '50%' },
    { id: 'province-card', type: 'province', title: '省份用电占比', collapsed: false, width: '100%' }
  ],
  layout3: [
    { id: 'trend-card', type: 'trend', title: '用电趋势分析', collapsed: false, width: '50%' },
    { id: 'province-card', type: 'province', title: '省份用电占比', collapsed: false, width: '50%' },
    { id: 'metric-card', type: 'metric', title: '实时用电指标', collapsed: false, width: '100%' }
  ]
}

export const useLayoutManager = (data) => {
  const selectedLayout = ref('layout1')
  const cardStates = ref(new Map()) // 存储卡片的状态（折叠/展开）

  // 调试信息
  console.log('useLayoutManager - presetLayouts:', presetLayouts)
  console.log('useLayoutManager - selectedLayout.value:', selectedLayout.value)
  console.log('useLayoutManager - presetLayouts[selectedLayout.value]:', presetLayouts[selectedLayout.value])

  // 检查presetLayouts是否有效
  if (!presetLayouts[selectedLayout.value]) {
    console.error('useLayoutManager - presetLayouts[selectedLayout.value] is undefined!', {
      selectedLayout: selectedLayout.value,
      availableLayouts: Object.keys(presetLayouts)
    })
  }

  const currentCards = ref([...(presetLayouts[selectedLayout.value] || [])])

  // 调试信息
  console.log('useLayoutManager - currentCards.value:', currentCards.value)
  console.log('useLayoutManager - currentCards.value.length:', currentCards.value.length)

  // 初始化卡片状态
  const initCardStates = (cards) => {
    cards.forEach(card => {
      if (!cardStates.value.has(card.id)) {
        cardStates.value.set(card.id, {
          collapsed: card.collapsed || false,
          position: 0
        })
      }
    })
  }

  // 初始化
  initCardStates(currentCards.value)

  // 监听布局变化
  watch(selectedLayout, (newLayout) => {
    // 获取新布局的卡片
    const newCards = [...presetLayouts[newLayout]]

    // 保持卡片的状态（折叠/展开）
    newCards.forEach(card => {
      const existingState = cardStates.value.get(card.id)
      if (existingState) {
        card.collapsed = existingState.collapsed
      }
    })

    // 更新当前卡片
    currentCards.value = newCards
  })

  // 处理布局切换
  const handleLayoutChange = (layout) => {
    selectedLayout.value = layout
  }

  // 处理卡片折叠/展开
  const toggleCardCollapse = (cardId) => {
    const cardState = cardStates.value.get(cardId)
    if (cardState) {
      cardState.collapsed = !cardState.collapsed

      // 更新 currentCards 中的对应卡片
      const cardIndex = currentCards.value.findIndex(card => card.id === cardId)
      if (cardIndex !== -1) {
        currentCards.value[cardIndex].collapsed = cardState.collapsed
      }
    }
  }

  // 处理卡片位置变化（拖拽后）
  const handleCardPositionChange = (newCards) => {
    // 更新卡片状态中的位置信息
    newCards.forEach((card, index) => {
      const cardState = cardStates.value.get(card.id)
      if (cardState) {
        cardState.position = index
      }
    })

    // 更新当前卡片
    currentCards.value = newCards
  }

  // 获取卡片状态
  const getCardState = (cardId) => {
    return cardStates.value.get(cardId) || { collapsed: false, position: 0 }
  }

  // 计算当前布局的配置
  const currentLayoutConfig = computed(() => {
    return presetLayouts[selectedLayout.value]
  })

  // 监听数据变化，更新卡片内容
  watch(data, () => {
    // 当数据变化时，可以在这里更新卡片的内容
    // 由于我们使用的是响应式数据，卡片组件会自动更新
  }, { deep: true })

  // 监听当前卡片变化，处理拖拽后的位置更新
  watch(currentCards, (newCards) => {
    if (newCards && newCards.length > 0) {
      // 只更新卡片状态中的位置信息，不更新currentCards本身
      newCards.forEach((card, index) => {
        const cardState = cardStates.value.get(card.id)
        if (cardState) {
          cardState.position = index
        }
      })
    }
  }, { deep: true })

  return {
    layouts: presetLayouts,
    selectedLayout,
    currentCards,
    currentLayoutConfig,
    handleLayoutChange,
    toggleCardCollapse,
    handleCardPositionChange,
    getCardState
  }
}
