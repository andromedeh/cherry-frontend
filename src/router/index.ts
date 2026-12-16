import { defineRouter } from '#q-app';
import routes from './routes';
import {
  createMemoryHistory,
  createRouter,
  createWebHashHistory,
  createWebHistory,
} from 'vue-router';
import { useAuthStore } from '@/stores/auth-store';

export default defineRouter(({ store }) => {
  const createHistory = import.meta.env.QUASAR_SERVER
    ? createMemoryHistory
    : import.meta.env.QUASAR_VUE_ROUTER_MODE === 'history'
      ? createWebHistory
      : createWebHashHistory;

  const Router = createRouter({
    scrollBehavior: () => ({ left: 0, top: 0 }),
    routes,
    history: createHistory(import.meta.env.QUASAR_VUE_ROUTER_BASE),
  });

  const authOnlyRoutes = new Set(['login', 'register']);

  const alwaysPublicRoutes = new Set(['forgot-password', 'confirm-email']);

  Router.beforeEach((to) => {
    const authStore = useAuthStore(store);
    const routeName = typeof to.name === 'string' ? to.name : '';
    const isNotFoundRoute = to.matched.some(
      (record) => record.path === '/:catchAll(.*)*',
    );

    if (isNotFoundRoute || alwaysPublicRoutes.has(routeName)) {
      return true;
    }

    if (authOnlyRoutes.has(routeName)) {
      return authStore.isAuthenticated ? { name: 'library' } : true;
    }

    if (!authStore.isAuthenticated) {
      return { name: 'login' };
    }

    return true;
  });

  return Router;
});
