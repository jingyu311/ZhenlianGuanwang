<template>
  <div>
    <div class="page-head">
      <h2>用户管理</h2>
      <button type="button" class="btn btn-primary" @click="showForm = !showForm">
        {{ showForm ? '取消' : '添加用户' }}
      </button>
    </div>

    <div v-if="showForm" class="card">
      <h3 class="card-title">新建运营账号</h3>
      <div class="form-group">
        <label>用户名</label>
        <input v-model="form.username" type="text" />
      </div>
      <div class="form-group">
        <label>密码（至少 6 位）</label>
        <input v-model="form.password" type="password" />
      </div>
      <div class="form-group">
        <label>角色</label>
        <select v-model="form.role">
          <option value="editor">编辑（可改内容、看统计）</option>
          <option value="admin">管理员（含用户管理）</option>
        </select>
      </div>
      <p v-if="formErr" class="msg-error">{{ formErr }}</p>
      <button type="button" class="btn btn-primary" :disabled="submitting" @click="createUser">
        创建
      </button>
    </div>

    <div class="card">
      <table class="table">
        <thead>
          <tr>
            <th>ID</th>
            <th>用户名</th>
            <th>角色</th>
            <th>创建时间</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="u in users" :key="u.id">
            <td>{{ u.id }}</td>
            <td>{{ u.username }}</td>
            <td>{{ u.role === 'admin' ? '管理员' : '编辑' }}</td>
            <td>{{ u.created_at }}</td>
            <td>
              <button
                type="button"
                class="btn btn-danger"
                style="padding: 0.25rem 0.5rem; font-size: 12px"
                @click="removeUser(u.id)"
              >
                删除
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <p v-if="err" class="msg-error">{{ err }}</p>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { api } from '../api.js';

const users = ref([]);
const showForm = ref(false);
const form = ref({ username: '', password: '', role: 'editor' });
const formErr = ref('');
const err = ref('');
const submitting = ref(false);

async function load() {
  try {
    const data = await api.getUsers();
    users.value = data.users;
  } catch (e) {
    err.value = e.message;
  }
}

async function createUser() {
  formErr.value = '';
  submitting.value = true;
  try {
    await api.createUser(form.value);
    form.value = { username: '', password: '', role: 'editor' };
    showForm.value = false;
    await load();
  } catch (e) {
    formErr.value = e.message;
  } finally {
    submitting.value = false;
  }
}

async function removeUser(id) {
  if (!confirm('确定删除该用户？')) return;
  try {
    await api.deleteUser(id);
    await load();
  } catch (e) {
    err.value = e.message;
  }
}

onMounted(load);
</script>

<style scoped>
.page-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.page-head h2 {
  font-size: 1.25rem;
}
</style>
