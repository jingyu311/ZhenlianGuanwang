<template>
  <SiteLayout>
    <div v-if="loading" class="page-loading">加载中…</div>
    <div v-else-if="error" class="page-error">{{ error }}</div>
    <div
      v-else
      class="page training-page"
      :style="{
        '--primary': config.theme?.primaryColor || '#1a6fb5',
        '--accent': config.theme?.accentColor || '#e85d04',
      }"
    >
    <template v-for="(mod, idx) in enabledModules" :key="idx">
      <header v-if="mod.type === 'hero'" class="hero">
        <img v-if="mod.data.cover" :src="mod.data.cover" class="hero-cover" alt="" />
        <h1>{{ mod.data.title }}</h1>
        <p v-if="mod.data.subtitle" class="hero-sub">{{ mod.data.subtitle }}</p>
        <div v-if="mod.data.tags?.length" class="hero-tags">
          <span v-for="(t, i) in mod.data.tags" :key="i">{{ t }}</span>
        </div>
      </header>

      <section v-else-if="mod.type === 'highlights'" class="section">
        <h2 class="section-title">{{ mod.data.title || '课程亮点' }}</h2>
        <div class="highlight-grid">
          <div v-for="(item, i) in mod.data.items" :key="i" class="highlight-item">
            <span class="highlight-icon">{{ item.icon || '✓' }}</span>
            <span>{{ item.text }}</span>
          </div>
        </div>
      </section>

      <section v-else-if="mod.type === 'outline'" class="section">
        <h2 class="section-title">{{ mod.data.title || '课程大纲' }}</h2>
        <div
          v-for="(item, i) in mod.data.items"
          :key="i"
          class="outline-item"
          :class="{ open: openOutline === i }"
        >
          <div class="outline-head" @click="toggleOutline(i)">
            <span>{{ item.title }}</span>
            <span class="outline-arrow">▼</span>
          </div>
          <div class="outline-body">{{ item.content }}</div>
        </div>
      </section>

      <section v-else-if="mod.type === 'teachers'" class="section">
        <h2 class="section-title">{{ mod.data.title || '讲师介绍' }}</h2>
        <div v-for="(t, i) in mod.data.list" :key="i" class="teacher-card">
          <img v-if="t.avatar" :src="t.avatar" class="teacher-avatar" :alt="t.name" />
          <div v-else class="teacher-avatar placeholder">👤</div>
          <div>
            <div class="teacher-name">{{ t.name }}</div>
            <div v-if="t.title" class="teacher-title">{{ t.title }}</div>
            <div class="teacher-bio">{{ t.bio }}</div>
          </div>
        </div>
      </section>

      <section v-else-if="mod.type === 'schedule'" class="section">
        <h2 class="section-title">{{ mod.data.title || '培训安排' }}</h2>
        <div class="info-row">
          <span class="info-label">培训日期</span>
          <span class="info-value">{{ mod.data.startDate }} 至 {{ mod.data.endDate }}</span>
        </div>
        <div v-if="mod.data.timeRange" class="info-row">
          <span class="info-label">上课时间</span>
          <span class="info-value">{{ mod.data.timeRange }}</span>
        </div>
        <div v-if="mod.data.mode" class="info-row">
          <span class="info-label">培训形式</span>
          <span class="info-value">{{ mod.data.mode }}</span>
        </div>
        <div v-if="mod.data.address" class="info-row">
          <span class="info-label">培训地点</span>
          <span class="info-value">{{ mod.data.address }}</span>
        </div>
      </section>

      <section v-else-if="mod.type === 'pricing'" class="section">
        <h2 class="section-title">{{ mod.data.title || '收费标准' }}</h2>
        <div class="price-box">
          <div class="price-current">
            ¥{{ mod.data.price }}<small>{{ mod.data.unit || '元/人' }}</small>
          </div>
          <div v-if="mod.data.originalPrice" class="price-original">
            原价 ¥{{ mod.data.originalPrice }}
          </div>
          <p v-if="mod.data.note" class="price-note">{{ mod.data.note }}</p>
        </div>
      </section>

      <section v-else-if="mod.type === 'notice'" class="section">
        <h2 class="section-title">{{ mod.data.title || '报名须知' }}</h2>
        <div class="notice-content" v-html="mod.data.html"></div>
      </section>
    </template>

    <div v-if="config.cta" class="cta-bar">
      <div v-if="pricingModule" class="price-hint">
        <strong>¥{{ pricingModule.data.price }}</strong>
        {{ pricingModule.data.unit || '元起' }}
      </div>
      <button type="button" class="cta-btn" @click="onCtaClick">
        {{ config.cta.text || '立即报名' }}
      </button>
    </div>
    </div>
  </SiteLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import SiteLayout from '../components/SiteLayout.vue';
import { fetchTrainingConfig, trackEvent, saveSource, getSourceFromUrl } from '../api.js';

const router = useRouter();
const loading = ref(true);
const error = ref('');
const config = ref({});
const openOutline = ref(0);

const enabledModules = computed(() =>
  (config.value.modules || []).filter((m) => m.enabled !== false)
);

const pricingModule = computed(() =>
  enabledModules.value.find((m) => m.type === 'pricing')
);

function toggleOutline(i) {
  openOutline.value = openOutline.value === i ? -1 : i;
}

function onCtaClick() {
  trackEvent('cta_click', {
    pageId: config.value.pageId || 'training',
    extra: { button: 'bottom_cta' },
  });
  router.push('/training/signup');
}

onMounted(async () => {
  const src = getSourceFromUrl();
  if (src) saveSource(src);
  try {
    const data = await fetchTrainingConfig();
    const { _updatedAt, payment, ...rest } = data;
    config.value = rest;
    if (rest.pageTitle) document.title = `${rest.pageTitle} - 培训报名`;
    trackEvent('page_view', { pageId: rest.pageId || 'training' });
    const firstOutline = (rest.modules || []).findIndex((m) => m.type === 'outline' && m.enabled !== false);
    if (firstOutline >= 0) openOutline.value = 0;
  } catch (e) {
    error.value = e.message || '页面加载失败，请稍后重试';
  } finally {
    loading.value = false;
  }
});
</script>
