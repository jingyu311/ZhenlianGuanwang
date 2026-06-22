<template>
  <div>
    <h2>微信支付配置</h2>
    <p class="form-hint" style="margin-bottom: 1rem">
      配置完成后，用户提交报名表单将自动跳转/调起微信支付。需在
      <a href="https://pay.weixin.qq.com" target="_blank" rel="noopener">微信商户平台</a>
      与公众号后台完成关联。
    </p>

    <div v-if="loadErr" class="msg-error">{{ loadErr }}</div>
    <div v-if="saveMsg" class="msg-success">{{ saveMsg }}</div>

    <div v-if="config" class="card">
      <div class="form-group">
        <label>
          <input v-model="config.enabled" type="checkbox" />
          启用微信支付
        </label>
      </div>
      <div class="form-group">
        <label>公众号 AppID</label>
        <input v-model="config.appId" type="text" placeholder="wx..." />
      </div>
      <div class="form-group">
        <label>公众号 AppSecret</label>
        <input v-model="config.appSecret" type="password" placeholder="用于 OAuth 获取 openid" />
      </div>
      <div class="form-group">
        <label>商户号 mchId</label>
        <input v-model="config.mchId" type="text" />
      </div>
      <div class="form-group">
        <label>API 密钥 apiKey（V2）</label>
        <input v-model="config.apiKey" type="password" placeholder="32 位商户 API 密钥" />
      </div>
      <div class="form-group">
        <label>支付结果通知 URL（notifyUrl）</label>
        <input v-model="config.notifyUrl" type="url" placeholder="https://api.example.com/api/pay/notify" />
        <p class="form-hint">须为公网 HTTPS，并在微信商户平台配置相同地址</p>
      </div>
      <div class="form-group">
        <label>支付完成回跳地址（returnUrl）</label>
        <input v-model="config.returnUrl" type="url" placeholder="https://h5.example.com/training/pay/result" />
        <p class="form-hint">H5 支付（非微信内浏览器）完成后跳回此页</p>
      </div>
      <div class="form-group">
        <label>OAuth 回调域名说明</label>
        <p class="form-hint">
          请在公众号后台「网页授权域名」中配置 API 域名；OAuth 回调路径为
          <code>/api/wechat/callback</code>
        </p>
      </div>
      <div class="form-group">
        <label>H5 支付场景名称</label>
        <input v-model="config.wapName" type="text" />
      </div>
      <button type="button" class="btn btn-primary" :disabled="saving" @click="save">
        {{ saving ? '保存中…' : '保存配置' }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { api } from '../api.js';

const config = ref(null);
const loadErr = ref('');
const saveMsg = ref('');
const saving = ref(false);

onMounted(async () => {
  try {
    const { config: c } = await api.getPaymentConfig();
    config.value = c;
  } catch (e) {
    loadErr.value = e.message;
  }
});

async function save() {
  loadErr.value = '';
  saveMsg.value = '';
  saving.value = true;
  try {
    await api.savePaymentConfig(config.value);
    saveMsg.value = '支付配置已保存';
  } catch (e) {
    loadErr.value = e.message;
  } finally {
    saving.value = false;
  }
}
</script>

<style scoped>
h2 {
  font-size: 1.25rem;
  margin-bottom: 0.5rem;
}

code {
  background: #f0f0f0;
  padding: 0.1rem 0.35rem;
  border-radius: 4px;
  font-size: 12px;
}
</style>
