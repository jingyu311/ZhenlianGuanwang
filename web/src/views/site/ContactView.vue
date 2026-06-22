<template>
  <SiteLayout :site="site">
    <div v-if="loading" class="page-loading">加载中…</div>
    <template v-else>
      <section class="site-hero">
        <div class="site-hero-content">
          <h1>{{ contact.title || '联系我们' }}</h1>
        </div>
      </section>

      <section class="site-section">
        <div class="contact-grid">
          <div class="contact-item">
            <label>地址</label>
            <p>{{ contact.address || '—' }}</p>
          </div>
          <div class="contact-item">
            <label>电话</label>
            <p>
              <a v-if="contact.phone" :href="`tel:${contact.phone}`">{{ contact.phone }}</a>
              <span v-else>—</span>
            </p>
          </div>
          <div class="contact-item">
            <label>邮箱</label>
            <p>
              <a v-if="contact.email" :href="`mailto:${contact.email}`">{{ contact.email }}</a>
              <span v-else>—</span>
            </p>
          </div>
          <div class="contact-item">
            <label>工作时间</label>
            <p>{{ contact.workTime || '—' }}</p>
          </div>
        </div>
        <p v-if="contact.note" class="contact-note">{{ contact.note }}</p>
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
const contact = computed(() => site.value.contact || {});

onMounted(async () => {
  try {
    const data = await fetchSiteConfig();
    const { _updatedAt, ...rest } = data;
    site.value = rest;
    document.title = `${contact.value.title || '联系我们'} - ${rest.siteName || ''}`;
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
a {
  color: var(--primary);
}
</style>
