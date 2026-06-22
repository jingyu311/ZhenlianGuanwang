<template>
  <div>
    <div class="page-head">
      <h2>站点设置</h2>
      <div class="actions">
        <a :href="previewUrl" target="_blank" rel="noopener" class="btn btn-ghost">预览官网</a>
        <button type="button" class="btn btn-primary" :disabled="saving" @click="save">
          {{ saving ? '保存中…' : '保存' }}
        </button>
      </div>
    </div>
    <p v-if="loadErr" class="msg-error">{{ loadErr }}</p>
    <p v-if="saveMsg" class="msg-success">{{ saveMsg }}</p>

    <div v-if="config" class="card">
      <div class="form-group">
        <label>站点名称</label>
        <input v-model="config.siteName" type="text" />
      </div>
      <div class="form-group">
        <label>Logo URL（可选）</label>
        <input v-model="config.logo" type="url" placeholder="https://..." />
      </div>
      <div class="form-group">
        <label>主题主色</label>
        <input v-model="config.theme.primaryColor" type="color" />
      </div>
      <div class="form-group">
        <label>强调色</label>
        <input v-model="config.theme.accentColor" type="color" />
      </div>
      <h3 class="card-title" style="margin-top: 1rem">SEO</h3>
      <div class="form-group">
        <label>页面标题</label>
        <input v-model="config.seo.title" type="text" />
      </div>
      <div class="form-group">
        <label>描述</label>
        <textarea v-model="config.seo.description" rows="2" />
      </div>
      <div class="form-group">
        <label>关键词</label>
        <input v-model="config.seo.keywords" type="text" />
      </div>
      <h3 class="card-title" style="margin-top: 1rem">页脚</h3>
      <div class="form-group">
        <label>版权信息</label>
        <input v-model="config.footer.copyright" type="text" />
      </div>
      <div class="form-group">
        <label>ICP 备案号（可选）</label>
        <input v-model="config.footer.icp" type="text" />
      </div>
      <h3 class="card-title" style="margin-top: 1rem">导航菜单</h3>
      <p class="form-hint">「培训报名」指向 /training，建议保持开启</p>
      <div v-for="(item, i) in config.nav" :key="i" class="nav-row">
        <input v-model="item.label" type="text" placeholder="名称" />
        <input v-model="item.path" type="text" placeholder="路径" readonly />
        <label><input v-model="item.enabled" type="checkbox" /> 显示</label>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { api } from '../../api.js';

const previewUrl = import.meta.env.VITE_PREVIEW_URL || 'http://localhost:5173';
const config = ref(null);
const loadErr = ref('');
const saveMsg = ref('');
const saving = ref(false);

onMounted(async () => {
  try {
    const { config: c } = await api.getSiteConfig();
    if (!c.theme) c.theme = { primaryColor: '#1a6fb5', accentColor: '#e85d04' };
    if (!c.seo) c.seo = { title: '', description: '', keywords: '' };
    if (!c.footer) c.footer = { copyright: '', icp: '' };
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
    await api.saveSiteConfig(config.value);
    saveMsg.value = '已保存';
  } catch (e) {
    loadErr.value = e.message;
  } finally {
    saving.value = false;
  }
}
</script>

<style scoped>
.page-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
  flex-wrap: wrap;
  gap: 0.75rem;
}
.page-head h2 { font-size: 1.25rem; }
.actions { display: flex; gap: 0.5rem; }
.nav-row {
  display: flex;
  gap: 0.5rem;
  align-items: center;
  margin-bottom: 0.5rem;
  flex-wrap: wrap;
}
.nav-row input[type='text'] {
  flex: 1;
  min-width: 120px;
  padding: 0.4rem 0.6rem;
  border: 1px solid #ddd;
  border-radius: 6px;
}
</style>
