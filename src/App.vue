<template>
  <div class="app">
    <header class="header">
      <h1>Physics Simulation</h1>
      <nav class="nav">
        <router-link to="/" class="nav-link" active-class="active">Home</router-link>
        <router-link to="/physics" class="nav-link" active-class="active">Physics Demo</router-link>
        <router-link to="/dashboard" class="nav-link" active-class="active">Electricity Dashboard</router-link>
        <router-link to="/rich-editor" class="nav-link" active-class="active">Rich Editor</router-link>
      </nav>
    </header>
    <main class="main">
      <router-view v-slot="{ Component }">
        <transition name="page" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </main>
  </div>
</template>

<script setup>
</script>

<style scoped>
.app {
  min-height: 100vh;
  background-color: #f5f5f5;
}

.header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 2rem 0;
  text-align: center;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.header h1 {
  margin: 0 0 1rem 0;
  font-size: 2rem;
  font-weight: 300;
}

.nav {
  display: flex;
  gap: 1rem;
  justify-content: center;
}

.nav-link {
  color: white;
  text-decoration: none;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  transition: background-color 0.3s ease;
}

.nav-link:hover {
  background-color: rgba(255, 255, 255, 0.1);
}

.nav-link.active {
  background-color: rgba(255, 255, 255, 0.2);
  font-weight: 500;
}

.main {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
}

/* 页面切换过渡动画 */
.page-enter-active,
.page-leave-active {
  transition: all 0.3s ease;
}

.page-enter-from,
.page-leave-to {
  opacity: 0;
  transform: translateY(10px);
}
</style>
