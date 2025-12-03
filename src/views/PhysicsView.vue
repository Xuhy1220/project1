<template>
  <div class="physics-container">
    <div class="demo-header">
      <h2>多球体物理碰撞模拟系统</h2>
      <p class="description">纯前端实现的物理引擎，支持球体碰撞、边界碰撞和鼠标拖拽</p>
    </div>

    <div class="canvas-wrapper">
      <canvas
        ref="canvasRef"
        class="physics-canvas"
        @mousedown="handleMouseDown"
        @mousemove="handleMouseMove"
        @mouseup="handleMouseUp"
        @mouseleave="handleMouseUp"
      ></canvas>
    </div>

    <div class="controls">
      <div class="control-group">
        <button @click="resetSimulation" class="btn btn-primary">
          重置模拟
        </button>
        <button @click="addRandomBall" class="btn btn-secondary">
          添加球体
        </button>
      </div>

      <div class="info-panel">
        <h3>物理参数</h3>
        <div class="info-item">
          <span class="label">球体数量:</span>
          <span class="value">{{ balls.length }}</span>
        </div>
        <div class="info-item">
          <span class="label">重力:</span>
          <span class="value">{{ gravity.toFixed(2) }}</span>
        </div>
        <div class="info-item">
          <span class="label">弹性系数:</span>
          <span class="value">{{ elasticity.toFixed(2) }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const canvasRef = ref(null)
const balls = ref([])
const gravity = ref(0.1)
const elasticity = ref(0.8)
const draggedBall = ref(null)
const dragOffset = ref({ x: 0, y: 0 })

class Ball {
  constructor(x, y, vx, vy, radius, color) {
    this.x = x
    this.y = y
    this.vx = vx
    this.vy = vy
    this.radius = radius
    this.color = color
    this.mass = radius * radius
  }

  draw(ctx) {
    ctx.beginPath()
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2)
    ctx.fillStyle = this.color
    ctx.fill()

    // 添加渐变效果
    const gradient = ctx.createRadialGradient(
      this.x - this.radius * 0.3,
      this.y - this.radius * 0.3,
      0,
      this.x,
      this.y,
      this.radius
    )
    gradient.addColorStop(0, this.lightenColor(this.color, 30))
    gradient.addColorStop(1, this.color)
    ctx.fillStyle = gradient
    ctx.fill()

    ctx.strokeStyle = this.darkenColor(this.color, 20)
    ctx.lineWidth = 2
    ctx.stroke()
    ctx.closePath()
  }

  update(canvasWidth, canvasHeight, gravity) {
    this.vy += gravity

    this.x += this.vx
    this.y += this.vy

    // 边界碰撞检测
    if (this.x - this.radius < 0) {
      this.x = this.radius
      this.vx *= -1 * elasticity.value
    } else if (this.x + this.radius > canvasWidth) {
      this.x = canvasWidth - this.radius
      this.vx *= -1 * elasticity.value
    }

    if (this.y - this.radius < 0) {
      this.y = this.radius
      this.vy *= -1 * elasticity.value
    } else if (this.y + this.radius > canvasHeight) {
      this.y = canvasHeight - this.radius
      this.vy *= -1 * elasticity.value
    }
  }

  lightenColor(color, percent) {
    const num = parseInt(color.replace('#', ''), 16)
    const amt = Math.round(2.55 * percent)
    const R = (num >> 16) + amt
    const G = (num >> 8 & 0x00FF) + amt
    const B = (num & 0x0000FF) + amt
    return '#' + (0x1000000 + (R < 255 ? R < 1 ? 0 : R : 255) * 0x10000 +
      (G < 255 ? G < 1 ? 0 : G : 255) * 0x100 +
      (B < 255 ? B < 1 ? 0 : B : 255)).toString(16).slice(1)
  }

  darkenColor(color, percent) {
    return this.lightenColor(color, -percent)
  }
}

