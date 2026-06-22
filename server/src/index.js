import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import * as store from './store.js';
import { authMiddleware, requireAdmin, signToken } from './auth.js';
import { defaultPageConfig } from './defaultConfig.js';
import { defaultSiteConfig } from './defaultSiteConfig.js';
import { validateSignup, maskPhone, maskIdCard } from './validators.js';
import {
  createWechatOrder,
  fetchOpenId,
  buildOAuthUrl,
  verifyNotifySign,
  xmlToObj,
} from './wechatPay.js';

const PORT = process.env.PORT || 3000;
const app = express();

app.use(cors());
app.use(express.json({ limit: '2mb' }));
app.use('/api/pay/notify', express.text({ type: '*/*' }));

function getTrainingConfig() {
  const row = store.getTrainingConfigRow();
  if (!row) {
    return { config: defaultPageConfig, updatedAt: null };
  }
  return {
    config: JSON.parse(row.content),
    updatedAt: row.updated_at,
  };
}

function getSiteConfig() {
  const row = store.getSiteConfigRow();
  if (!row) {
    return { config: defaultSiteConfig, updatedAt: null };
  }
  return {
    config: JSON.parse(row.content),
    updatedAt: row.updated_at,
  };
}

function getPageConfig() {
  return getTrainingConfig();
}

function getPricingAmountFen() {
  const { config } = getTrainingConfig();
  const pricing = (config.modules || []).find((m) => m.type === 'pricing' && m.enabled !== false);
  const price = pricing?.data?.price;
  if (!price || price <= 0) return null;
  return Math.round(Number(price) * 100);
}

function getClientIp(req) {
  return (
    req.headers['x-forwarded-for']?.toString().split(',')[0]?.trim() ||
    req.socket.remoteAddress ||
    '127.0.0.1'
  );
}

function isWechatUa(req) {
  return /MicroMessenger/i.test(req.headers['user-agent'] || '');
}

function track(eventType, req, extra = {}) {
  store.appendEvent({
    event_type: eventType,
    page_id: extra.pageId || 'default',
    source: extra.source || null,
    extra: extra.extra ? JSON.stringify(extra.extra) : null,
    user_agent: req.headers['user-agent'] || null,
    ip: getClientIp(req),
  });
}

const TRACK_TYPES = ['page_view', 'cta_click', 'form_view', 'form_submit', 'pay_success'];

// —— 公开接口 ——

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.get('/api/site/config', (_req, res) => {
  const { config, updatedAt } = getSiteConfig();
  res.json({ ...config, _updatedAt: updatedAt });
});

app.get('/api/training/config', (_req, res) => {
  const { config, updatedAt } = getTrainingConfig();
  const payment = store.getPublicPaymentInfo();
  res.json({ ...config, payment, _updatedAt: updatedAt });
});

/** 兼容旧接口 */
app.get('/api/page/config', (_req, res) => {
  const { config, updatedAt } = getTrainingConfig();
  const payment = store.getPublicPaymentInfo();
  res.json({ ...config, payment, _updatedAt: updatedAt });
});

app.post('/api/track', (req, res) => {
  const { eventType, pageId = 'default', source, extra } = req.body || {};
  if (!eventType || !TRACK_TYPES.includes(eventType)) {
    return res.status(400).json({ error: '无效的事件类型' });
  }
  store.appendEvent({
    event_type: eventType,
    page_id: pageId,
    source: source || null,
    extra: extra ? JSON.stringify(extra) : null,
    user_agent: req.headers['user-agent'] || null,
    ip: getClientIp(req),
  });
  res.json({ ok: true });
});

// —— 微信 OAuth ——

function getPublicBaseUrl(req) {
  if (process.env.PUBLIC_API_URL) return process.env.PUBLIC_API_URL.replace(/\/$/, '');
  const proto = req.headers['x-forwarded-proto'] || req.protocol || 'http';
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  return `${proto}://${host}`;
}

app.get('/api/wechat/oauth', (req, res) => {
  const payment = store.getPaymentConfig();
  if (!payment.appId) {
    return res.status(400).json({ error: '未配置微信公众号 AppID' });
  }
  const frontendReturn = req.query.redirect || `${req.headers.origin || 'http://localhost:5173'}/signup`;
  const callbackUrl = `${getPublicBaseUrl(req)}/api/wechat/callback`;
  const authUrl = buildOAuthUrl(payment.appId, callbackUrl, frontendReturn);
  res.redirect(authUrl);
});

app.get('/api/wechat/callback', async (req, res) => {
  const { code, state } = req.query;
  if (!code) {
    return res.status(400).send('授权失败：缺少 code');
  }
  const payment = store.getPaymentConfig();
  try {
    const openid = await fetchOpenId(payment.appId, payment.appSecret, code);
    const returnUrl = new URL(String(state || 'http://localhost:5173/signup'));
    returnUrl.searchParams.set('openid', openid);
    res.redirect(returnUrl.toString());
  } catch (e) {
    res.status(400).send(e.message);
  }
});

