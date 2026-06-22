<template>
  <div>
    <div class="page-head">
      <h2>培训详情编辑</h2>
      <div class="actions">
        <a :href="previewUrl" target="_blank" rel="noopener" class="btn btn-ghost">预览培训页</a>
        <button type="button" class="btn btn-primary" :disabled="saving" @click="save">
          {{ saving ? '保存中…' : '保存并发布' }}
        </button>
      </div>
    </div>
    <p v-if="loadErr" class="msg-error">{{ loadErr }}</p>
    <p v-if="saveMsg" class="msg-success">{{ saveMsg }}</p>
    <p v-if="updatedAt" class="form-hint">上次更新：{{ updatedAt }}</p>

    <div v-if="config" class="tabs">
      <button
        v-for="t in tabs"
        :key="t.key"
        type="button"
        class="tab"
        :class="{ active: activeTab === t.key }"
        @click="activeTab = t.key"
      >
        {{ t.label }}
      </button>
    </div>

    <template v-if="config">
      <!-- 基础 -->
      <div v-show="activeTab === 'base'" class="card">
        <div class="form-group">
          <label>浏览器标题</label>
          <input v-model="config.pageTitle" type="text" />
        </div>
        <div class="form-group">
          <label>页面 ID（埋点用）</label>
          <input v-model="config.pageId" type="text" />
        </div>
        <div class="form-group">
          <label>主题主色</label>
          <input v-model="config.theme.primaryColor" type="color" />
        </div>
        <div class="form-group">
          <label>强调色（按钮/价格）</label>
          <input v-model="config.theme.accentColor" type="color" />
        </div>
      </div>

      <!-- 头图 -->
      <ModulePanel v-show="activeTab === 'hero'" :mod="heroMod">
        <div class="form-group">
          <label>头图 URL（可选）</label>
          <input v-model="heroMod.data.cover" type="url" placeholder="https://..." />
        </div>
        <div class="form-group">
          <label>主标题</label>
          <input v-model="heroMod.data.title" type="text" />
        </div>
        <div class="form-group">
          <label>副标题</label>
          <input v-model="heroMod.data.subtitle" type="text" />
        </div>
        <div class="form-group">
          <label>标签（每行一个）</label>
          <textarea v-model="heroTagsText" rows="3" />
        </div>
      </ModulePanel>

      <!-- 亮点 -->
      <ModulePanel v-show="activeTab === 'highlights'" :mod="highlightsMod">
        <div class="form-group">
          <label>区块标题</label>
          <input v-model="highlightsMod.data.title" type="text" />
        </div>
        <div class="list-editor">
          <div v-for="(item, i) in highlightsMod.data.items" :key="i" class="list-item">
            <button type="button" class="remove-btn" @click="highlightsMod.data.items.splice(i, 1)">删除</button>
            <div class="form-group">
              <label>图标（emoji）</label>
              <input v-model="item.icon" type="text" />
            </div>
            <div class="form-group">
              <label>文案</label>
              <input v-model="item.text" type="text" />
            </div>
          </div>
          <button type="button" class="btn btn-ghost" @click="addHighlight">+ 添加亮点</button>
        </div>
      </ModulePanel>

      <!-- 大纲 -->
      <ModulePanel v-show="activeTab === 'outline'" :mod="outlineMod">
        <div class="form-group">
          <label>区块标题</label>
          <input v-model="outlineMod.data.title" type="text" />
        </div>
        <div class="list-editor">
          <div v-for="(item, i) in outlineMod.data.items" :key="i" class="list-item">
            <button type="button" class="remove-btn" @click="outlineMod.data.items.splice(i, 1)">删除</button>
            <div class="form-group">
              <label>章节名</label>
              <input v-model="item.title" type="text" />
            </div>
            <div class="form-group">
              <label>内容</label>
              <textarea v-model="item.content" rows="2" />
            </div>
          </div>
          <button type="button" class="btn btn-ghost" @click="addOutline">+ 添加章节</button>
        </div>
      </ModulePanel>

      <!-- 讲师 -->
      <ModulePanel v-show="activeTab === 'teachers'" :mod="teachersMod">
        <div class="form-group">
          <label>区块标题</label>
          <input v-model="teachersMod.data.title" type="text" />
        </div>
        <div class="list-editor">
          <div v-for="(t, i) in teachersMod.data.list" :key="i" class="list-item">
            <button type="button" class="remove-btn" @click="teachersMod.data.list.splice(i, 1)">删除</button>
            <div class="form-group">
              <label>姓名</label>
              <input v-model="t.name" type="text" />
            </div>
            <div class="form-group">
              <label>头衔</label>
              <input v-model="t.title" type="text" />
            </div>
            <div class="form-group">
              <label>头像 URL</label>
              <input v-model="t.avatar" type="url" />
            </div>
            <div class="form-group">
              <label>简介</label>
              <textarea v-model="t.bio" rows="3" />
            </div>
          </div>
          <button type="button" class="btn btn-ghost" @click="addTeacher">+ 添加讲师</button>
        </div>
      </ModulePanel>

      <!-- 安排 -->
      <ModulePanel v-show="activeTab === 'schedule'" :mod="scheduleMod">
        <div class="form-group">
          <label>开始日期</label>
          <input v-model="scheduleMod.data.startDate" type="date" />
        </div>
        <div class="form-group">
          <label>结束日期</label>
          <input v-model="scheduleMod.data.endDate" type="date" />
        </div>
        <div class="form-group">
          <label>上课时间</label>
          <input v-model="scheduleMod.data.timeRange" type="text" placeholder="09:00 - 17:30" />
        </div>
        <div class="form-group">
          <label>培训形式</label>
          <input v-model="scheduleMod.data.mode" type="text" />
        </div>
        <div class="form-group">
          <label>培训地点</label>
          <input v-model="scheduleMod.data.address" type="text" />
        </div>
      </ModulePanel>

      <!-- 收费 -->
      <ModulePanel v-show="activeTab === 'pricing'" :mod="pricingMod">
        <div class="form-group">
          <label>现价（元）</label>
          <input v-model.number="pricingMod.data.price" type="number" min="0" />
        </div>
        <div class="form-group">
          <label>原价（元，可选）</label>
          <input v-model.number="pricingMod.data.originalPrice" type="number" min="0" />
        </div>
        <div class="form-group">
          <label>单位说明</label>
          <input v-model="pricingMod.data.unit" type="text" placeholder="元/人" />
        </div>
        <div class="form-group">
          <label>备注说明</label>
          <textarea v-model="pricingMod.data.note" rows="2" />
        </div>
      </ModulePanel>

      <!-- 须知 -->
      <ModulePanel v-show="activeTab === 'notice'" :mod="noticeMod">
        <div class="form-group">
          <label>区块标题</label>
          <input v-model="noticeMod.data.title" type="text" />
        </div>
        <div class="form-group">
          <label>内容（支持简单 HTML，如 &lt;ul&gt;&lt;li&gt;…）</label>
          <textarea v-model="noticeMod.data.html" rows="8" />
        </div>
      </ModulePanel>

      <!-- 报名 -->
      <div v-show="activeTab === 'cta'" class="card">
        <div class="form-group">
          <label>按钮文案</label>
          <input v-model="config.cta.text" type="text" />
        </div>
        <p class="form-hint">
          用户通过导航「培训报名」进入培训页，点击底部按钮进入报名表单并完成微信支付。支付参数请在「支付配置」中设置。
        </p>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { api } from '../api.js';
