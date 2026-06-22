<template>
  <SiteLayout>
    <div class="result-page">
    <div v-if="loading" class="result-card">查询支付结果…</div>
    <div v-else class="result-card">
      <div class="result-icon">{{ paid ? '✓' : '…' }}</div>
      <h1>{{ paid ? '支付成功' : '支付处理中' }}</h1>
      <p class="result-desc">
        {{ paid ? '报名已完成，工作人员将尽快与您联系确认。' : '如已完成支付，请稍候刷新；未支付可返回重新报名。' }}
      </p>
      <button type="button" class="result-btn" @click="router.push('/training')">返回培训详情</button>
      <button type="button" class="result-btn ghost" @click="router.push('/')">返回官网首页</button>
      <button v-if="!paid && signupId" type="button" class="result-btn secondary" @click="checkStatus">
        刷新支付状态
      </button>
    </div>
    </div>
  </SiteLayout>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import SiteLayout from '../components/SiteLayout.vue';
import { fetchSignupStatus } from '../api.js';

const route = useRoute();
const router = useRouter();
const loading = ref(true);
const paid = ref(false);
const signupId = ref(route.query.signupId || '');

async function checkStatus() {
  if (!signupId.value) return;
  loading.value = true;
  try {
    const data = await fetchSignupStatus(signupId.value);
    paid.value = data.payStatus === 'paid';
  } finally {
    loading.value = false;
  }
}

onMounted(async () => {
  document.title = '支付结果';
  if (route.query.status === 'success') {
    paid.value = true;
    loading.value = false;
    if (signupId.value) await checkStatus();
    return;
  }
  await checkStatus();
});
</script>

<style scoped>
.result-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.5rem;
  background: #f5f6f8;
}

.result-card {
  background: #fff;
  border-radius: 16px;
  padding: 2rem 1.5rem;
  text-align: center;
  width: 100%;
  max-width: 360px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}

.result-icon {
  width: 64px;
  height: 64px;
  line-height: 64px;
  border-radius: 50%;
  background: #27ae60;
  color: #fff;
  font-size: 2rem;
  margin: 0 auto 1rem;
}

.result-card h1 {
  font-size: 1.375rem;
  margin-bottom: 0.75rem;
}

.result-desc {
  color: #666;
  font-size: 0.9375rem;
  line-height: 1.65;
  margin-bottom: 1.5rem;
}

.result-btn {
  display: block;
  width: 100%;
  height: 44px;
  border: none;
  border-radius: 22px;
  background: #1a6fb5;
  color: #fff;
  font-size: 1rem;
  margin-bottom: 0.5rem;
  cursor: pointer;
}

.result-btn.ghost {
  background: #fff;
  border: 1px solid #ddd;
  color: #333;
}

.result-btn.secondary {
  background: #fff;
  border: 1px solid #ddd;
  color: #333;
}
</style>
