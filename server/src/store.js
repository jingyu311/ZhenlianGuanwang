import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(__dirname, '..', 'data');

function ensureDataDir() {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
}

function filePath(name) {
  return path.join(dataDir, `${name}.json`);
}

function readJson(name, fallback) {
  ensureDataDir();
  const fp = filePath(name);
  if (!fs.existsSync(fp)) return structuredClone(fallback);
  try {
    return JSON.parse(fs.readFileSync(fp, 'utf8'));
  } catch {
    return structuredClone(fallback);
  }
}

function writeJson(name, data) {
  ensureDataDir();
  fs.writeFileSync(filePath(name), JSON.stringify(data, null, 2), 'utf8');
}

// —— 用户 ——

export function getUsers() {
  return readJson('users', []);
}

export function saveUsers(users) {
  writeJson('users', users);
}

export function findUserByUsername(username) {
  return getUsers().find((u) => u.username === username);
}

export function findUserById(id) {
  return getUsers().find((u) => u.id === id);
}

export function addUser(user) {
  const users = getUsers();
  const id = users.length ? Math.max(...users.map((u) => u.id)) + 1 : 1;
  const row = {
    id,
    username: user.username,
    password_hash: user.password_hash,
    role: user.role,
    created_at: new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-'),
  };
  users.push(row);
  saveUsers(users);
  return row;
}

export function deleteUser(id) {
  const users = getUsers().filter((u) => u.id !== id);
  saveUsers(users);
}

export function countAdmins() {
  return getUsers().filter((u) => u.role === 'admin').length;
}

// —— 站点配置 ——

export function getSiteConfigRow() {
  return readJson('site_config', null);
}

export function saveSiteConfig(content, updatedBy) {
  const row = {
    id: 1,
    content,
    updated_at: new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-'),
    updated_by: updatedBy,
  };
  writeJson('site_config', row);
  return row;
}

// —— 培训页面配置（兼容旧 page_config） ——

export function getPageConfigRow() {
  const training = readJson('training_config', null);
  if (training) return training;
  return readJson('page_config', null);
}

export function getTrainingConfigRow() {
  return getPageConfigRow();
}

export function savePageConfig(content, updatedBy) {
  const row = {
    id: 1,
    content,
    updated_at: new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-'),
    updated_by: updatedBy,
  };
  writeJson('training_config', row);
  return row;
}

export function saveTrainingConfig(content, updatedBy) {
  return savePageConfig(content, updatedBy);
}

// —— 埋点事件 ——

export function getEvents() {
  return readJson('track_events', []);
}

export function appendEvent(event) {
  const events = getEvents();
  const id = events.length ? Math.max(...events.map((e) => e.id)) + 1 : 1;
  events.push({
    id,
    ...event,
    created_at: new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-'),
  });
  writeJson('track_events', events);
}

function parseDate(s) {
  return new Date(s.replace(/-/g, '/'));
}

export function getStatsSince(days) {
  const events = getEvents();
  const since = Date.now() - days * 24 * 60 * 60 * 1000;
  const filtered = events.filter((e) => parseDate(e.created_at).getTime() >= since);

  const summary = {
    page_view: 0,
    cta_click: 0,
    form_view: 0,
    form_submit: 0,
    pay_success: 0,
  };
  filtered.forEach((e) => {
    if (summary[e.event_type] !== undefined) summary[e.event_type]++;
  });

  const dailyMap = {};
  filtered.forEach((e) => {
    const day = e.created_at.slice(0, 10);
    const key = `${day}|${e.event_type}`;
    dailyMap[key] = (dailyMap[key] || 0) + 1;
  });
  const daily = Object.entries(dailyMap)
    .map(([key, count]) => {
      const [day, event_type] = key.split('|');
      return { day, event_type, count };
    })
    .sort((a, b) => a.day.localeCompare(b.day));

  const sourceMap = {};
  filtered
    .filter((e) => e.event_type === 'page_view')
    .forEach((e) => {
      const src = e.source || '(直接访问)';
      sourceMap[src] = (sourceMap[src] || 0) + 1;
    });
  const bySource = Object.entries(sourceMap)
    .map(([source, count]) => ({ source, event_type: 'page_view', count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 20);

  const pv = summary.page_view || 0;
  const clicks = summary.cta_click || 0;
  const formViews = summary.form_view || 0;
  const formSubmits = summary.form_submit || 0;

  return {
    days,
    summary: {
      pageViews: pv,
      ctaClicks: clicks,
      clickRate: pv > 0 ? ((clicks / pv) * 100).toFixed(2) : '0.00',
      formViews,
      formSubmits,
      formSubmitRate: formViews > 0 ? ((formSubmits / formViews) * 100).toFixed(2) : '0.00',
      paySuccess: summary.pay_success || 0,
    },
    daily,
    bySource,
  };
}

// —— 支付配置（敏感信息，仅管理端读写） ——

const defaultPaymentConfig = {
  enabled: false,
  appId: '',
  appSecret: '',
  mchId: '',
  apiKey: '',
  notifyUrl: '',
  returnUrl: '',
  wapName: '培训班报名',
};

export function getPaymentConfig() {
  return { ...defaultPaymentConfig, ...readJson('payment_config', {}) };
}

export function savePaymentConfig(config) {
  writeJson('payment_config', { ...defaultPaymentConfig, ...config });
}

export function getPublicPaymentInfo() {
  const c = getPaymentConfig();
  return { enabled: !!c.enabled, returnUrl: c.returnUrl || '' };
}

// —— 报名记录 ——

export function getSignups() {
  return readJson('signups', []);
}

export function findSignupById(id) {
  return getSignups().find((s) => s.id === id);
}

export function findSignupByOutTradeNo(outTradeNo) {
  return getSignups().find((s) => s.out_trade_no === outTradeNo);
}

export function addSignup(data) {
  const list = getSignups();
  const id = list.length ? Math.max(...list.map((s) => s.id)) + 1 : 1;
  const row = {
    id,
    ...data,
    pay_status: data.pay_status || 'pending',
    created_at: new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-'),
  };
  list.unshift(row);
  writeJson('signups', list);
  return row;
}

export function updateSignup(id, patch) {
  const list = getSignups();
  const idx = list.findIndex((s) => s.id === id);
  if (idx < 0) return null;
  list[idx] = { ...list[idx], ...patch };
  writeJson('signups', list);
  return list[idx];
}

export function querySignups({ keyword, payStatus, page = 1, pageSize = 20 } = {}) {
  let list = getSignups();
  if (keyword) {
    const kw = keyword.trim();
    list = list.filter(
      (s) =>
        s.name?.includes(kw) ||
        s.phone?.includes(kw) ||
        s.idCard?.includes(kw)
    );
  }
  if (payStatus) {
    list = list.filter((s) => s.pay_status === payStatus);
  }
  const total = list.length;
  const start = (page - 1) * pageSize;
  return { list: list.slice(start, start + pageSize), total, page, pageSize };
}
