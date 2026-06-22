<template>
  <SitePageEditor title="首页内容" section="home">
    <template #default="{ config, home }">
      <div class="card">
        <h3 class="card-title">头图区域</h3>
        <div class="form-group">
          <label>背景图 URL（可选）</label>
          <input v-model="home.hero.cover" type="url" />
        </div>
        <div class="form-group">
          <label>主标题</label>
          <input v-model="home.hero.title" type="text" />
        </div>
        <div class="form-group">
          <label>副标题</label>
          <textarea v-model="home.hero.subtitle" rows="2" />
        </div>
      </div>
      <div class="card">
        <h3 class="card-title">公司简介</h3>
        <div class="form-group">
          <label>区块标题</label>
          <input v-model="home.intro.title" type="text" />
        </div>
        <div class="form-group">
          <label>内容</label>
          <textarea v-model="home.intro.content" rows="4" />
        </div>
      </div>
      <div class="card">
        <h3 class="card-title">优势亮点</h3>
        <div class="form-group">
          <label>区块标题</label>
          <input v-model="home.highlights.title" type="text" />
        </div>
        <div v-for="(item, i) in home.highlights.items" :key="i" class="list-item">
          <button type="button" class="remove-btn" @click="home.highlights.items.splice(i, 1)">删除</button>
          <div class="form-group">
            <label>图标</label>
            <input v-model="item.icon" type="text" />
          </div>
          <div class="form-group">
            <label>标题</label>
            <input v-model="item.title" type="text" />
          </div>
          <div class="form-group">
            <label>描述</label>
            <input v-model="item.desc" type="text" />
          </div>
        </div>
        <button type="button" class="btn btn-ghost" @click="home.highlights.items.push({ icon: '✓', title: '', desc: '' })">
          + 添加
        </button>
      </div>
    </template>
  </SitePageEditor>
</template>

<script setup>
import SitePageEditor from '../../components/SitePageEditor.vue';
</script>

<style scoped>
.list-item {
  border: 1px solid #eee;
  border-radius: 6px;
  padding: 0.75rem;
  margin-bottom: 0.75rem;
  position: relative;
}
.remove-btn {
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
  background: none;
  border: none;
  color: #e74c3c;
  cursor: pointer;
  font-size: 12px;
}
</style>
