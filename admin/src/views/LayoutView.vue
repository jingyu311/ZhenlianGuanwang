<template>
  <div class="layout">
    <aside class="sidebar">
      <div class="brand">企业官网 · 运营后台</div>
      <nav>
        <div class="nav-group">官网管理</div>
        <router-link to="/site/settings">站点设置</router-link>
        <router-link to="/site/home">首页内容</router-link>
        <router-link to="/site/about">关于我们</router-link>
        <router-link to="/site/contact">联系我们</router-link>
        <div class="nav-group">培训管理</div>
        <router-link to="/training/content">培训详情</router-link>
        <router-link to="/signups">报名管理</router-link>
        <router-link to="/payment">支付配置</router-link>
        <div class="nav-group">系统</div>
        <router-link to="/stats">数据统计</router-link>
        <router-link v-if="user?.role === 'admin'" to="/users">用户管理</router-link>
      </nav>
      <div class="sidebar-foot">
        <span>{{ user?.username }}（{{ roleLabel }}）</span>
        <button type="button" class="link-btn" @click="logout">退出</button>
      </div>
    </aside>
    <main class="main">
      <router-view />
    </main>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { getStoredUser, clearAuth } from '../api.js';

const router = useRouter();
const user = computed(() => getStoredUser());
const roleLabel = computed(() => (user.value?.role === 'admin' ? '管理员' : '编辑'));

function logout() {
  clearAuth();
  router.push('/login');
}
</script>

<style scoped>
.layout {
  display: flex;
  min-height: 100vh;
}

.sidebar {
  width: 220px;
  background: #1a2b3c;
  color: #fff;
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
}

.brand {
  padding: 1.25rem 1rem;
  font-weight: 700;
  font-size: 14px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  line-height: 1.4;
}

.nav-group {
  padding: 0.75rem 1rem 0.25rem;
  font-size: 11px;
  color: rgba(255, 255, 255, 0.45);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.sidebar nav {
  flex: 1;
  padding: 0.25rem 0 0.75rem;
}

.sidebar nav a {
  display: block;
  padding: 0.55rem 1rem;
  color: rgba(255, 255, 255, 0.75);
  text-decoration: none;
  font-size: 13px;
}

.sidebar nav a.router-link-active {
  background: rgba(255, 255, 255, 0.12);
  color: #fff;
}

.sidebar-foot {
  padding: 1rem;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.link-btn {
  background: none;
  border: none;
  color: #6eb5ff;
  cursor: pointer;
  font-size: 12px;
  margin-top: 0.35rem;
  padding: 0;
}

.main {
  flex: 1;
  padding: 1.5rem;
  overflow: auto;
}

@media (max-width: 768px) {
  .layout {
    flex-direction: column;
  }
  .sidebar {
    width: 100%;
  }
  .sidebar nav {
    display: flex;
    flex-wrap: wrap;
    padding: 0;
  }
  .nav-group {
    width: 100%;
  }
  .sidebar nav a {
    flex: 1 1 40%;
    text-align: center;
    font-size: 12px;
  }
}
</style>
