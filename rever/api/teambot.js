/* بوت تلغرام لفريق عمل Creative Media — @Cryemen_bot
   Vercel serverless webhook. Env: TEAM_BOT_TOKEN, TEAM_HOOK_SECRET, GEMINI_KEY, GROQ_KEY */
const crypto = require('crypto');

const BOT_USERNAME = 'Cryemen_bot';
const TG = 'https://api.telegram.org/bot';
const RAW = 'https://raw.githubusercontent.com/tareqaa555-beep/creative-media-site/main/';
const GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';
const GEMINI_MODELS = ['gemini-3.5-flash', 'gemini-3.5-flash-lite', 'gemini-3.8-flash'];
const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_MODELS = ['openai/gpt-oss-120b', 'openai/gpt-oss-20b', 'qwen/qwen3.8-27b'];

const STAFF = {
  strategy: { name: 'سالم العزي', role: 'المدير الإبداعي للاستراتيجية وخدمة العملاء' },
  content: { name: 'هدى الشامي', role: 'كاتبة المحتوى والإعلانات' },
  design: { name: 'ياسر المقطري', role: 'تصميم البوسترات والفيديو' },
  publish: { name: 'منى الحكيمي', role: 'مسؤولة النشر على المنصات' },
  tech: { name: 'فؤاد الحداد', role: 'مطوّر التطبيقات والأنظمة' },
  internal: { name: 'نجيب الشيباني', role: 'المساعد الداخلي للفريق' },
  hyv: { name: 'انتصار معياد', role: 'السكرتارية والمواعيد' },
  ship: { name: 'بشير العمراني', role: 'تنفيذ الطلبات' },
  intake: { name: 'ريم الصبري', role: 'الاستقبال والاستمارة' },
  review: { name: 'طارق الجعدي', role: 'المدير العام' },
};

const ROUTER_PROMPT = `أنت موزّع طلبات فريق كريتيف ميديا. حوّل الطلب للموظف الأقدر على تنفيذه فعلياً حسب قدراته:
- strategy (سالم العزي): الخطط، الحملات، العروض والأسعار، ردود العملاء، الاستشارات، التقارير. لا يبني ولا ينشر.
- content (هدى الشامي): نصوص المنشورات والإعلانات والسكربتات والرسائل النصية. لا تصاميم ولا نشر.
- design (ياسر المقطري): البوسترات والصور والهوية البصرية والفيديو والموشن، توليد الصور وتعديلها.
- publish (منى الحكيمي): جداول النشر، اختيار المنصات والتوقيت، إدارة صفحات التواصل.
- tech (فؤاد الحداد): بناء المواقع والصفحات والتطبيقات والأنظمة والأكواد والأتمتة وأي طلب HTML/برمجة.
- internal (نجيب الشيباني): المهام الداخلية، تنظيم الفريق، متابعة العملاء، التقارير الدورية.
- hyv (انتصار معياد): المواعيد، التذكيرات، الحجوزات، الرسائل والمتابعات الشخصية.
- ship (بشير العمراني): التنفيذ الفعلي عبر Ship عندما يطلب العميل تنفيذاً صريحاً يحتاج أدوات (بناء شيء ونشره، إرسال، توليد ملف/صورة جاهزة) ولا يحدد موظفاً.
قاعدة: صفحة ويب أو موقع أو أداة أو كود = tech ولو ذُكر التصميم. صورة أو بوستر = design ولو ذُكرت الحملة. إذا طلب العميل موظفاً بالاسم استخدمه هو.
أجب بكلمة واحدة فقط: معرف القسم بالإنجليزي دون أي شرح.`;

const HELP_TEXT = 'فريق عمل Creative Media\n\nأرسل طلبك هنا وسيوجَّه للموظف المناسب ويرد عليك.\n\nالأوامر:\n/team — أعضاء الفريق\n/help — هذه الرسالة\n/id — معرّف المحادثة والحساب';

const TEAM_TEXT =
  'فريق عمل Creative Media 👥\n\n' +
  Object.entries(STAFF).filter(([k]) => !['intake', 'review', 'ship'].includes(k))
    .map(([, v]) => `• ${v.name} — ${v.role}`).join('\n') +
  '\n• بشير العمراني — تنفيذ الطلبات (عبر Ship)\n\n' +
  'أرسل طلبك في المجموعة مع @' + BOT_USERNAME + ' أو بالرد على رسالة البوت.';

