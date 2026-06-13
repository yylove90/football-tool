import { createRouter, createWebHashHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    component: () => import('@/layouts/MainLayout.vue'),
    children: [
      {
        path: '',
        name: 'Home',
        component: () => import('@/pages/Home/index.vue'),
        meta: { title: '比赛信息' }
      },
      {
        path: 'standings',
        name: 'Standings',
        component: () => import('@/pages/Standings/index.vue'),
        meta: { title: '联赛积分榜' }
      },
      {
        path: 'scorers',
        name: 'Scorers',
        component: () => import('@/pages/Scorers/index.vue'),
        meta: { title: '射手榜' }
      },
      {
        path: 'recent',
        name: 'RecentMatches',
        component: () => import('@/pages/RecentMatches/index.vue'),
        meta: { title: '最近比赛' }
      },
      {
        path: 'calendar',
        name: 'Calendar',
        component: () => import('@/pages/Calendar/index.vue'),
        meta: { title: '赛程日历' }
      },
      {
        path: 'visualization',
        name: 'Visualization',
        component: () => import('@/pages/Visualization/index.vue'),
        meta: { title: '可视化展示' }
      },
      {
        path: 'favorites',
        name: 'Favorites',
        component: () => import('@/pages/Favorites/index.vue'),
        meta: { title: '我的收藏' }
      },
      {
        path: 'dream-team',
        name: 'DreamTeam',
        component: () => import('@/pages/DreamTeam/index.vue'),
        meta: { title: '梦幻11人' }
      },
      {
        path: 'settings',
        name: 'Settings',
        component: () => import('@/pages/Settings/index.vue'),
        meta: { title: '设置' }
      },
      {
        path: 'match/:id',
        name: 'MatchDetail',
        component: () => import('@/pages/MatchDetail/index.vue'),
        meta: { title: '比赛详情' }
      },
      {
        path: 'team/:id',
        name: 'TeamDetail',
        component: () => import('@/pages/TeamDetail/index.vue'),
        meta: { title: '球队详情' }
      }
    ]
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

export default router
