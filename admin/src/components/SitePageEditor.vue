<template>
  <div>
    <div class="page-head">
      <h2>{{ title }}</h2>
      <div class="actions">
        <a :href="previewUrl" target="_blank" rel="noopener" class="btn btn-ghost">预览官网</a>
        <button type="button" class="btn btn-primary" :disabled="saving" @click="save">
          {{ saving ? '保存中…' : '保存' }}
        </button>
      </div>
    </div>
    <p v-if="loadErr" class="msg-error">{{ loadErr }}</p>
    <p v-if="saveMsg" class="msg-success">{{ saveMsg }}</p>
    <slot v-if="config" :config="config" :home="config.home" :about="config.about" :contact="config.contact" />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { api } from '../api.js';

defineProps({
  title: { type: String, required: true },
  section: { type: String, default: '' },
});

const previewUrl = import.meta.env.VITE_PREVIEW_URL || 'http://localhost:5173';
const config = ref(null);
const loadErr = ref('');
const saveMsg = ref('');
const saving = ref(false);

onMounted(async () => {
  try {
    const { config: c } = await api.getSiteConfig();
    if (!c.home) c.home = { hero: {}, intro: {}, highlights: { items: [] } };
    if (!c.home.hero) c.home.hero = {};
    if (!c.home.intro) c.home.intro = {};
    if (!c.about) c.about = { sections: [], milestones: [] };
    if (!c.contact) c.contact = {};
    if (!c.home.highlights) c.home.highlights = { title: '', items: [] };
    if (!c.home.highlights.items) c.home.highlights.items = [];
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

defineExpose({ config });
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
</style>