import ModulePanel from '../components/ModulePanel.vue';

const previewUrl = (import.meta.env.VITE_PREVIEW_URL || 'http://localhost:5173') + '/training';

const tabs = [
  { key: 'base', label: '基础' },
  { key: 'hero', label: '头图' },
  { key: 'highlights', label: '亮点' },
  { key: 'outline', label: '大纲' },
  { key: 'teachers', label: '讲师' },
  { key: 'schedule', label: '安排' },
  { key: 'pricing', label: '收费' },
  { key: 'notice', label: '须知' },
  { key: 'cta', label: '报名' },
];

const activeTab = ref('base');
const config = ref(null);
const updatedAt = ref('');
const loadErr = ref('');
const saveMsg = ref('');
const saving = ref(false);

function findModule(type) {
  return config.value.modules.find((m) => m.type === type);
}

const heroMod = computed(() => findModule('hero'));
const highlightsMod = computed(() => findModule('highlights'));
const outlineMod = computed(() => findModule('outline'));
const teachersMod = computed(() => findModule('teachers'));
const scheduleMod = computed(() => findModule('schedule'));
const pricingMod = computed(() => findModule('pricing'));
const noticeMod = computed(() => findModule('notice'));

const heroTagsText = computed({
  get: () => (heroMod.value?.data.tags || []).join('\n'),
  set: (v) => {
    heroMod.value.data.tags = v
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
  },
});

function addHighlight() {
  highlightsMod.value.data.items.push({ icon: '✓', text: '' });
}
function addOutline() {
  outlineMod.value.data.items.push({ title: '', content: '' });
}
function addTeacher() {
  teachersMod.value.data.list.push({ name: '', title: '', avatar: '', bio: '' });
}

onMounted(async () => {
  try {
    const { config: c, updatedAt: u } = await api.getConfig();
    if (!c.theme) c.theme = { primaryColor: '#1a6fb5', accentColor: '#e85d04' };
    if (!c.cta) c.cta = { text: '立即报名' };
    config.value = c;
    updatedAt.value = u || '';
  } catch (e) {
    loadErr.value = e.message;
  }
});

async function save() {
  loadErr.value = '';
  saveMsg.value = '';
  saving.value = true;
  try {
    await api.saveConfig(config.value);
    saveMsg.value = '已保存，H5 页面刷新后即可看到最新内容';
    updatedAt.value = new Date().toLocaleString('zh-CN');
  } catch (e) {
    loadErr.value = e.message;
  } finally {
    saving.value = false;
  }
}
</script>

<style scoped>
.page-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.page-head h2 {
  font-size: 1.25rem;
}

.actions {
  display: flex;
  gap: 0.5rem;
}
</style>
