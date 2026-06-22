/** 校验中国大陆 11 位手机号 */
export function isValidPhone(phone) {
  return /^1[3-9]\d{9}$/.test(String(phone || '').trim());
}

/** 校验 18 位身份证号（含末位 X） */
export function isValidIdCard(idCard) {
  const s = String(idCard || '').trim().toUpperCase();
  if (!/^\d{17}[\dX]$/.test(s)) return false;
  const weights = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2];
  const codes = '10X98765432';
  let sum = 0;
  for (let i = 0; i < 17; i++) sum += parseInt(s[i], 10) * weights[i];
  return codes[sum % 11] === s[17];
}

export function validateSignup(body) {
  const name = String(body.name || '').trim();
  const phone = String(body.phone || '').trim();
  const idCard = String(body.idCard || '').trim().toUpperCase();
  const email = String(body.email || '').trim();

  if (!name || name.length < 2 || name.length > 20) {
    return { ok: false, error: '请输入 2～20 字姓名' };
  }
  if (!isValidPhone(phone)) {
    return { ok: false, error: '请输入正确的手机号' };
  }
  if (!isValidIdCard(idCard)) {
    return { ok: false, error: '请输入正确的身份证号' };
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: '邮箱格式不正确' };
  }
  return {
    ok: true,
    data: {
      name,
      phone,
      idCard,
      company: String(body.company || '').trim(),
      job: String(body.job || '').trim(),
      email,
      remark: String(body.remark || '').trim(),
      pageId: String(body.pageId || 'default'),
      source: String(body.source || '').trim() || null,
      openid: String(body.openid || '').trim() || null,
    },
  };
}

/** 手机号脱敏 */
export function maskPhone(phone) {
  const s = String(phone || '');
  if (s.length !== 11) return s;
  return `${s.slice(0, 3)}****${s.slice(7)}`;
}

/** 身份证号脱敏 */
export function maskIdCard(idCard) {
  const s = String(idCard || '');
  if (s.length < 8) return s;
  return `${s.slice(0, 4)}**********${s.slice(-4)}`;
}
