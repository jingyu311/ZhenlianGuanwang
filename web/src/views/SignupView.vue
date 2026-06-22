<template>
  <SiteLayout>
    <div
      class="signup-page"
    :style="{
      '--primary': theme.primaryColor,
      '--accent': theme.accentColor,
    }"
  >
    <header class="signup-header">
      <button type="button" class="back-btn" @click="router.back()">← 返回</button>
      <h1>填写报名信息</h1>
      <p v-if="price" class="signup-price">培训费用：<strong>¥{{ price }}</strong></p>
    </header>

    <form class="signup-form" @submit.prevent="onSubmit">
      <div class="form-field">
        <label>姓名 <span class="req">*</span></label>
        <input v-model="form.name" type="text" placeholder="请输入真实姓名" maxlength="20" />
      </div>
      <div class="form-field">
        <label>手机号 <span class="req">*</span></label>
        <input v-model="form.phone" type="tel" placeholder="11 位手机号" maxlength="11" />
      </div>
      <div class="form-field">
        <label>身份证号 <span class="req">*</span></label>
        <input v-model="form.idCard" type="text" placeholder="18 位身份证号" maxlength="18" />
      </div>
      <div class="form-field">
        <label>单位/公司</label>
        <input v-model="form.company" type="text" placeholder="选填" />
      </div>
      <div class="form-field">
        <label>职位</label>
        <input v-model="form.job" type="text" placeholder="选填" />
      </div>
      <div class="form-field">
        <label>邮箱</label>
        <input v-model="form.email" type="email" placeholder="选填" />
      </div>
      <div class="form-field">
        <label>备注</label>
        <textarea v-model="form.remark" rows="3" placeholder="选填，如有特殊需求请说明" />
      </div>

      <p v-if="err" class="form-error">{{ err }}</p>
      <p v-if="payTip" class="form-tip">{{ payTip }}</p>

      <div class="submit-bar">
        <button type="submit" class="submit-btn" :disabled="submitting">
          {{ submitting ? '提交中…' : '提交并支付' }}
        </button>
      </div>
    </form>
    </div>
  </SiteLayout>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import SiteLayout from '../components/SiteLayout.vue';
import {
  fetchTrainingConfig,
  trackEvent,
  submitSignup,
  saveOpenid,
  getOpenid,
  getWechatOAuthUrl,
  isWechatBrowser,
} from '../api.js';
import { invokeWechatPay, isValidPhone, isValidIdCard } from '../utils/pay.js';

const router = useRouter();
const route = useRoute();

const theme = ref({ primaryColor: '#1a6fb5', accentColor: '#e85d04' });
const price = ref(0);
const pageId = ref('default');
const submitting = ref(false);
const err = ref('');
const payTip = ref('');

const form = reactive({
  name: '',
  phone: '',
  idCard: '',
  company: '',
  job: '',
  email: '',
  remark: '',
});

function ensureWechatAuth() {
  const openidFromUrl = route.query.openid;
  if (openidFromUrl) {
    saveOpenid(String(openidFromUrl));
    router.replace({ path: '/training/signup', query: {} });
    return;
  }
  if (isWechatBrowser() && !getOpenid()) {
    const returnUrl = `${window.location.origin}/training/signup${window.location.search}`;
    window.location.href = getWechatOAuthUrl(returnUrl);
  }
}

async function handlePayment(result) {
  const { payment, signupId } = result;
  if (payment.type === 'jsapi') {
    payTip.value = '正在调起微信支付…';
    await invokeWechatPay(payment.params);
    router.replace({ path: '/training/pay/result', query: { signupId, status: 'success' } });
    return;
  }
  if (payment.type === 'mweb' && payment.url) {
    payTip.value = '正在跳转微信支付…';
    window.location.href = payment.url;
    return;
  }
  throw new Error('无法发起支付');
}

async function onSubmit() {
  err.value = '';
  payTip.value = '';

  if (!form.name.trim() || form.name.trim().length < 2) {
    err.value = '请输入 2～20 字姓名';
    return;
  }
  if (!isValidPhone(form.phone)) {
    err.value = '请输入正确的手机号';
    return;
  }
  if (!isValidIdCard(form.idCard)) {
    err.value = '请输入正确的身份证号';
    return;
  }

  submitting.value = true;
  try {
    const result = await submitSignup({
      ...form,
      idCard: form.idCard.trim().toUpperCase(),
      pageId: pageId.value,
    });
    await handlePayment(result);
  } catch (e) {
    if (e.needOAuth && isWechatBrowser()) {
      const returnUrl = `${window.location.origin}/training/signup`;
      window.location.href = getWechatOAuthUrl(returnUrl);
      return;
    }
    err.value = e.message || '提交失败，请稍后重试';
  } finally {
    submitting.value = false;
  }
}

onMounted(async () => {
  document.title = '填写报名信息';
  trackEvent('form_view', { pageId: pageId.value });

  try {
    const data = await fetchTrainingConfig();
    theme.value = data.theme || theme.value;
    pageId.value = data.pageId || 'default';
    const pricing = (data.modules || []).find((m) => m.type === 'pricing' && m.enabled !== false);
    price.value = pricing?.data?.price || 0;
    if (!data.payment?.enabled) {
      err.value = '支付功能未开启，请联系管理员配置微信支付';
    } else {
      ensureWechatAuth();
    }
  } catch (e) {
    err.value = e.message;
  }
});
</script>

<style scoped>
.signup-page {
  min-height: 100vh;
  background: #f5f6f8;
  padding-bottom: calc(80px + env(safe-area-inset-bottom, 0px));
}

.signup-header {
  background: linear-gradient(135deg, var(--primary) 0%, #0d4a7a 100%);
  color: #fff;
  padding: 1rem 1.25rem 1.25rem;
  padding-top: calc(1rem + env(safe-area-inset-top, 0px));
}

.back-btn {
  background: none;
  border: none;
  color: rgba(255, 255, 255, 0.9);
  font-size: 0.875rem;
  padding: 0;
  margin-bottom: 0.5rem;
  cursor: pointer;
}

.signup-header h1 {
  font-size: 1.25rem;
  font-weight: 700;
}

.signup-price {
  font-size: 0.875rem;
  margin-top: 0.35rem;
  opacity: 0.95;
}

.signup-price strong {
  font-size: 1.125rem;
  color: #ffd166;
}

.signup-form {
  padding: 1rem;
}

.form-field {
  margin-bottom: 0.875rem;
}

.form-field label {
  display: block;
  font-size: 0.875rem;
  color: #555;
  margin-bottom: 0.35rem;
  font-weight: 500;
}

.req {
  color: #e74c3c;
}

.form-field input,
.form-field textarea {
  width: 100%;
  padding: 0.65rem 0.75rem;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 1rem;
  background: #fff;
}

.form-field textarea {
  resize: vertical;
  min-height: 72px;
}

.form-error {
  color: #c0392b;
  font-size: 0.875rem;
  margin: 0.5rem 0;
}

.form-tip {
  color: var(--primary);
  font-size: 0.875rem;
  margin: 0.5rem 0;
}

.submit-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 0.75rem 1rem;
  padding-bottom: calc(0.75rem + env(safe-area-inset-bottom, 0px));
  background: #fff;
  box-shadow: 0 -2px 12px rgba(0, 0, 0, 0.08);
}

.submit-btn {
  width: 100%;
  height: 48px;
  border: none;
  border-radius: 24px;
  background: var(--accent);
  color: #fff;
  font-size: 1.0625rem;
  font-weight: 600;
  cursor: pointer;
}

.submit-btn:disabled {
  opacity: 0.65;
}
</style>
