# Vue ECharts Demo

一个基础的纯前端 Vue 项目，展示了如何使用 ECharts 实现多种数据可视化图表。

## 功能特性

- 📊 **多种图表类型**：柱状图、折线图、饼图、雷达图
- 🎨 **现代化 UI**：响应式设计，支持移动端
- ⚡ **高性能**：使用 Vite 构建工具，开发体验极佳
- 📱 **响应式布局**：自动适应不同屏幕尺寸
- 🎯 **交互式体验**：支持图表缩放、 tooltip 提示等

## 技术栈

- **Vue 3** - 渐进式 JavaScript 框架
- **ECharts 5** - 强大的数据可视化库
- **Vite** - 下一代前端构建工具

## 快速开始

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

项目将在 `http://localhost:3000` 启动，浏览器会自动打开。

### 构建生产版本

```bash
npm run build
```

### 预览生产构建

```bash
npm run preview
```

## 项目结构

```
vue-echarts-demo/
├─ src/
│  ├─ views/
│  │  └─ HomeView.vue       # 主页面组件，包含所有图表
│  ├─ App.vue                 # 根组件
│  ├─ main.js                 # 应用入口
│  └─ style.css               # 全局样式
├─ index.html                  # HTML 模板
├─ vite.config.js              # Vite 配置
├─ package.json                 # 项目配置
└─ README.md                    # 项目文档
```

## 图表说明

### 1. 月度销售趋势（柱状图）
- 展示 1-6 月的销售额变化
- 使用渐变色填充，增强视觉效果
- 支持 tooltip 显示详细数据

### 2. 用户增长趋势（折线图）
- 对比新增用户和活跃用户的增长趋势
- 平滑曲线设计，美观易读
- 双系列数据对比，清晰展示趋势差异

### 3. 产品分类销售占比（饼图）
- 展示不同产品分类的销售占比
- 环形饼图设计，支持图例交互
- 点击图例可以显示/隐藏对应分类

### 4. 产品性能评估（雷达图）
- 从性能、质量、价格、服务、包装五个维度评估产品
- 三个产品对比，清晰展示各产品优势
- 填充区域颜色区分，直观展示评估结果

## 自定义配置

### 修改图表数据

在 `src/views/HomeView.vue` 中，找到对应的图表初始化函数，修改 `option.series.data` 即可更新图表数据。

### 调整图表样式

ECharts 提供了丰富的配置选项，可以通过修改 `option` 对象来调整图表的颜色、样式、布局等。

### 添加新图表

1. 在 `HomeView.vue` 的模板中添加新的图表容器
2. 在 `script` 部分添加新的图表初始化函数
3. 在 `onMounted` 钩子中调用新的初始化函数
4. 在 `onUnmounted` 和 `handleResize` 中添加对应的处理

## 浏览器支持

- Chrome (推荐)
- Firefox
- Safari
- Edge

## 许可证

MIT License
