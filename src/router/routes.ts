import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    path: '/auth',
    component: () => import('@/layouts/AuthLayout.vue'),
    children: [
      { path: '', redirect: { name: 'login' } },
      { path: 'login', name: 'login', component: () => import('@/pages/auth/LoginPage.vue') },
      { path: 'cadastro', name: 'register', component: () => import('@/pages/auth/RegisterPage.vue') },
      { path: 'redefinicao-de-senha', name: 'forgot-password', component: () => import('@/pages/auth/ResetPasswordPage.vue') },
      { path: 'confirmar-email', name: 'confirm-email', component: () => import('@/pages/auth/ConfirmEmailPage.vue') },
    ],
  },
  {
    path: '/',
    component: () => import('@/layouts/MainLayout.vue'),
    children: [
      { path: '', name: 'library', component: () => import('@/pages/LibraryPage.vue') },
      { path: 'estante/:id', name: 'shelf', component: () => import('@/pages/ShelfPage.vue') },
      { path: 'meus-dados', name: 'profile', component: () => import('@/pages/ProfilePage.vue') },
    ],
  },
  {
    path: '/:catchAll(.*)*',
    component: () => import('@/pages/ErrorNotFound.vue'),
  },

];

export default routes;