app.get('/api/wechat/openid', async (req, res) => {
  const { code } = req.query;
  if (!code) {
    return res.status(400).json({ error: '缺少 code' });
  }
  const payment = store.getPaymentConfig();
  try {
    const openid = await fetchOpenId(payment.appId, payment.appSecret, code);
    res.json({ openid });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// —— 报名提交 + 微信支付 ——

app.post('/api/signup/submit', async (req, res) => {
  const validated = validateSignup(req.body || {});
  if (!validated.ok) {
    return res.status(400).json({ error: validated.error });
  }

  const paymentCfg = store.getPaymentConfig();
  if (!paymentCfg.enabled) {
    return res.status(400).json({ error: '支付功能未开启，请联系管理员在后台配置微信支付' });
  }
  if (!paymentCfg.appId || !paymentCfg.mchId || !paymentCfg.apiKey || !paymentCfg.notifyUrl) {
    return res.status(400).json({ error: '微信支付参数未配置完整' });
  }

  const amountFen = getPricingAmountFen();
  if (!amountFen) {
    return res.status(400).json({ error: '请先在后台配置有效的培训费用' });
  }

  const wechatBrowser = isWechatUa(req);
  const { data } = validated;

  if (wechatBrowser && !data.openid) {
    return res.status(400).json({ error: '请在微信内打开页面并完成授权后再提交', needOAuth: true });
  }

  const signup = store.addSignup({
    ...data,
    amount_fen: amountFen,
    pay_status: 'pending',
    out_trade_no: `signup_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`,
  });

  track('form_submit', req, { pageId: data.pageId, source: data.source, extra: { signupId: signup.id } });

  const { config } = getTrainingConfig();
  const courseTitle = config.pageTitle || '培训班报名';

  try {
    const returnUrl = paymentCfg.returnUrl || '';
    const mwebUrlBase = paymentCfg.returnUrl
      ? `${paymentCfg.returnUrl}${paymentCfg.returnUrl.includes('?') ? '&' : '?'}signupId=${signup.id}`
      : '';

    const order = await createWechatOrder({
      paymentConfig: paymentCfg,
      outTradeNo: signup.out_trade_no,
      body: courseTitle,
      totalFeeFen: amountFen,
      clientIp: getClientIp(req),
      openid: data.openid,
      isWechatBrowser: wechatBrowser,
      sceneInfo: {
        wapUrl: returnUrl || 'https://example.com',
        wapName: paymentCfg.wapName || '培训班报名',
      },
    });

    store.updateSignup(signup.id, { prepay_id: order.prepayId });

    if (order.type === 'mweb') {
      let url = order.mwebUrl;
      if (mwebUrlBase) {
        url += `&redirect_url=${encodeURIComponent(mwebUrlBase)}`;
      }
      return res.json({
        signupId: signup.id,
        payment: { type: 'mweb', url },
      });
    }

    return res.json({
      signupId: signup.id,
      payment: { type: 'jsapi', params: order.params },
    });
  } catch (e) {
    store.updateSignup(signup.id, { pay_status: 'failed', pay_error: e.message });
    return res.status(500).json({ error: e.message || '创建支付订单失败' });
  }
});

/** 查询报名支付状态 */
app.get('/api/signup/:id/status', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const signup = store.findSignupById(id);
  if (!signup) {
    return res.status(404).json({ error: '报名记录不存在' });
  }
  res.json({
    id: signup.id,
    payStatus: signup.pay_status,
    paidAt: signup.paid_at || null,
  });
});

/** 微信支付结果通知 */
app.post('/api/pay/notify', (req, res) => {
  const paymentCfg = store.getPaymentConfig();
  const params = xmlToObj(req.body || '');
  if (!verifyNotifySign(params, paymentCfg.apiKey)) {
    return res.type('text/xml').send('<xml><return_code><![CDATA[FAIL]]></return_code></xml>');
  }
  if (params.return_code === 'SUCCESS' && params.result_code === 'SUCCESS') {
    const signup = store.findSignupByOutTradeNo(params.out_trade_no);
    if (signup && signup.pay_status !== 'paid') {
      store.updateSignup(signup.id, {
        pay_status: 'paid',
        paid_at: new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-'),
        transaction_id: params.transaction_id,
      });
      store.appendEvent({
        event_type: 'pay_success',
        page_id: signup.pageId || 'default',
        source: signup.source,
        extra: JSON.stringify({ signupId: signup.id }),
        user_agent: null,
        ip: null,
      });
    }
  }
  res
    .type('text/xml')
    .send(
      '<xml><return_code><![CDATA[SUCCESS]]></return_code><return_msg><![CDATA[OK]]></return_msg></xml>'
    );
});

// —— 管理端：登录 ——

app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ error: '请输入用户名和密码' });
  }
  const user = store.findUserByUsername(username);
  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    return res.status(401).json({ error: '用户名或密码错误' });
  }
  const token = signToken(user);
  res.json({
    token,
    user: { id: user.id, username: user.username, role: user.role },
  });
});

app.get('/api/admin/me', authMiddleware, (req, res) => {
  res.json({ user: req.user });
});

// —— 管理端：官网配置 ——

app.get('/api/admin/site/config', authMiddleware, (_req, res) => {
  const { config, updatedAt } = getSiteConfig();
  res.json({ config, updatedAt });
});

