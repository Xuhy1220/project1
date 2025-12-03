import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView
    },
    {
      path: '/physics',
      name: 'physics',
      component: () => import('../views/PhysicsView.vue')
    },
    {
      path: '/dashboard',
      name: 'dashboard',
      component: () => import('../views/ElectricityDashboardView.vue')
    },
    {
      path: '/rich-editor',
      name: 'richEditor',
      component: () => import('../views/RichEditor.vue')
    }
  ]
})

export default router
