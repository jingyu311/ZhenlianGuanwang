<template>
  <div>
    <div class="page-head">
      <h2>报名管理</h2>
      <a
        class="btn btn-primary"
        :href="exportUrl"
        target="_blank"
        rel="noopener"
        @click.prevent="exportCsv"
      >
        导出 CSV
      </a>
    </div>

    <div class="card filters">
      <input v-model="keyword" type="text" placeholder="搜索姓名/手机/身份证" @keyup.enter="load" />
      <select v-model="payStatus" @change="load">
        <option value="">全部支付状态</option>
        <option value="pending">待支付</option>
        <option value="paid">已支付</option>
        <option value="failed">支付失败</option>
      </select>
      <button type="button" class="btn btn-ghost" @click="load">查询</button>
    </div>

    <p v-if="err" class="msg-error">{{ err }}</p>

    <div class="card">
      <table class="table">
        <thead>
          <tr>
            <th>ID</th>
            <th>姓名</th>
            <th>手机号</th>
            <th>身份证号</th>
            <th>单位</th>
            <th>渠道</th>
            <th>金额</th>
            <th>支付状态</th>
            <th>提交时间</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in list" :key="row.id">
            <td>{{ row.id }}</td>
            <td>{{ row.name }}</td>
            <td>{{ row.phone }}</td>
            <td>{{ row.idCard }}</td>
            <td>{{ row.company || '—' }}</td>
            <td>{{ row.source || '—' }}</td>
            <td>{{ row.amount_fen ? (row.amount_fen / 100).toFixed(2) : '—' }}</td>
            <td>{{ statusLabel(row.pay_status) }}</td>
            <td>{{ row.created_at }}</td>
          </tr>
          <tr v-if="!list.length">
            <td colspan="9">暂无报名记录</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="total > pageSize" class="pager">
      <button type="button" class="btn btn-ghost" :disabled="page <= 1" @click="changePage(page - 1)">
        上一页
      </button>
      <span>{{ page }} / {{ totalPages }}</span>
      <button
        type="button"
        class="btn btn-ghost"
        :disabled="page >= totalPages"
        @click="changePage(page + 1)"
      >
        下一页
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { api, getToken } from '../api.js';

const list = ref([]);
const total = ref(0);
const page = ref(1);
const pageSize = 20;
const keyword = ref('');
const payStatus = ref('');
const err = ref('');

const totalPages = computed(() => Math.max(1, Math.ceil(total.value / pageSize)));
const exportUrl = computed(() => {
  const q = new URLSearchParams();
  if (keyword.value) q.set('keyword', keyword.value);
  if (payStatus.value) q.set('payStatus', payStatus.value);
  return `${import.meta.env.VITE_API_BASE || ''}/api/admin/signups/export?${q}`;
});

function statusLabel(s) {
  return { pending: '待支付', paid: '已支付', failed: '失败' }[s] || s;
}

async function load() {
  err.value = '';
  try {
    const data = await api.getSignups({
      page: page.value,
      pageSize,
      keyword: keyword.value,
      payStatus: payStatus.value,
    });
    list.value = data.list;
    total.value = data.total;
  } catch (e) {
    err.value = e.message;
  }
}

function changePage(p) {
  page.value = p;
  load();
}

async function exportCsv() {
  const q = new URLSearchParams();
  if (keyword.value) q.set('keyword', keyword.value);
  if (payStatus.value) q.set('payStatus', payStatus.value);
  const res = await fetch(`${import.meta.env.VITE_API_BASE || ''}/api/admin/signups/export?${q}`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  if (!res.ok) {
    err.value = '导出失败';
    return;
  }
  const blob = await res.blob();
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'signups.csv';
  a.click();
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

.filters {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
  align-items: center;
}

.filters input,
.filters select {
  padding: 0.45rem 0.65rem;
  border: 1px solid #ddd;
  border-radius: 6px;
}

.filters input {
  min-width: 200px;
}

.pager {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-top: 1rem;
}
</style>