app.put('/api/admin/site/config', authMiddleware, (req, res) => {
  const { config } = req.body || {};
  if (!config || typeof config !== 'object') {
    return res.status(400).json({ error: '配置格式无效' });
  }
  const row = store.saveSiteConfig(JSON.stringify(config), req.user.id);
  res.json({ ok: true, updatedAt: row.updated_at });
});

// —— 管理端：培训页面配置 ——

app.get('/api/admin/training/config', authMiddleware, (_req, res) => {
  const { config, updatedAt } = getTrainingConfig();
  res.json({ config, updatedAt });
});

app.put('/api/admin/training/config', authMiddleware, (req, res) => {
  const { config } = req.body || {};
  if (!config || typeof config !== 'object') {
    return res.status(400).json({ error: '配置格式无效' });
  }
  const row = store.saveTrainingConfig(JSON.stringify(config), req.user.id);
  res.json({ ok: true, updatedAt: row.updated_at });
});

app.get('/api/admin/page/config', authMiddleware, (_req, res) => {
  const { config, updatedAt } = getTrainingConfig();
  res.json({ config, updatedAt });
});

app.put('/api/admin/page/config', authMiddleware, (req, res) => {
  const { config } = req.body || {};
  if (!config || typeof config !== 'object') {
    return res.status(400).json({ error: '配置格式无效' });
  }
  const row = store.saveTrainingConfig(JSON.stringify(config), req.user.id);
  res.json({ ok: true, updatedAt: row.updated_at });
});

// —— 管理端：支付配置 ——

app.get('/api/admin/payment/config', authMiddleware, (_req, res) => {
  res.json({ config: store.getPaymentConfig() });
});

app.put('/api/admin/payment/config', authMiddleware, (req, res) => {
  const { config } = req.body || {};
  if (!config || typeof config !== 'object') {
    return res.status(400).json({ error: '配置格式无效' });
  }
  store.savePaymentConfig(config);
  res.json({ ok: true });
});

// —— 管理端：报名列表 ——

app.get('/api/admin/signups', authMiddleware, (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const pageSize = Math.min(parseInt(req.query.pageSize, 10) || 20, 100);
  const { list, total } = store.querySignups({
    keyword: req.query.keyword,
    payStatus: req.query.payStatus,
    page,
    pageSize,
  });
  const masked = list.map((s) => ({
    ...s,
    phone: maskPhone(s.phone),
    idCard: maskIdCard(s.idCard),
  }));
  res.json({ list: masked, total, page, pageSize });
});

app.get('/api/admin/signups/export', authMiddleware, (req, res) => {
  const { list } = store.querySignups({
    keyword: req.query.keyword,
    payStatus: req.query.payStatus,
    page: 1,
    pageSize: 10000,
  });
  const header = 'ID,姓名,手机号,身份证号,单位,职位,邮箱,备注,渠道,支付状态,金额(元),提交时间,支付时间\n';
  const rows = list
    .map((s) =>
      [
        s.id,
        s.name,
        s.phone,
        s.idCard,
        s.company || '',
        s.job || '',
        s.email || '',
        (s.remark || '').replace(/,/g, '，'),
        s.source || '',
        s.pay_status,
        s.amount_fen ? (s.amount_fen / 100).toFixed(2) : '',
        s.created_at,
        s.paid_at || '',
      ]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(',')
    )
    .join('\n');
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename=signups.csv');
  res.send('\uFEFF' + header + rows);
});

// —— 管理端：统计 ——

app.get('/api/admin/stats', authMiddleware, (req, res) => {
  const days = Math.min(Math.max(parseInt(req.query.days, 10) || 30, 1), 90);
  res.json(store.getStatsSince(days));
});

// —— 管理端：用户（仅 admin） ——

app.get('/api/admin/users', authMiddleware, requireAdmin, (_req, res) => {
  const users = store.getUsers().map(({ password_hash, ...u }) => u);
  res.json({ users });
});

app.post('/api/admin/users', authMiddleware, requireAdmin, (req, res) => {
  const { username, password, role = 'editor' } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ error: '用户名和密码不能为空' });
  }
  if (!['admin', 'editor'].includes(role)) {
    return res.status(400).json({ error: '角色无效' });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: '密码至少 6 位' });
  }
  if (store.findUserByUsername(username)) {
    return res.status(400).json({ error: '用户名已存在' });
  }
  const user = store.addUser({
    username,
    password_hash: bcrypt.hashSync(password, 10),
    role,
  });
  res.json({ id: user.id, username: user.username, role: user.role });
});

app.delete('/api/admin/users/:id', authMiddleware, requireAdmin, (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (id === req.user.id) {
    return res.status(400).json({ error: '不能删除当前登录账号' });
  }
  const target = store.findUserById(id);
  if (!target) {
    return res.status(404).json({ error: '用户不存在' });
  }
  if (target.role === 'admin' && store.countAdmins() <= 1) {
    return res.status(400).json({ error: '至少保留一名管理员' });
  }
  store.deleteUser(id);
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`API 服务已启动: http://localhost:${PORT}`);
});
