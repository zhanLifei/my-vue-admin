import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/users' },
    {
      path: '/users',
      name: 'users',
      component: () => import('../views/UserManagement.vue'),
      meta: { title: '用户管理' },
    },
    {
      path: '/tree',
      name: 'tree',
      component: () => import('../views/TreeNodeManagement.vue'),
      meta: { title: '组织架构' },
    },
    {
      path: '/list-table',
      name: 'list-table',
      component: () => import('../views/ListTableManagement.vue'),
      meta: { title: '列表台账' },
    },
  ],
})

router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} - Java Demo` : 'Java Demo'
})

export default router
