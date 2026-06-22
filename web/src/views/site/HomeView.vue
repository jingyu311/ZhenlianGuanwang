<template>
  <SiteLayout :site="site">
    <div v-if="loading" class="page-loading">加载中…</div>
    <template v-else>
      <section
        class="site-hero"
        :class="{ cover: home.hero?.cover }"
        :style="home.hero?.cover ? { backgroundImage: `url(${home.hero.cover})` } : {}"
      >
        <div class="site-hero-content">
          <h1>{{ home.hero?.title }}</h1>
          <p>{{ home.hero?.subtitle }}</p>
        </div>
      </section>

      <section class="site-section">
        <h2 class="site-section-title">{{ home.intro?.title || '公司简介' }}</h2>
        <p class="site-intro-text">{{ home.intro?.content }}</p>
      </section>

      <section class="site-section" style="padding-top: 0">
        <h2 class="site-section-title">{{ home.highlights?.title || '我们的优势' }}</h2>
        <div class="site-cards">
          <div v-for="(item, i) in home.highlights?.items || []" :key="i" class="site-card">
            <div class="site-card-icon">{{ item.icon }}</div>
            <h3>{{ item.title }}</h3>
            <p>{{ item.desc }}</p>
          </div>
        </div>
      </section>
    </template>
  </SiteLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import SiteLayout from '../../components/SiteLayout.vue';
import { fetchSiteConfig, saveSource, getSourceFromUrl } from '../../api.js';

const loading = ref(true);
const site = ref({});

const home = computed(() => site.value.home || {});

onMounted(async () => {
  const src = getSourceFromUrl();
  if (src) saveSource(src);
  try {
    const data = await fetchSiteConfig();
    const { _updatedAt, ...rest } = data;
    site.value = rest;
    document.title = rest.seo?.title || rest.siteName || '首页';
  } finally {
    loading.value = false;
  }
});
</script>
