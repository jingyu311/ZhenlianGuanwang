<template>
  <SitePageEditor title="联系我们">
    <template #default="{ contact }">
      <div class="card">
        <div class="form-group">
          <label>页面标题</label>
          <input v-model="contact.title" type="text" />
        </div>
        <div class="form-group">
          <label>地址</label>
          <input v-model="contact.address" type="text" />
        </div>
        <div class="form-group">
          <label>电话</label>
          <input v-model="contact.phone" type="text" />
        </div>
        <div class="form-group">
          <label>邮箱</label>
          <input v-model="contact.email" type="email" />
        </div>
        <div class="form-group">
          <label>工作时间</label>
          <input v-model="contact.workTime" type="text" />
        </div>
        <div class="form-group">
          <label>补充说明</label>
          <textarea v-model="contact.note" rows="3" />
        </div>
      </div>
    </template>
  </SitePageEditor>
</template>

<script setup>
import SitePageEditor from '../../components/SitePageEditor.vue';
</script>
