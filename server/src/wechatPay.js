import crypto from 'crypto';

const UNIFIED_ORDER_URL = 'https://api.mch.weixin.qq.com/pay/unifiedorder';

function md5(str) {
  return crypto.createHash('md5').update(str, 'utf8').digest('hex').toUpperCase();
}

function buildSign(params, apiKey) {
  const sorted = Object.keys(params)
    .filter((k) => params[k] !== '' && params[k] != null && k !== 'sign')
    .sort();
  const str = `${sorted.map((k) => `${k}=${params[k]}`).join('&')}&key=${apiKey}`;
  return md5(str);
}

function objToXml(obj) {
  let xml = '<xml>';
  for (const [k, v] of Object.entries(obj)) {
    if (v == null || v === '') continue;
    xml += `<${k}><![CDATA[${v}]]></${k}>`;
  }
  xml += '</xml>';
  return xml;
}

function xmlToObj(xml) {
  const result = {};
  const re = /<(\w+)><!\[CDATA\[(.*?)\]\]><\/\1>|<(\w+)>(.*?)<\/\3>/g;
  let m;
  while ((m = re.exec(xml))) {
    const key = m[1] || m[3];
    result[key] = m[2] ?? m[4];
  }
  return result;
}

async function postXml(url, xml) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'text/xml; charset=utf-8' },
    body: xml,
  });
  return res.text();
}

/** 公众号 OAuth：code 换 openid */
export async function fetchOpenId(appId, appSecret, code) {
  const url = `https://api.weixin.qq.com/sns/oauth2/access_token?appid=${appId}&secret=${appSecret}&code=${code}&grant_type=authorization_code`;
  const res = await fetch(url);
  const data = await res.json();
  if (data.errcode) {
    throw new Error(data.errmsg || '获取 openid 失败');
  }
  return data.openid;
}

export function buildOAuthUrl(appId, redirectUri, state = '') {
  const uri = encodeURIComponent(redirectUri);
  const st = encodeURIComponent(state);
  return `https://open.weixin.qq.com/connect/oauth2/authorize?appid=${appId}&redirect_uri=${uri}&response_type=code&scope=snsapi_base&state=${st}#wechat_redirect`;
}

/**
 * 创建微信支付订单
 * @returns {{ type: 'jsapi', params: object } | { type: 'mweb', mwebUrl: string, outTradeNo: string }}
 */
export async function createWechatOrder({
  paymentConfig,
  outTradeNo,
  body,
  totalFeeFen,
  clientIp,
  openid,
  isWechatBrowser,
  sceneInfo,
}) {
  const { appId, mchId, apiKey, notifyUrl } = paymentConfig;
  const base = {
    appid: appId,
    mch_id: mchId,
    nonce_str: crypto.randomBytes(16).toString('hex'),
    body: body.slice(0, 40),
    out_trade_no: outTradeNo,
    total_fee: String(totalFeeFen),
    spbill_create_ip: clientIp || '127.0.0.1',
    notify_url: notifyUrl,
  };

  if (isWechatBrowser) {
    if (!openid) {
      throw new Error('请在微信内打开并完成授权后再支付');
    }
    base.trade_type = 'JSAPI';
    base.openid = openid;
  } else {
    base.trade_type = 'MWEB';
    base.scene_info = JSON.stringify({
      h5_info: {
        type: 'Wap',
        wap_url: sceneInfo?.wapUrl || 'https://example.com',
        wap_name: sceneInfo?.wapName || '培训班报名',
      },
    });
  }

  base.sign = buildSign(base, apiKey);
  const xml = objToXml(base);
  const respXml = await postXml(UNIFIED_ORDER_URL, xml);
  const resp = xmlToObj(respXml);

  if (resp.return_code !== 'SUCCESS') {
    throw new Error(resp.return_msg || '微信支付请求失败');
  }
  if (resp.result_code !== 'SUCCESS') {
    throw new Error(resp.err_code_des || resp.err_code || '微信支付下单失败');
  }

  if (isWechatBrowser) {
    const payParams = {
      appId,
      timeStamp: String(Math.floor(Date.now() / 1000)),
      nonceStr: crypto.randomBytes(16).toString('hex'),
      package: `prepay_id=${resp.prepay_id}`,
      signType: 'MD5',
    };
    payParams.paySign = buildSign(payParams, apiKey);
    return { type: 'jsapi', params: payParams, prepayId: resp.prepay_id };
  }

  return { type: 'mweb', mwebUrl: resp.mweb_url, prepayId: resp.prepay_id };
}

/** 验证支付回调签名 */
export function verifyNotifySign(params, apiKey) {
  const sign = params.sign;
  if (!sign) return false;
  return buildSign(params, apiKey) === sign;
}

export { xmlToObj, buildSign };
