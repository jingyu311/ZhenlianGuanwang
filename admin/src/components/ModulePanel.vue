<template>
  <div class="card">
    <div class="card-head">
      <label class="enable-switch">
        <input v-model="mod.enabled" type="checkbox" />
        显示此模块
      </label>
    </div>
    <div v-show="mod.enabled !== false">
      <slot />
    </div>
  </div>
</template>

<script setup>
defineProps({
  mod: { type: Object, required: true },
});
</script>

<style scoped>
.card-head {
  margin-bottom: 1rem;
}

.enable-switch {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 500;
  cursor: pointer;
}
</style>