const cache = { kb: null, kbAt: 0, prompts: {} };

async function rawText(path) {
  const r = await fetch(RAW + path, { cache: 'no-store' });
  if (!r.ok) throw new Error('fetch ' + path + ' ' + r.status);
  return await r.text();
}
async function getKB() {
  if (cache.kb && Date.now() - cache.kbAt < 300000) return cache.kb;
  const t = await rawText('kb-team.txt');
  cache.kb = t; cache.kbAt = Date.now();
  return t;
}
async function getPrompt(name) {
  const c = cache.prompts[name];
  if (c && Date.now() - c.at < 300000) return c.t;
  const t = (await rawText('team-prompts/' + name + '.txt')).trim();
  cache.prompts[name] = { t, at: Date.now() };
  return t;
}

function keys() {
  return {
    groq: (process.env.GROQ_KEY || '').trim(),
    gemini: (process.env.GEMINI_KEY || '').trim(),
  };
}

async function groqCall(system, userText, temperature) {
  const k = keys().groq;
  if (!k) throw new Error('no groq key');
  const messages = [];
  if (system) messages.push({ role: 'system', content: system });
  messages.push({ role: 'user', content: userText });
  let lastErr = null;
  for (const model of GROQ_MODELS) {
    try {
      const res = await fetch(GROQ_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + k },
        body: JSON.stringify({ model, messages, temperature, max_tokens: 2048 }),
      });
      if (res.ok) {
        const j = await res.json();
        const t = (j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content) || '';
        if (t.trim()) return t.trim();
        continue;
      }
      const raw = await res.text().catch(() => '');
      lastErr = new Error('groq ' + res.status + ' ' + raw.slice(0, 200));
      if (res.status === 401 || res.status === 403) break;
    } catch (e) { lastErr = e; }
  }
  throw lastErr || new Error('groq failed');
}

async function geminiCall(system, userText, temperature) {
  const k = keys().gemini;
  if (!k) throw new Error('no gemini key');
  const body = {
    contents: [{ role: 'user', parts: [{ text: userText }] }],
    generationConfig: { temperature, maxOutputTokens: 2048 },
  };
  if (system) body.systemInstruction = { parts: [{ text: system }] };
  let lastErr = null;
  for (const model of GEMINI_MODELS) {
    try {
      const res = await fetch(GEMINI_BASE + '/' + model + ':generateContent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': k },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        const j = await res.json();
        const cand = j.candidates && j.candidates[0];
        const t = cand && cand.content && cand.content.parts ? cand.content.parts.map(p => p.text || '').join('') : '';
        if (t.trim()) return t.trim();
        continue;
      }
      const raw = await res.text().catch(() => '');
      lastErr = new Error('gemini ' + res.status + ' ' + raw.slice(0, 200));
    } catch (e) { lastErr = e; }
  }
  throw lastErr || new Error('gemini failed');
}

async function llm(system, userText, temperature = 0.7) {
  const k = keys();
  let firstErr = null;
  if (k.groq) {
    try { return await groqCall(system, userText, temperature); }
    catch (e) { firstErr = e; }
  }
  if (k.gemini) {
    try { return await geminiCall(system, userText, temperature); }
    catch (e) { if (!firstErr) firstErr = e; }
  }
  throw firstErr || new Error('no provider');
}

async function tg(method, payload) {
  const token = process.env.TEAM_BOT_TOKEN;
  const r = await fetch(TG + token + '/' + method, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return await r.json().catch(() => ({}));
}

function escHtml(s) {
  return String(s || '').replace(/[&<>]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[m]));
}

async function sendText(chatId, text, replyTo) {
  const chunks = [];
  let t = String(text || '').trim();
  while (t.length > 3800) {
    let cut = t.lastIndexOf('\n', 3800);
    if (cut < 1500) cut = 3800;
    chunks.push(t.slice(0, cut));
    t = t.slice(cut).trim();
  }
  if (t) chunks.push(t);
  for (const c of chunks) {
    await tg('sendMessage', {
      chat_id: chatId,
      text: c,
      parse_mode: 'HTML',
      ...(replyTo ? { reply_to_message_id: replyTo, allow_sending_without_reply: true } : {}),
    });
  }
}

