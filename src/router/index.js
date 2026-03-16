import { createRouter, createWebHistory } from 'vue-router'
import BackendLayout from '../components/Backendlayout.vue'
import Authlayout from '../components/Authlayout.vue'
import FrontendLayout from '../components/FrontendLayout.vue'
const backendRoutes = [
  {
    path: '/back/',
    redirect: '/back/dashboard',
    component: BackendLayout,
    children: [
      {
        path: 'dashboard',
        name: 'dashboard',
        component: () => import('@/views/Backend/Dashboard.vue'),
        meta: {
          title: '数据分析',
          icon: 'PieChart'
        }
      },
      {
        path: 'knowledge',
        name: 'knowledge',
        component: () => import('@/views/Backend/Knowledge.vue'),
        meta: {
          title: '知识文章',
          icon: 'ChatLineSquare'
        }
      },
      {
        name: 'consulation',
        path: 'consulation',
        component: () => import('@/views/Backend/Consulation.vue'),
        meta: {
          title: '咨询记录',
          icon: 'Message'
        }
      },
      {
        path: 'emotional',
        name: 'emotional',
        component: () => import('@/views/Backend/Emotional.vue'), 
        meta: {
          title: '情绪日志',
          icon: 'User'
        }
      }
    ]
  },
  {
    path: '/auth/',
    component: Authlayout,
    children: [
      {
        path: 'login',
        name: 'login',
        component: () => import('@/views/Auth/Login.vue'),
        meta: {
          title: '登录',
          icon: 'Login'
        }
      },
      {
        path: 'register',
        name: 'register',
        component: () => import('@/views/Auth/Register.vue'),
        meta: {
          title: '注册',
          icon: 'Register'
        }
      }
    ]
  }
]
const frontendRoutes = [
  {
    path: '/',
    component: FrontendLayout,
    children: [
      {
        path: 'consultation',
        component: () => import('@/views/Frontend/Consulation.vue'),
        meta: {
          title: 'AI咨询',
        }
      },
      {
        path: 'emotion-diary',
        component: () => import('@/views/Frontend/EmotionDiary.vue'),
        meta: {
          title: '情绪日志',
        }
      },
   {
        path: 'knowledge',
        component: () => import('@/views/Frontend/Knowledge.vue'),
        meta: {
          title: '知识库',
        }
      },
      {
        path: 'knowledge/article/:id',
        component: () => import('@/views/Frontend/articleDetail.vue'),
        meta: {
          title: '知识库详情',
        },
        props: true
      }
    ]
  }
] 
const router = createRouter({
  history: createWebHistory(),
  routes: [...backendRoutes, ...frontendRoutes]
})
//路由前置守卫
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')
 if(token){
  const userInfo = JSON.parse(localStorage.getItem('userInfo'))
  if(userInfo.userType === 2){
    if(to.path.startsWith('/back/')){
      next()
    }else{
      next('/back/dashboard')
    }
  }else if(userInfo.userType === 1){
    if(to.path.startsWith('/back')||to.path.startsWith('/auth')){
      next('/')
    }else{
      next()
    }
  }
 }
else {
  if(to.path.startsWith('/back')) {
    next('auth/login')
  } else {
    next()
  }
}
})
export default router