const crypto = require('crypto');
const GH_TOKEN = process.env.GH_TOKEN || '';
const REPO = process.env.GH_REPO || '';
const BRANCH = process.env.GH_BRANCH || 'main';
const ADMIN_PASSWORD = process.env.PORTAL_ADMIN_PASSWORD || '';
const STATUSES = ['جديد','قيد المراجعة','عرض سعر','قيد التنفيذ','مراجعة','مكتمل'];
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

const headers = () => ({
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff'
});
const reply = (statusCode, obj) => ({ statusCode, headers: headers(), body: JSON.stringify(obj) });
const str = (v, max) => typeof v === 'string' ? v.trim().slice(0, max) : '';
const digits = (v) => String(v || '').replace(/\D/g, '');
function cleanLink(v) {
  const s = str(v, 500);
  if (!s) return '';
  try {
    const u = new URL(s);
    if (u.protocol === 'http:' || u.protocol === 'https:') return u.toString();
  } catch (e) {}
  return null;
}

function newCode() {
  const bytes = crypto.randomBytes(6);
  let out = '';
  for (let i = 0; i < 6; i++) out += ALPHABET[bytes[i] % ALPHABET.length];
  return 'CM-' + out;
}

function isAdmin(pass) {
  if (!ADMIN_PASSWORD || typeof pass !== 'string') return false;
  const a = Buffer.from(pass);
  const b = Buffer.from(ADMIN_PASSWORD);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

async function gh(url, opts) {
  return fetch(url, Object.assign({
    headers: {
      Authorization: 'Bearer ' + GH_TOKEN,
      Accept: 'application/vnd.github+json',
      'User-Agent': 'creative-media-portal',
      'X-GitHub-Api-Version': '2022-11-28'
    }
  }, opts || {}));
}

async function getFile(path) {
  const res = await gh('https://api.github.com/repos/' + REPO + '/contents/' + path + '?ref=' + encodeURIComponent(BRANCH));
  if (res.status === 404) return null;
  if (!res.ok) throw new Error('GitHub read failed (' + res.status + ')');
  const j = await res.json();
  const text = Buffer.from(String(j.content || '').replace(/\s/g, ''), 'base64').toString('utf8');
  return { sha: j.sha, data: JSON.parse(text) };
}

async function putFile(path, data, sha, message) {
  const body = {
    message: message,
    content: Buffer.from(JSON.stringify(data, null, 2)).toString('base64'),
    branch: BRANCH
  };
  if (sha) body.sha = sha;
  const res = await gh('https://api.github.com/repos/' + REPO + '/contents/' + path, {
    method: 'PUT',
    headers: {
      Authorization: 'Bearer ' + GH_TOKEN,
      Accept: 'application/vnd.github+json',
      'User-Agent': 'creative-media-portal',
      'X-GitHub-Api-Version': '2022-11-28',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  });
  if (!res.ok) {
    const t = await res.text();
    throw new Error('GitHub write failed (' + res.status + '): ' + t.slice(0, 120));
  }
  return true;
}

async function listFiles() {
  const res = await gh('https://api.github.com/repos/' + REPO + '/contents/requests?ref=' + encodeURIComponent(BRANCH));
  if (res.status === 404) return [];
  if (!res.ok) throw new Error('GitHub list failed (' + res.status + ')');
  const arr = await res.json();
  if (!Array.isArray(arr)) return [];
  return arr.filter(x => x.type === 'file' && /\.json$/i.test(x.name)).map(x => x.name);
}

function publicRequest(r) {
  const history = Array.isArray(r.history) ? r.history.map(h => {
    const item = { status: String(h.status || ''), note: String(h.note || ''), at: h.at || '' };
    const link = cleanLink(h.link);
    if (link) item.link = link;
    return item;
  }) : [];
  return {
    code: r.code, name: r.name, service: r.service, budget: r.budget, details: r.details,
    status: r.status, createdAt: r.createdAt, updatedAt: r.updatedAt, history
  };
}

async function createRequest(b) {
  const name = str(b.name, 80);
  const phone = digits(b.phone).slice(0, 15);
  const service = str(b.service, 80);
  const budget = str(b.budget, 80);
  const details = str(b.details, 2000);
  if (name.length < 2) return reply(400, { ok: false, error: 'يرجى كتابة الاسم الكامل.' });
  if (phone.length < 7 || phone.length > 15) return reply(400, { ok: false, error: 'يرجى كتابة رقم جوال صحيح.' });
  if (!service) return reply(400, { ok: false, error: 'يرجى اختيار الخدمة المطلوبة.' });
  if (details.length < 5) return reply(400, { ok: false, error: 'يرجى كتابة تفاصيل المشروع.' });
  const now = new Date().toISOString();
  for (let attempt = 0; attempt < 5; attempt++) {
    const code = newCode();
    const path = 'requests/' + code + '.json';
    const existing = await getFile(path);
    if (existing) continue;
    const data = {
      code, name, phone, service, budget, details,
      status: 'جديد',
      createdAt: now,
      updatedAt: now,
      history: [{ status: 'جديد', note: 'تم استلام طلبك وسنراجعه قريباً.', at: now }]
    };
    try {
      await putFile(path, data, null, 'طلب جديد ' + code);
      return reply(200, { ok: true, code, request: publicRequest(data) });
    } catch (e) {
      if (attempt === 4) throw e;
    }
  }
  return reply(500, { ok: false, error: 'تعذر إنشاء الطلب، حاول مرة أخرى.' });
}

async function getRequest(b) {
  const code = str(b.code, 20).toUpperCase();
  const phone = digits(b.phone);
  if (!code || !phone) return reply(400, { ok: false, error: 'يرجى إدخال كود الطلب ورقم الجوال.' });
  const file = await getFile('requests/' + code + '.json');
  if (!file) return reply(404, { ok: false, error: 'لم نجد طلباً بهذه البيانات.' });
  const storedPhone = digits(file.data.phone);
  const tail = phone.slice(-9);
  if (storedPhone.slice(-9) !== tail) return reply(404, { ok: false, error: 'لم نجد طلباً بهذه البيانات.' });
  return reply(200, { ok: true, request: publicRequest(file.data) });
}

async function adminList(pass) {
  if (!isAdmin(pass)) return reply(401, { ok: false, error: 'كلمة المرور غير صحيحة.' });
  const names = await listFiles();
  const items = await Promise.all(names.map(async n => {
    try { const f = await getFile('requests/' + n); return f ? f.data : null; } catch (e) { return null; }
  }));
  const requests = items.filter(Boolean).sort((a, b2) => String(b2.createdAt || '').localeCompare(String(a.createdAt || '')));
  return reply(200, { ok: true, requests });
}

async function adminUpdate(b) {
  if (!isAdmin(b.password)) return reply(401, { ok: false, error: 'كلمة المرور غير صحيحة.' });
  const code = str(b.code, 20).toUpperCase();
  const status = str(b.status, 40);
  const note = str(b.note, 500);
  const linkRaw = str(b.link, 500);
  const link = linkRaw ? cleanLink(linkRaw) : '';
  if (linkRaw && (link === null || !link)) return reply(400, { ok: false, error: 'رابط المعاينة يجب أن يبدأ بـ http أو https.' });
  if (!code) return reply(400, { ok: false, error: 'كود الطلب مطلوب.' });
  if (!STATUSES.includes(status)) return reply(400, { ok: false, error: 'الحالة غير صحيحة.' });
  const path = 'requests/' + code + '.json';
  const file = await getFile(path);
  if (!file) return reply(404, { ok: false, error: 'الطلب غير موجود.' });
  const now = new Date().toISOString();
  const data = file.data;
  data.status = status;
  data.updatedAt = now;
  if (!Array.isArray(data.history)) data.history = [];
  const entry = { status, note: note || '', at: now };
  if (link) entry.link = link;
  data.history.push(entry);
  await putFile(path, data, file.sha, 'تحديث حالة الطلب ' + code + ' إلى ' + status);
  return reply(200, { ok: true, request: data });
}

exports.handler = async (event) => {
  try {
    if (event.httpMethod === 'OPTIONS') return { statusCode: 204, headers: { 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' }, body: '' };
    if (event.httpMethod !== 'POST') return reply(405, { ok: false, error: 'الطريقة غير مسموحة.' });
    if (!GH_TOKEN || !REPO) return reply(500, { ok: false, error: 'إعدادات البوابة غير مكتملة.' });
    let raw = event.body || '';
    if (event.isBase64Encoded) raw = Buffer.from(raw, 'base64').toString('utf8');
    let b;
    try { b = JSON.parse(raw || '{}'); } catch (e) { return reply(400, { ok: false, error: 'بيانات غير صالحة.' }); }
    const action = str(b.action, 30);
    if (action === 'create') return await createRequest(b);
    if (action === 'get') return await getRequest(b);
    if (action === 'admin_list') return await adminList(b.password);
    if (action === 'admin_update') return await adminUpdate(b);
    return reply(400, { ok: false, error: 'إجراء غير معروف.' });
  } catch (e) {
    return reply(502, { ok: false, error: 'تعذر الاتصال بخدمة الطلبات، حاول بعد قليل.' });
  }
};
