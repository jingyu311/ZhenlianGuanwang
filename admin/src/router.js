import { createRouter, createWebHistory } from 'vue-router';
import { getStoredUser } from './api.js';
import LoginView from './views/LoginView.vue';
import LayoutView from './views/LayoutView.vue';
import ContentView from './views/ContentView.vue';
import StatsView from './views/StatsView.vue';
import SignupsView from './views/SignupsView.vue';
import PaymentView from './views/PaymentView.vue';
import UsersView from './views/UsersView.vue';
import SiteSettingsView from './views/site/SiteSettingsView.vue';
import SiteHomeView from './views/site/SiteHomeView.vue';
import SiteAboutView from './views/site/SiteAboutView.vue';
import SiteContactView from './views/site/SiteContactView.vue';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/login', name: 'login', component: LoginView, meta: { guest: true } },
    {
      path: '/',
      component: LayoutView,
      meta: { requiresAuth: true },
      children: [
        { path: '', redirect: '/site/settings' },
        { path: 'site/settings', name: 'siteSettings', component: SiteSettingsView },
        { path: 'site/home', name: 'siteHome', component: SiteHomeView },
        { path: 'site/about', name: 'siteAbout', component: SiteAboutView },
        { path: 'site/contact', name: 'siteContact', component: SiteContactView },
        { path: 'training/content', name: 'trainingContent', component: ContentView },
        { path: 'content', redirect: '/training/content' },
        { path: 'signups', name: 'signups', component: SignupsView },
        { path: 'payment', name: 'payment', component: PaymentView },
        { path: 'stats', name: 'stats', component: StatsView },
        { path: 'users', name: 'users', component: UsersView, meta: { adminOnly: true } },
      ],
    },
  ],
});

router.beforeEach((to) => {
  const user = getStoredUser();
  if (to.meta.requiresAuth && !user) return '/login';
  if (to.meta.guest && user) return '/site/settings';
  if (to.meta.adminOnly && user?.role !== 'admin') return '/site/settings';
  return true;
});

export default router;