function isAddressed(msg) {
  if (msg.chat.type === 'private') return true;
  const text = msg.text || '';
  const lower = text.toLowerCase();
  if (lower.includes('@' + BOT_USERNAME.toLowerCase())) return true;
  if (msg.reply_to_message && msg.reply_to_message.from && (msg.reply_to_message.from.username || '').toLowerCase() === BOT_USERNAME.toLowerCase()) return true;
  const ents = msg.entities || [];
  for (const e of ents) {
    if (e.type === 'mention') {
      const mention = text.slice(e.offset, e.offset + e.length).toLowerCase();
      if (mention === '@' + BOT_USERNAME.toLowerCase()) return true;
    }
    if (e.type === 'text_mention' && e.user && e.user.id === msg.from.id && false) return true;
  }
  return false;
}

async function handleMessage(msg) {
  const chatId = msg.chat.id;
  const from = msg.from || {};
  if (from.is_bot) return;
  let text = (msg.text || '').trim();
  if (!text) {
    if (isAddressed(msg)) {
      await sendText(chatId, 'أرسل طلبك نصاً في الرسالة، وسيوجَّه للموظف المناسب.', msg.message_id);
    }
    return;
  }

  if (text.startsWith('/')) {
    const cmd = text.split(/\s+/)[0].split('@')[0];
    if (cmd === '/start' || cmd === '/help') { await sendText(chatId, escHtml(HELP_TEXT), msg.message_id); return; }
    if (cmd === '/team') { await sendText(chatId, escHtml(TEAM_TEXT), msg.message_id); return; }
    if (cmd === '/id') { await sendText(chatId, escHtml('chat: ' + chatId + '\nuser: ' + (from.id || '')), msg.message_id); return; }
    return;
  }

  if (!isAddressed(msg)) return;

  text = text.replace(new RegExp('@' + BOT_USERNAME, 'ig'), '').trim();
  if (!text) return;

  await tg('sendChatAction', { chat_id: chatId, action: 'typing' });
  try {
    const kb = await getKB();
    let context = '';
    if (msg.reply_to_message && msg.reply_to_message.text) {
      context = 'رسالة سابقة في المحادثة:\n' + msg.reply_to_message.text.slice(0, 1500) + '\n\n';
    }
    const fullReq = context + text;

    // 1) route
    let targetId = (await llm(ROUTER_PROMPT, fullReq, 0.2)).trim().toLowerCase().replace(/[^a-z_]/g, '');
    if (!STAFF[targetId] || ['intake', 'review'].includes(targetId)) targetId = 'strategy';
    await tg('sendChatAction', { chat_id: chatId, action: 'typing' });

    // 2) employee answer
    const spec = await getPrompt('spec_' + targetId);
    const userText = 'قاعدة معرفة كريتيف ميديا:\n' + kb + '\n\nطلب العميل:\n' + fullReq;
    const answer = await llm(spec, userText, 0.7);
    const who = STAFF[targetId] || { name: 'الفريق' };
    await sendText(chatId, '<b>' + escHtml(who.name) + '</b>\n' + escHtml(answer), msg.message_id);
  } catch (e) {
    await sendText(chatId, '⚠️ تعذر إكمال الرد الآن، حاول مرة ثانية أو أعد صياغة طلبك.', msg.message_id);
  }
}

const seen = new Set();

module.exports = async (req, res) => {
  if (req.method === 'GET') { res.status(200).json({ ok: true, bot: BOT_USERNAME }); return; }
  if (req.method !== 'POST') { res.status(405).json({ ok: false }); return; }
  const secret = process.env.TEAM_HOOK_SECRET || '';
  const got = req.headers['x-telegram-bot-api-secret-token'] || '';
  if (secret) {
    const a = Buffer.from(String(got));
    const b = Buffer.from(secret);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) { res.status(401).json({ ok: false }); return; }
  }
  let update = req.body;
  if (Buffer.isBuffer(update)) update = update.toString('utf8');
  if (typeof update === 'string') { try { update = JSON.parse(update); } catch (e) { update = {}; } }
  try {
    const uid = update && update.update_id;
    if (uid !== undefined) {
      if (seen.has(uid)) { res.status(200).json({ ok: true, dup: true }); return; }
      seen.add(uid);
      if (seen.size > 500) { const first = seen.values().next().value; seen.delete(first); }
    }
    const msg = update && (update.message || update.edited_message);
    if (msg) {
      await handleMessage(msg);
    }
    res.status(200).json({ ok: true });
  } catch (e) {
    res.status(200).json({ ok: true, err: String((e && e.message) || e).slice(0, 200) });
  }
};