function checkCollision(ball1, ball2) {
  const dx = ball2.x - ball1.x
  const dy = ball2.y - ball1.y
  const distance = Math.sqrt(dx * dx + dy * dy)

  return distance < (ball1.radius + ball2.radius)
}

function resolveCollision(ball1, ball2) {
  const dx = ball2.x - ball1.x
  const dy = ball2.y - ball1.y
  const distance = Math.sqrt(dx * dx + dy * dy)

  if (distance === 0) return

  // 归一化碰撞向量
  const nx = dx / distance
  const ny = dy / distance

  // 相对速度
  const dvx = ball2.vx - ball1.vx
  const dvy = ball2.vy - ball1.vy

  // 相对速度在碰撞法线上的投影
  const dvn = dvx * nx + dvy * ny

  // 如果球正在分离，则不处理
  if (dvn > 0) return

  // 碰撞冲量
  const restitution = elasticity.value
  const impulse = (2 * dvn) / (ball1.mass + ball2.mass)

  // 更新速度
  ball1.vx += impulse * ball2.mass * nx * restitution
  ball1.vy += impulse * ball2.mass * ny * restitution
  ball2.vx -= impulse * ball1.mass * nx * restitution
  ball2.vy -= impulse * ball1.mass * ny * restitution

  // 分离重叠的球
  const overlap = (ball1.radius + ball2.radius) - distance
  const separationX = (overlap / 2) * nx
  const separationY = (overlap / 2) * ny

  ball1.x -= separationX
  ball1.y -= separationY
  ball2.x += separationX
  ball2.y += separationY
}

function initBalls(canvasWidth, canvasHeight) {
  const colors = [
    '#667eea', '#764ba2', '#f093fb', '#4facfe',
    '#00f2fe', '#43e97b', '#fa709a', '#fee140'
  ]

  balls.value = []

  // 创建5个初始球体
  for (let i = 0; i < 5; i++) {
    const radius = 20 + Math.random() * 30
    const x = radius + Math.random() * (canvasWidth - 2 * radius)
    const y = radius + Math.random() * (canvasHeight - 2 * radius)
    const vx = (Math.random() - 0.5) * 8
    const vy = (Math.random() - 0.5) * 8
    const color = colors[i % colors.length]

    balls.value.push(new Ball(x, y, vx, vy, radius, color))
  }
}

let animationId = null
let canvas = null
let ctx = null
let canvasWidth = 0
let canvasHeight = 0

function animate() {
  ctx.clearRect(0, 0, canvasWidth, canvasHeight)

  // 更新所有球体
  balls.value.forEach(ball => {
    ball.update(canvasWidth, canvasHeight, gravity.value)
  })

  // 碰撞检测和处理
  for (let i = 0; i < balls.value.length; i++) {
    for (let j = i + 1; j < balls.value.length; j++) {
      if (checkCollision(balls.value[i], balls.value[j])) {
        resolveCollision(balls.value[i], balls.value[j])
      }
    }
  }

  // 绘制所有球体
  balls.value.forEach(ball => {
    ball.draw(ctx)
  })

  animationId = requestAnimationFrame(animate)
}

function handleMouseDown(e) {
  const rect = canvas.getBoundingClientRect()
  const mouseX = e.clientX - rect.left
  const mouseY = e.clientY - rect.top

  // 检查是否点击了某个球体
  for (let i = balls.value.length - 1; i >= 0; i--) {
    const ball = balls.value[i]
    const dx = mouseX - ball.x
    const dy = mouseY - ball.y
    const distance = Math.sqrt(dx * dx + dy * dy)

    if (distance < ball.radius) {
      draggedBall.value = ball
      dragOffset.value = { x: mouseX - ball.x, y: mouseY - ball.y }
      ball.vx = 0
      ball.vy = 0
      break
    }
  }
}

