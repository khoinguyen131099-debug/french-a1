// Kiểm tra service worker khi máy chủ chuyển hướng /index.html về / (như Cloudflare).
// Chạy: node tests/sw-redirect.cjs  (cần Playwright; không thuộc npm test)
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const root = path.join(__dirname, '..', 'app');
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p === '/index.html') { res.writeHead(308, { Location: '/' }); return res.end(); }
  if (p.endsWith('/')) p += 'index.html';
  const f = path.join(root, p);
  fs.readFile(f, (e, d) => {
    if (e) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' });
    res.end(d);
  });
});
(async () => {
  await new Promise((r) => server.listen(0, r));
  const url = 'http://localhost:' + server.address().port + '/';
  const b = await chromium.launch(); const p = await (await b.newContext()).newPage();
  let ok = true;
  try {
    await p.goto(url); await p.waitForSelector('h1');
    await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(1500);
    for (let i = 0; i < 2; i++) { await p.reload(); await p.waitForSelector('h1', { timeout: 5000 }); }
  } catch (e) { ok = false; console.log('Lỗi:', e.message.split('\n')[0]); }
  console.log(ok ? 'PASS: tải lại được khi /index.html bị chuyển hướng' : 'FAIL: service worker trả phản hồi bị chuyển hướng');
  await b.close(); server.close(); process.exit(ok ? 0 : 1);
})();
