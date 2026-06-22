const API_BASE = import.meta.env.VITE_API_BASE || '';

const SOURCE_KEY = 'gzhdy_source';
const OPENID_KEY = 'gzhdy_openid';

export function saveSource(source) {
  if (source) sessionStorage.setItem(SOURCE_KEY, source);
}

export function getSource() {
  return sessionStorage.getItem(SOURCE_KEY) || getSourceFromUrl();
}

export function getSourceFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get('from') || params.get('source') || '';
}

export function saveOpenid(openid) {
  if (openid) sessionStorage.setItem(OPENID_KEY, openid);
}

export function getOpenid() {
  return sessionStorage.getItem(OPENID_KEY) || '';
}

export async function fetchSiteConfig() {
  const res = await fetch(`${API_BASE}/api/site/config`);
  if (!res.ok) throw new Error('加载站点配置失败');
  return res.json();
}

export async function fetchTrainingConfig() {
  const res = await fetch(`${API_BASE}/api/training/config`);
  if (!res.ok) throw new Error('加载培训配置失败');
  return res.json();
}

/** 兼容旧调用 */
export const fetchPageConfig = fetchTrainingConfig;

export function trackEvent(eventType, { pageId, source, extra } = {}) {
  const payload = {
    eventType,
    pageId: pageId || 'default',
    source: source || getSource(),
    extra,
  };
  const url = `${API_BASE}/api/track`;
  const body = JSON.stringify(payload);
  if (navigator.sendBeacon) {
    navigator.sendBeacon(url, new Blob([body], { type: 'application/json' }));
    return;
  }
  fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
    keepalive: true,
  }).catch(() => {});
}

export async function submitSignup(form) {
  const res = await fetch(`${API_BASE}/api/signup/submit`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...form,
      source: getSource(),
      openid: getOpenid(),
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || '提交失败');
    err.needOAuth = data.needOAuth;
    throw err;
  }
  return data;
}

export async function fetchSignupStatus(id) {
  const res = await fetch(`${API_BASE}/api/signup/${id}/status`);
  if (!res.ok) throw new Error('查询支付状态失败');
  return res.json();
}

export function getWechatOAuthUrl(returnUrl) {
  const redirect = encodeURIComponent(returnUrl || window.location.href);
  return `${API_BASE}/api/wechat/oauth?redirect=${redirect}`;
}

export function isWechatBrowser() {
  return /MicroMessenger/i.test(navigator.userAgent);
}
