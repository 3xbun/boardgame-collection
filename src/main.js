import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import { createRouter, createWebHistory } from 'vue-router'

import Dashboard from './views/Dashboard.vue';
import AddGame from './views/AddGame.vue';
import Admin from './components/Admin.vue';
import Plays from './views/Plays.vue';
import Picker from './views/Picker.vue';
import Loans from './views/Loans.vue';
import Stats from './views/Stats.vue';
import Session from './views/Session.vue';
import Labels from './views/Labels.vue';
import { i18n } from './i18n.js';

const routes = [
  { path: '/', component: Dashboard },
  { path: '/dashboard', component: Dashboard },
  { path: '/add', component: AddGame },
  { path: '/admin', component: Admin },
  { path: '/plays', component: Plays },
  { path: '/picker', component: Picker },
  { path: '/loans', component: Loans },
  { path: '/stats', component: Stats },
  { path: '/session', component: Session },
  { path: '/labels', component: Labels },
  { path: '/:pathMatch(.*)*', redirect: '/' },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 };
  },
})

createApp(App).use(router).use(i18n).mount('#app')

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch((err) => console.warn('SW registration failed', err));
  });
}
