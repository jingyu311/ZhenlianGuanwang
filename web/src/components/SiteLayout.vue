<template>
  <div
    class="site-page"
    :style="{
      '--primary': site.theme?.primaryColor || '#1a6fb5',
      '--accent': site.theme?.accentColor || '#e85d04',
    }"
  >
    <header class="site-header">
      <div class="site-header-inner">
        <router-link to="/" class="site-logo" @click="closeMenu">
          <img v-if="site.logo" :src="site.logo" alt="" />
          <span>{{ site.siteName || '企业官网' }}</span>
        </router-link>
        <nav class="site-nav-desktop">
          <router-link
            v-for="item in navItems"
            :key="item.path"
            :to="item.path"
            :class="{ active: isActive(item.path) }"
          >
            {{ item.label }}
          </router-link>
        </nav>
        <button type="button" class="menu-toggle" aria-label="菜单" @click="menuOpen = !menuOpen">
          <span /><span /><span />
        </button>
      </div>
      <nav class="site-nav-mobile" :class="{ open: menuOpen }">
        <router-link
          v-for="item in navItems"
          :key="item.path"
          :to="item.path"
          :class="{ active: isActive(item.path) }"
          @click="closeMenu"
        >
          {{ item.label }}
        </router-link>
      </nav>
    </header>

    <main class="site-main">
      <slot />
    </main>

    <footer class="site-footer">
      <div class="site-footer-inner">
        <p>{{ site.footer?.copyright || `© ${new Date().getFullYear()} ${site.siteName}` }}</p>
        <p v-if="site.footer?.icp" class="icp">{{ site.footer.icp }}</p>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import { useRoute } from 'vue-router';
import { fetchSiteConfig } from '../api.js';

const props = defineProps({
  site: { type: Object, default: () => ({}) },
});

const route = useRoute();
const menuOpen = ref(false);
const localSite = ref({});

const site = computed(() => ({
  ...localSite.value,
  ...props.site,
}));

const navItems = computed(() =>
  (site.value.nav || []).filter((n) => n.enabled !== false)
);

function isActive(path) {
  if (path === '/') return route.path === '/';
  return route.path.startsWith(path);
}

function closeMenu() {
  menuOpen.value = false;
}

watch(() => route.path, closeMenu);

onMounted(async () => {
  if (Object.keys(props.site).length) return;
  try {
    const data = await fetchSiteConfig();
    const { _updatedAt, ...rest } = data;
    localSite.value = rest;
  } catch {
    /* 使用默认 */
  }
});
</script>
