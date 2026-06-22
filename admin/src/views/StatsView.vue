<template>
  <div>
    <div class="page-head">
      <h2>数据统计</h2>
      <select v-model.number="days" @change="load">
        <option :value="7">近 7 天</option>
        <option :value="30">近 30 天</option>
        <option :value="90">近 90 天</option>
      </select>
    </div>
    <p v-if="err" class="msg-error">{{ err }}</p>

    <div v-if="stats" class="stat-grid">
      <div class="stat-card">
        <div class="label">页面访问量 (PV)</div>
        <div class="value">{{ stats.summary.pageViews }}</div>
      </div>
      <div class="stat-card">
        <div class="label">报名按钮点击</div>
        <div class="value">{{ stats.summary.ctaClicks }}</div>
      </div>
      <div class="stat-card">
        <div class="label">点击率（报名/访问）</div>
        <div class="value">{{ stats.summary.clickRate }}%</div>
      </div>
      <div class="stat-card">
        <div class="label">表单访问量</div>
        <div class="value">{{ stats.summary.formViews }}</div>
      </div>
      <div class="stat-card">
        <div class="label">表单提交量</div>
        <div class="value">{{ stats.summary.formSubmits }}</div>
      </div>
      <div class="stat-card">
        <div class="label">支付成功</div>
        <div class="value">{{ stats.summary.paySuccess }}</div>
      </div>
    </div>

    <div v-if="stats" class="card">
      <h3 class="card-title">访问来源（页面 PV）</h3>
      <table class="table">
        <thead>
          <tr>
            <th>来源参数 from</th>
            <th>访问量</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, i) in stats.bySource" :key="i">
            <td>{{ row.source }}</td>
            <td>{{ row.count }}</td>
          </tr>
          <tr v-if="!stats.bySource.length">
            <td colspan="2">暂无数据</td>
          </tr>
        </tbody>
      </table>
      <p class="form-hint" style="margin-top: 0.75rem">
        在公众号链接后加 <code>?from=menu</code> 或 <code>?from=article</code> 可区分渠道，例如：H5 地址?from=推文
      </p>
    </div>

    <div v-if="stats?.daily?.length" class="card">
      <h3 class="card-title">每日明细</h3>
      <table class="table">
        <thead>
          <tr>
            <th>日期</th>
            <th>事件</th>
            <th>次数</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, i) in stats.daily" :key="i">
            <td>{{ row.day }}</td>
            <td>{{ eventLabel(row.event_type) }}</td>
            <td>{{ row.count }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { api } from '../api.js';

const days = ref(30);
const stats = ref(null);
const err = ref('');

function eventLabel(type) {
  return type === 'page_view'
    ? '页面访问'
    : type === 'cta_click'
      ? '报名点击'
      : type === 'form_view'
        ? '表单访问'
        : type === 'form_submit'
          ? '表单提交'
          : type === 'pay_success'
            ? '支付成功'
            : type;
}

async function load() {
  err.value = '';
  try {
    stats.value = await api.getStats(days.value);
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

.page-head select {
  padding: 0.4rem 0.75rem;
  border-radius: 6px;
  border: 1px solid #ddd;
}

code {
  background: #f0f0f0;
  padding: 0.1rem 0.35rem;
  border-radius: 4px;
  font-size: 12px;
}
</style>