function handleMouseMove(e) {
  if (!draggedBall.value) return

  const rect = canvas.getBoundingClientRect()
  const mouseX = e.clientX - rect.left
  const mouseY = e.clientY - rect.top

  draggedBall.value.x = mouseX - dragOffset.value.x
  draggedBall.value.y = mouseY - dragOffset.value.y
}

function handleMouseUp(e) {
  if (!draggedBall.value) return

  const rect = canvas.getBoundingClientRect()
  const mouseX = e.clientX - rect.left
  const mouseY = e.clientY - rect.top

  // 计算释放后的速度
  const dx = mouseX - dragOffset.value.x - draggedBall.value.x
  const dy = mouseY - dragOffset.value.y - draggedBall.value.y

  draggedBall.value.vx = dx * 0.3
  draggedBall.value.vy = dy * 0.3

  draggedBall.value = null
}

function resetSimulation() {
  initBalls(canvasWidth, canvasHeight)
}

function addRandomBall() {
  const colors = [
    '#667eea', '#764ba2', '#f093fb', '#4facfe',
    '#00f2fe', '#43e97b', '#fa709a', '#fee140'
  ]

  const radius = 20 + Math.random() * 30
  const x = radius + Math.random() * (canvasWidth - 2 * radius)
  const y = radius + Math.random() * (canvasHeight - 2 * radius)
  const vx = (Math.random() - 0.5) * 6
  const vy = (Math.random() - 0.5) * 6
  const color = colors[Math.floor(Math.random() * colors.length)]

  balls.value.push(new Ball(x, y, vx, vy, radius, color))
}

function resizeCanvas() {
  const container = canvas.parentElement
  canvasWidth = container.clientWidth * 0.8
  canvasHeight = container.clientHeight * 0.8

  canvas.width = canvasWidth
  canvas.height = canvasHeight

  // 重置球体位置
  initBalls(canvasWidth, canvasHeight)
}

onMounted(() => {
  canvas = canvasRef.value
  ctx = canvas.getContext('2d')

  // 初始大小设置
  resizeCanvas()

  // 监听窗口大小变化
  window.addEventListener('resize', resizeCanvas)

  // 启动动画
  animate()
})

onUnmounted(() => {
  if (animationId) {
    cancelAnimationFrame(animationId)
  }

  window.removeEventListener('resize', resizeCanvas)
})
</script>

<style scoped>
.physics-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 2rem;
}

.demo-header {
  text-align: center;
  margin-bottom: 2rem;
}

.demo-header h2 {
  margin: 0 0 1rem 0;
  font-size: 2rem;
  color: #333;
  font-weight: 500;
}

.description {
  color: #666;
  font-size: 1rem;
  max-width: 600px;
  margin: 0 auto;
}

.canvas-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 600px;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  border-radius: 12px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  margin-bottom: 2rem;
  padding: 2rem;
}

.physics-canvas {
  background: white;
  border-radius: 8px;
  box-shadow: inset 0 2px 8px rgba(0, 0, 0, 0.05);
  cursor: grab;
  transition: box-shadow 0.3s ease;
}

.physics-canvas:active {
  cursor: grabbing;
}

.controls {
  display: flex;
  flex-direction: column;
  gap: 2rem;
  align-items: center;
}

.control-group {
  display: flex;
  gap: 1rem;
}

.btn {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 6px;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.btn:active {
  transform: translateY(0);
}

.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.btn-secondary {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
  color: white;
}

.info-panel {
  background: white;
  padding: 1.5rem;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  min-width: 300px;
}

.info-panel h3 {
  margin: 0 0 1rem 0;
  font-size: 1.2rem;
  color: #333;
  border-bottom: 2px solid #667eea;
  padding-bottom: 0.5rem;
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.5rem 0;
  border-bottom: 1px solid #f0f0f0;
}

.info-item:last-child {
  border-bottom: none;
}

.label {
  color: #666;
  font-weight: 500;
}

.value {
  color: #667eea;
  font-weight: 600;
  font-size: 1.1rem;
}
</style>