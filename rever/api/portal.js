const { handler } = require('../portal-api');
module.exports = async (req, res) => {
  try {
    if (req.method === 'OPTIONS') { res.setHeader('Access-Control-Allow-Methods','POST, OPTIONS'); res.setHeader('Access-Control-Allow-Headers','Content-Type'); res.status(204).end(); return; }
    if (req.method !== 'POST') { res.status(405).json({ ok: false, error: 'الطريقة غير مسموحة.' }); return; }
    let body = req.body;
    if (Buffer.isBuffer(body)) body = body.toString('utf8');
    if (body && typeof body === 'object') body = JSON.stringify(body);
    const out = await handler({ httpMethod: 'POST', body: body || '', isBase64Encoded: false });
    res.status(out.statusCode || 200);
    const hdrs = out.headers || {};
    Object.keys(hdrs).forEach(k => res.setHeader(k, hdrs[k]));
    res.send(out.body || '');
  } catch (e) {
    res.status(500).json({ ok: false, error: 'server error' });
  }
};
