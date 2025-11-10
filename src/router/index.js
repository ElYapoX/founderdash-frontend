import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

import AppLayout from '@/layouts/AppLayout.vue';
import PublicLayout from '@/layouts/PublicLayout.vue';

import LandingView from '../views/LandingView.vue';
import LoginView from '../views/LoginView.vue';
import RegisterView from '../views/RegisterView.vue';
import DashboardView from '../views/DashboardView.vue';
import NotFoundView from '../views/NotFoundView.vue';
import ReportDetailView from '../views/ReportDetailView.vue';
import SettingsLayout from '../views/Settings/SettingsLayout.vue';
import CategoriesView from '../views/Settings/CategoriesView.vue';
import RulesView from '../views/Settings/RulesView.vue';
import IntegrationsView from '../views/Settings/IntegrationsView.vue';
import UploadView from '../views/UploadView.vue';
import ColumnMappingView from '../views/ColumnMappingView.vue';
import CustomersView from '../views/CustomersView.vue';
import CustomerDetailView from '../views/CustomerDetailView.vue';
import ReportsView from '../views/ReportsView.vue';



const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes: [
    {
          path: '/',
          component: PublicLayout,
          children: [
              { path: '', name: 'landing', component: LandingView },
              { path: 'login', name: 'login', component: LoginView },
              { path: 'register', name: 'register', component: RegisterView },
              
          ]
    },
    {
          path: '/app',
          component: AppLayout,
          meta: { requiresAuth: true },
          children: [
              { path: '', redirect: { name: 'dashboard' } },
              { path: 'dashboard', name: 'dashboard', component: DashboardView },
              { path: 'reports', name: 'reports', component: ReportsView },
              { path: '/reports/upload', name: 'report-upload', component: UploadView },
              { path: '/reports/:id/mapping', name: 'report-mapping', component: ColumnMappingView, props: true },
              { path: '/reports/:id', name: 'report-detail', component: ReportDetailView, props: true },
              { path: '/customers', name: 'customers', component: CustomersView },
              { path: '/customers/:id', name: 'customer-detail', component: CustomerDetailView, props: true },
              { path: '/settings', component: SettingsLayout, children: [
                  { path: '', redirect: '/settings/categories', name: 'settings' }, 
                  {
                    path: 'categories',
                    name: 'settings-categories',
                    component: CategoriesView
                  },
                  {
                    path: 'rules',
                    name: 'settings-rules',
                    component: RulesView
                  },
                  {
                    path: 'integrations',
                    name: 'settings-integrations',
                    component: IntegrationsView
                  },
                ]
              },
              
          ]
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'NotFound',
      component: NotFoundView,
    },

    ],
});

router.beforeEach((to, from, next) => {
  const authStore = useAuthStore();
  const requiresAuth = to.meta.requiresAuth;
  const isPublicRoute = ['landing', 'login', 'register'].includes(to.name);

  if (requiresAuth && !authStore.isAuthenticated) {
    next({ name: 'login' });
  }
  else if (authStore.isAuthenticated && isPublicRoute) {
    next({ name: 'dashboard' });
  }
  else {
    next();
  }
});

export default router;
