import { createRouter, createWebHashHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'home',
    component: () => import('../pages/HomePage.vue')
  },
  {
    path: '/type/:articleId',
    name: 'typing',
    component: () => import('../pages/TypingPage.vue'),
    props: true
  },
  {
    path: '/read/:articleId',
    name: 'reading',
    component: () => import('../pages/ReadingPage.vue'),
    props: true
  },
  {
    path: '/settings',
    name: 'settings',
    component: () => import('../pages/SettingsPage.vue')
  },
  {
    path: '/error',
    name: 'error',
    component: () => import('../pages/ErrorPage.vue')
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/'
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

export default router
