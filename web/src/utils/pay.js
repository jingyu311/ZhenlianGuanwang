/** 调起微信 JSAPI 支付（微信内置浏览器） */
export function invokeWechatPay(params) {
  return new Promise((resolve, reject) => {
    function onBridgeReady() {
      WeixinJSBridge.invoke(
        'getBrandWCPayRequest',
        {
          appId: params.appId,
          timeStamp: params.timeStamp,
          nonceStr: params.nonceStr,
          package: params.package,
          signType: params.signType,
          paySign: params.paySign,
        },
        (res) => {
          if (res.err_msg === 'get_brand_wcpay_request:ok') {
            resolve(res);
          } else if (res.err_msg === 'get_brand_wcpay_request:cancel') {
            reject(new Error('您已取消支付'));
          } else {
            reject(new Error(res.err_msg || '支付失败'));
          }
        }
      );
    }

    if (typeof WeixinJSBridge === 'undefined') {
      if (document.addEventListener) {
        document.addEventListener('WeixinJSBridgeReady', onBridgeReady, false);
      } else {
        reject(new Error('请在微信内打开以完成支付'));
      }
    } else {
      onBridgeReady();
    }
  });
}

/** 校验手机号 */
export function isValidPhone(phone) {
  return /^1[3-9]\d{9}$/.test(String(phone || '').trim());
}

/** 校验身份证号 */
export function isValidIdCard(idCard) {
  const s = String(idCard || '').trim().toUpperCase();
  if (!/^\d{17}[\dX]$/.test(s)) return false;
  const weights = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2];
  const codes = '10X98765432';
  let sum = 0;
  for (let i = 0; i < 17; i++) sum += parseInt(s[i], 10) * weights[i];
  return codes[sum % 11] === s[17];
}
