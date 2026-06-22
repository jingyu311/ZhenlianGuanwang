<template>
  <div class="login-page">
    <div class="login-card">
      <h1>培训班单页 · 运营后台</h1>
      <p class="subtitle">请使用运营账号登录</p>
      <form @submit.prevent="onSubmit">
        <div class="form-group">
          <label>用户名</label>
          <input v-model="username" type="text" autocomplete="username" required />
        </div>
        <div class="form-group">
          <label>密码</label>
          <input v-model="password" type="password" autocomplete="current-password" required />
        </div>
        <p v-if="err" class="msg-error">{{ err }}</p>
        <button type="submit" class="btn btn-primary login-btn" :disabled="loading">
          {{ loading ? '登录中…' : '登录' }}
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { api, setAuth } from '../api.js';

const router = useRouter();
const username = ref('');
const password = ref('');
const loading = ref(false);
const err = ref('');

async function onSubmit() {
  err.value = '';
  loading.value = true;
  try {
    const { token, user } = await api.login(username.value, password.value);
    setAuth(token, user);
    router.push('/site/settings');
  } catch (e) {
    err.value = e.message;
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
}

.login-card {
  width: 100%;
  max-width: 400px;
  background: #fff;
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}

.login-card h1 {
  font-size: 1.25rem;
  margin-bottom: 0.25rem;
}

.subtitle {
  color: #888;
  font-size: 13px;
  margin-bottom: 1.5rem;
}

.login-btn {
  width: 100%;
  margin-top: 0.5rem;
  padding: 0.65rem;
}
</style>
