import { createRouter, createWebHistory } from 'vue-router';
import HomeView from './views/site/HomeView.vue';
import AboutView from './views/site/AboutView.vue';
import ContactView from './views/site/ContactView.vue';
import DetailView from './views/DetailView.vue';
import SignupView from './views/SignupView.vue';
import PayResultView from './views/PayResultView.vue';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    { path: '/about', name: 'about', component: AboutView },
    { path: '/contact', name: 'contact', component: ContactView },
    { path: '/training', name: 'training', component: DetailView },
    { path: '/training/signup', name: 'signup', component: SignupView },
    { path: '/training/pay/result', name: 'payResult', component: PayResultView },
  ],
  scrollBehavior() {
    return { top: 0 };
  },
});

export default router;
