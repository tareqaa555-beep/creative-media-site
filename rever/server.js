const http = require('http');
const fs = require('fs');
const path = require('path');
const { handler } = require('./portal-api');

const ROOT = __dirname;
const PORT = process.env.PORT || 3000;
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon', '.ttf': 'font/ttf', '.woff2': 'font/woff2', '.woff': 'font/woff',
  '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml; charset=utf-8'
};
const ALLOWED = ['.html','.js','.css','.json','.webmanifest','.png','.jpg','.jpeg','.svg','.ico','.ttf','.woff2','.woff','.txt'];

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', c => { data += c; if (data.length > 1000000) { reject(new Error('too large')); req.destroy(); } });
    req.on('end', () => resolve(data));
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  try {
    const u = new URL(req.url, 'http://localhost');
    let p = decodeURIComponent(u.pathname);
    if (p === '/api/portal') {
      if (req.method === 'OPTIONS') { res.writeHead(204, { 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' }); return res.end(); }
      if (req.method !== 'POST') { res.writeHead(405, { 'Content-Type': 'application/json; charset=utf-8' }); return res.end(JSON.stringify({ ok: false, error: 'الطريقة غير مسموحة.' })); }
      const body = await readBody(req);
      const out = await handler({ httpMethod: 'POST', body, isBase64Encoded: false });
      res.writeHead(out.statusCode || 200, out.headers || { 'Content-Type': 'application/json; charset=utf-8' });
      return res.end(out.body || '');
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405, { 'Content-Type': 'text/plain' }); return res.end('Method Not Allowed'); }
    if (p === '/') p = '/index.html';
    if (p === '/server.js' || p === '/portal-api.js' || p === '/package.json' || p.startsWith('/rever') || p.startsWith('/.git')) { res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' }); return res.end('<h1>404</h1>'); }
    let file = path.normalize(path.join(ROOT, p));
    if (!file.startsWith(ROOT)) { res.writeHead(403); return res.end('Forbidden'); }
    if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      if (fs.existsSync(file + '.html')) file = file + '.html';
      else if (fs.existsSync(path.join(file, 'index.html'))) file = path.join(file, 'index.html');
      else { res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' }); return res.end('<h1>404</h1>'); }
    }
    const ext = path.extname(file).toLowerCase();
    if (!ALLOWED.includes(ext)) { res.writeHead(404); return res.end('Not found'); }
    const data = fs.readFileSync(file);
    const headers = { 'Content-Type': MIME[ext] || 'application/octet-stream', 'X-Content-Type-Options': 'nosniff' };
    if (ext === '.html') headers['Cache-Control'] = 'no-cache';
    if (ext === '.js' || ext === '.css') headers['Cache-Control'] = 'public, max-age=300';
    res.writeHead(200, headers);
    res.end(req.method === 'HEAD' ? undefined : data);
  } catch (e) {
    res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ ok: false, error: 'server error' }));
  }
});
server.listen(PORT, '0.0.0.0', () => console.log('listening on ' + PORT));
