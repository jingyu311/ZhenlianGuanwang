<template>
  <SiteLayout :site="site">
    <div v-if="loading" class="page-loading">加载中…</div>
    <template v-else>
      <section class="site-hero">
        <div class="site-hero-content">
          <h1>{{ about.title || '关于我们' }}</h1>
          <p>{{ about.intro }}</p>
        </div>
      </section>

      <section class="site-section">
        <div v-for="(sec, i) in about.sections || []" :key="i" class="about-block">
          <h3>{{ sec.title }}</h3>
          <p>{{ sec.content }}</p>
        </div>

        <div v-if="about.milestones?.length" class="about-block">
          <h3>发展历程</h3>
          <div class="timeline">
            <div v-for="(m, i) in about.milestones" :key="i" class="timeline-item">
              <span class="timeline-year">{{ m.year }}</span>
              <span class="timeline-text">{{ m.text }}</span>
            </div>
          </div>
        </div>
      </section>
    </template>
  </SiteLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import SiteLayout from '../../components/SiteLayout.vue';
import { fetchSiteConfig } from '../../api.js';

const loading = ref(true);
const site = ref({});
const about = computed(() => site.value.about || {});

onMounted(async () => {
  try {
    const data = await fetchSiteConfig();
    const { _updatedAt, ...rest } = data;
    site.value = rest;
    document.title = `${about.value.title || '关于我们'} - ${rest.siteName || ''}`;
  } finally {
    loading.value = false;
  }
});
</script>
