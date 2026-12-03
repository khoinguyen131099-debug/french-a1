// Kiểm thử trên Chromium: PWA, offline, lưu dữ liệu, sao lưu/khôi phục thật, bố cục theo thiết bị.
// Chạy: python3 -m http.server 8123 --directory app &  rồi  node tests/e2e.cjs
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8123/';
const results = [];
const check = (name, ok, extra = '') => { results.push(ok); console.log((ok ? 'PASS ' : 'FAIL ') + name + (extra ? '  ' + extra : '')); };

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1194, height: 834 }, acceptDownloads: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });

  await page.goto(BASE);
  await page.waitForSelector('h1');
  check('trang chủ hiển thị', (await page.textContent('h1')).includes('Français'));
  check('nội dung tải được (5 mục mẫu)', (await page.textContent('main')).includes('5 mục'));

  // Service worker và offline
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await page.waitForFunction(() => navigator.serviceWorker.controller);
  await ctx.setOffline(true);
  await page.reload();
  await page.waitForSelector('h1');
  check('mở lại được khi offline', (await page.textContent('main')).includes('5 mục'));
  await page.goto(BASE + '#/settings');
  await page.waitForSelector('text=Sao lưu và khôi phục');
  check('trang Cài đặt hoạt động offline', true);
  await ctx.setOffline(false);

  // Tự động lưu tiến độ: ghi, tải lại, còn nguyên
  await page.evaluate(async () => {
    const p = await import('/js/core/progress.js');
    await p.recordAnswer('a1.vocab.bonjour', true);
    await p.recordAnswer('a1.vocab.bonjour', true);
    await p.recordAnswer('a1.vocab.livre', false);
  });
  await page.reload();
  const kept = await page.evaluate(async () => (await (await import('/js/core/progress.js')).allProgress()).length);
  check('tiến độ còn sau khi tải lại', kept === 2, 'bản ghi=' + kept);

  // Xuất sao lưu thật (qua nút), kiểm tra nội dung file
  await page.goto(BASE + '#/settings');
  await page.waitForSelector('text=Xuất sao lưu');
  const [download] = await Promise.all([page.waitForEvent('download'), page.click('text=Xuất sao lưu')]);
  const fs = require('fs');
  const path = await download.path();
  const text = fs.readFileSync(path, 'utf8');
  const parsed = JSON.parse(text);
  check('file sao lưu đúng cấu trúc', parsed.app === 'french-a1' && parsed.data.progress.length === 2 && !!parsed.checksum);
  check('tên file đúng mẫu', /^french-a1-backup-\d{8}-\d{4}\.json$/.test(download.suggestedFilename()), download.suggestedFilename());
  check('có ghi nhận thời điểm sao lưu', (await page.textContent('main')).includes('Sao lưu gần nhất'));

  // Mất dữ liệu rồi khôi phục bằng nút "Nhập sao lưu"
  await page.evaluate(async () => {
    const db = await import('/js/core/db.js');
    await db.run('progress', 'readwrite', (s) => db.wrap(s.clear()));
  });
  await page.goto(BASE + '#/settings');
  await page.setInputFiles('#import-file', path);
  await page.waitForSelector('text=Đã gộp 2 bản ghi');
  const back = await page.evaluate(async () => (await (await import('/js/core/progress.js')).allProgress()).length);
  check('khôi phục từ file đưa lại 2 bản ghi', back === 2, 'bản ghi=' + back);

  // File lỗi: bị từ chối, dữ liệu không đổi
  const before = await page.evaluate(async () => JSON.stringify(await (await import('/js/core/progress.js')).allProgress()));
  const badTamper = JSON.parse(text); badTamper.data.progress[0].correct = 99;
  const badFiles = {
    'hong.json': text.slice(0, 200),
    'sai-app.json': JSON.stringify({ ...JSON.parse(text), app: 'khac' }),
    'bi-sua.json': JSON.stringify(badTamper),
  };
  for (const [name, content] of Object.entries(badFiles)) {
    await page.setInputFiles('#import-file', { name, mimeType: 'application/json', buffer: Buffer.from(content) });
    await page.waitForSelector('text=Không nhập được');
    const after = await page.evaluate(async () => JSON.stringify(await (await import('/js/core/progress.js')).allProgress()));
    check('từ chối ' + name + ' và không đổi dữ liệu', after === before);
  }

  // Hoàn tác lần nhập
  await page.goto(BASE + '#/settings');
  await page.waitForSelector('text=Hoàn tác lần nhập gần nhất');
  page.once('dialog', (d) => d.accept());
  await page.click('text=Hoàn tác lần nhập gần nhất');
  await page.waitForSelector('text=Đã hoàn tác');
  const undone = await page.evaluate(async () => (await (await import('/js/core/progress.js')).allProgress()).length);
  check('hoàn tác đưa dữ liệu về trước lần nhập', undone === 0, 'bản ghi=' + undone);

  // Công cụ thử chỉ xóa bản ghi test.*
  await page.evaluate(async () => { await (await import('/js/core/progress.js')).recordAnswer('a1.vocab.maison', true); });
  await page.goto(BASE + '#/settings');
  await page.click('text=Thêm bản ghi thử');
  await page.waitForSelector('text=Đã thêm bản ghi thử');
  await page.click('text=Xóa bản ghi thử');
  await page.waitForSelector('text=Đã xóa 1 bản ghi thử');
  const left = await page.evaluate(async () => (await (await import('/js/core/progress.js')).allProgress()).map((r) => r.itemId));
  check('xóa bản ghi thử không đụng dữ liệu thật', left.length === 1 && left[0] === 'a1.vocab.maison', left.join(','));

  // Bố cục theo thiết bị mục tiêu
  const shots = [
    ['ipad-ngang', 1194, 834], ['ipad-doc', 834, 1194], ['iphone-doc', 430, 932],
  ];
  for (const [name, w, h] of shots) {
    await page.setViewportSize({ width: w, height: h });
    for (const route of ['#/', '#/settings']) {
      await page.goto(BASE + route);
      await page.waitForSelector('h1');
      const m = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
        navPos: getComputedStyle(document.querySelector('.nav')).position,
        navRect: document.querySelector('.nav').getBoundingClientRect().toJSON(),
        smallTargets: [...document.querySelectorAll('button, .btn, .nav a')].filter((e) => e.getBoundingClientRect().height < 44).length,
      }));
      check(`${name} ${route}: không tràn ngang, nút đủ lớn`, !m.overflow && m.smallTargets === 0, `overflow=${m.overflow} nhỏ=${m.smallTargets}`);
      if (route === '#/settings') await page.screenshot({ path: process.env.SHOTS ? `${process.env.SHOTS}/${name}.png` : undefined, fullPage: false }).catch(() => {});
    }
  }

  check('không có lỗi console/trang', errors.length === 0, errors.join(' | '));
  await browser.close();
  const failed = results.filter((x) => !x).length;
  console.log(`\n${results.length - failed}/${results.length} đạt`);
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
