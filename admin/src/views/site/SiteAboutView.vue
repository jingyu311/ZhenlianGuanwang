<template>
  <SitePageEditor title="关于我们">
    <template #default="{ about }">
      <div class="card">
        <div class="form-group">
          <label>页面标题</label>
          <input v-model="about.title" type="text" />
        </div>
        <div class="form-group">
          <label>导语</label>
          <textarea v-model="about.intro" rows="4" />
        </div>
      </div>
      <div class="card">
        <h3 class="card-title">内容区块</h3>
        <div v-for="(sec, i) in about.sections" :key="i" class="list-item">
          <button type="button" class="remove-btn" @click="about.sections.splice(i, 1)">删除</button>
          <div class="form-group">
            <label>标题</label>
            <input v-model="sec.title" type="text" />
          </div>
          <div class="form-group">
            <label>内容</label>
            <textarea v-model="sec.content" rows="3" />
          </div>
        </div>
        <button type="button" class="btn btn-ghost" @click="about.sections.push({ title: '', content: '' })">
          + 添加区块
        </button>
      </div>
      <div class="card">
        <h3 class="card-title">发展历程</h3>
        <div v-for="(m, i) in about.milestones" :key="i" class="list-item">
          <button type="button" class="remove-btn" @click="about.milestones.splice(i, 1)">删除</button>
          <div class="form-group">
            <label>年份</label>
            <input v-model="m.year" type="text" />
          </div>
          <div class="form-group">
            <label>事件</label>
            <input v-model="m.text" type="text" />
          </div>
        </div>
        <button type="button" class="btn btn-ghost" @click="about.milestones.push({ year: '', text: '' })">
          + 添加节点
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
