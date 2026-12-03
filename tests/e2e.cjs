// Kiểm thử trên Chromium: PWA, offline, học, chấm bài, lưu tiến độ, sao lưu/khôi phục, bố cục theo thiết bị.
// Chạy: python3 -m http.server 8123 --directory app &  rồi  node tests/e2e.cjs
const { chromium } = require('playwright');
const fs = require('fs');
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

  const feedback = async () => { await page.waitForSelector('[role=status] .notice'); return page.textContent('[role=status]'); };
  const progressIds = () => page.evaluate(async () => (await (await import('/js/core/progress.js')).allProgress()).map((r) => r.itemId).sort());
  const exerciseById = (id, kind) => page.evaluate(async ([id, kind]) => {
    const c = await (await import('/js/core/content.js')).loadContent();
    return (await import('/js/core/exercises.js')).buildExercises(c)[kind].find((e) => e.id === id);
  }, [id, kind]);

  await page.goto(BASE);
  await page.waitForSelector('h1');
  check('trang chủ hiển thị nội dung đã tải', (await page.textContent('main')).includes('A1 · vocab'));

  // Service worker và offline
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await page.waitForFunction(() => navigator.serviceWorker.controller);
  await ctx.setOffline(true);
  for (const route of ['#/', '#/study', '#/grammar/a1.grammar.etre', '#/flashcards', '#/practice/verb']) {
    await page.goto(BASE + route);
    await page.reload();
    await page.waitForSelector('h1, .card');
  }
  check('các màn hình học mở được khi offline', true);
  await ctx.setOffline(false);

  // Trang Học và ngữ pháp
  await page.goto(BASE + '#/study');
  await page.waitForSelector('text=Thẻ từ vựng');
  const hub = await page.textContent('main');
  check('trang Học liệt kê từ vựng, ngữ pháp, động từ, 3 dạng luyện', ['Thẻ từ vựng', 'Ngữ pháp', 'Bảng chia động từ', 'Mạo từ và giống', 'Chia động từ', 'Dịch câu'].every((t) => hub.includes(t)));
  await page.goto(BASE + '#/grammar/a1.grammar.etre');
  await page.waitForSelector('text=Bảng chia');
  check('trang ngữ pháp có bảng chia être', (await page.textContent('main')).includes('sommes'));
  await page.goto(BASE + '#/verbs');
  await page.waitForSelector('text=Bảng chia động từ');
  check('bảng chia động từ hiển thị đủ 6 ngôi', (await page.locator('table tr').count()) === 6);

  // Thẻ từ vựng: lật, chọn Đã biết/Chưa biết, lưu tiến độ
  await page.goto(BASE + '#/flashcards');
  await page.waitForSelector('.fc');
  const firstCard = await page.getAttribute('.fc', 'data-card-id');
  await page.click('text=Lật thẻ');
  check('lật thẻ hiện nghĩa tiếng Việt', await page.isVisible('.fc-back'));
  await page.click('text=Đã biết');
  const afterCard = await progressIds();
  check('thẻ từ vựng lưu tiến độ ngay', afterCard.includes(firstCard), firstCard);
  for (let i = 1; i < 20; i++) { await page.click('text=Lật thẻ'); await page.click(i % 2 ? 'text=Chưa biết' : 'text=Đã biết'); }
  await page.waitForSelector('text=Xong rồi');
  check('hết phiên thẻ có màn kết quả', (await page.textContent('main')).includes('/20 từ'));

  // Luyện tập mạo từ: đúng, sai (có giải thích), kết quả
  await page.goto(BASE + '#/practice/article');
  await page.waitForSelector('[data-ex-id]');
  let id = await page.getAttribute('[data-ex-id]', 'data-ex-id');
  let ex = await exerciseById(id, 'article');
  await page.fill('#answer', ex.answers[0]);
  await page.click('text=Kiểm tra');
  check('mạo từ: trả lời đúng được báo Chính xác', (await feedback()).includes('Chính xác'));
  await page.click('text=Tiếp');

  await page.waitForSelector('[data-ex-id]');
  id = await page.getAttribute('[data-ex-id]', 'data-ex-id');
  ex = await exerciseById(id, 'article');
  const wrongKey = Object.keys(ex.wrong)[0];
  await page.fill('#answer', wrongKey);
  await page.press('#answer', 'Enter');
  const fb = await feedback();
  check('mạo từ: trả lời sai có giải thích tiếng Việt và đáp án', fb.includes('Chưa đúng') && fb.includes(ex.wrong[wrongKey].why) && fb.includes(ex.answers[0]), wrongKey);
  await page.press('#answer', 'Enter');

  for (let i = 2; i < 10; i++) {
    await page.waitForSelector('[data-ex-id]');
    id = await page.getAttribute('[data-ex-id]', 'data-ex-id');
    ex = await exerciseById(id, 'article');
    await page.fill('#answer', ex.answers[0]);
    await page.click('text=Kiểm tra');
    await feedback();
    await page.click(i === 9 ? 'text=Xem kết quả' : 'text=Tiếp');
  }
  await page.waitForSelector('[data-testid=score]');
  check('kết quả cuối phiên là 9/10', (await page.textContent('[data-testid=score]')).startsWith('9/10'), await page.textContent('[data-testid=score]'));
  const idsAfterPractice = await progressIds();
  check('luyện tập lưu tiến độ từng câu', idsAfterPractice.filter((x) => x.endsWith('.def') || x.endsWith('.indef')).length === 10);

  // Luyện dịch câu: lỗi dấu tính 0,5 điểm
  await page.goto(BASE + '#/practice/sentence');
  let sawAccent = false;
  for (let i = 0; i < 9; i++) {
    await page.waitForSelector('[data-ex-id]');
    id = await page.getAttribute('[data-ex-id]', 'data-ex-id');
    ex = await exerciseById(id, 'sentence');
    const stripped = ex.answers[0].normalize('NFD').replace(/[̀-ͯ]/g, '');
    const useAccent = !sawAccent && stripped !== ex.answers[0];
    await page.fill('#answer', useAccent ? stripped : ex.answers[0]);
    await page.click('text=Kiểm tra');
    await feedback();
    if (useAccent) { sawAccent = true; check('dịch câu: thiếu dấu được tính 0,5 điểm', (await feedback()).includes('0,5 điểm')); }
    await page.click(i === 8 ? 'text=Xem kết quả' : 'text=Tiếp');
  }
  await page.waitForSelector('[data-testid=score]');
  check('dịch câu có màn kết quả', (await page.textContent('[data-testid=score]')).includes('/9'));

  // Chia động từ: nhầm ngôi được giải thích
  await page.goto(BASE + '#/practice/verb');
  await page.waitForSelector('[data-ex-id]');
  id = await page.getAttribute('[data-ex-id]', 'data-ex-id');
  ex = await exerciseById(id, 'verb');
  const wv = Object.keys(ex.wrong)[0];
  await page.fill('#answer', wv);
  await page.click('text=Kiểm tra');
  check('chia động từ: nhầm ngôi báo "sai chia động từ"', (await feedback()).includes('sai chia động từ'));

  // Tiến độ còn sau khi tải lại
  const before = await progressIds();
  await page.reload();
  const kept = await progressIds();
  check('tiến độ còn nguyên sau khi tải lại', before.length > 0 && JSON.stringify(before) === JSON.stringify(kept), 'bản ghi=' + kept.length);

  // Sao lưu thật: xuất, xóa, nhập lại
  await page.goto(BASE + '#/settings');
  await page.waitForSelector('text=Xuất sao lưu');
  const [download] = await Promise.all([page.waitForEvent('download'), page.click('text=Xuất sao lưu')]);
  const path = await download.path();
  const text = fs.readFileSync(path, 'utf8');
  const parsed = JSON.parse(text);
  check('file sao lưu đúng cấu trúc và đủ bản ghi', parsed.app === 'french-a1' && parsed.data.progress.length === before.length && !!parsed.checksum);
  check('file sao lưu không chứa nội dung học', !text.includes('"vi"') && !text.includes('example'));
  await page.evaluate(async () => {
    const db = await import('/js/core/db.js');
    await db.run('progress', 'readwrite', (s) => db.wrap(s.clear()));
  });
  await page.goto(BASE + '#/settings');
  await page.setInputFiles('#import-file', path);
  await page.waitForSelector('text=Đã gộp');
  check('khôi phục từ file đưa lại đủ bản ghi', (await progressIds()).length === before.length);

  const snapshot = JSON.stringify(await progressIds());
  const tamper = JSON.parse(text); tamper.data.progress[0].correct = 99;
  const bad = { 'hong.json': text.slice(0, 200), 'sai-app.json': JSON.stringify({ ...parsed, app: 'khac' }), 'bi-sua.json': JSON.stringify(tamper) };
  for (const [name, content] of Object.entries(bad)) {
    await page.setInputFiles('#import-file', { name, mimeType: 'application/json', buffer: Buffer.from(content) });
    await page.waitForSelector('text=Không nhập được');
    check('từ chối ' + name + ' và không đổi dữ liệu', JSON.stringify(await progressIds()) === snapshot);
  }

  // Bố cục theo thiết bị mục tiêu
  const shots = [['ipad-ngang', 1194, 834], ['ipad-doc', 834, 1194], ['iphone-doc', 430, 932]];
  const routes = ['#/', '#/study', '#/flashcards', '#/grammar/a1.grammar.articles', '#/verbs', '#/practice/article', '#/settings'];
  for (const [name, w, h] of shots) {
    await page.setViewportSize({ width: w, height: h });
    const bad = [];
    for (const route of routes) {
      await page.goto(BASE + route);
      await page.waitForSelector('h1, .card');
      const m = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
        small: [...document.querySelectorAll('button, .btn, .nav a, .tile, input:not(.file-input)')].filter((e) => e.offsetParent && e.getBoundingClientRect().height < 44).length,
      }));
      if (m.overflow || m.small) bad.push(`${route}(overflow=${m.overflow}, nhỏ=${m.small})`);
      if (process.env.SHOTS && ['#/study', '#/practice/article', '#/grammar/a1.grammar.articles'].includes(route)) {
        await page.screenshot({ path: `${process.env.SHOTS}/${name}-${route.replace(/[^a-z0-9]/gi, '_')}.png` });
      }
    }
    check(`${name}: ${routes.length} màn hình không tràn ngang, nút đủ lớn`, bad.length === 0, bad.join('; '));
  }

  check('không có lỗi console/trang', errors.length === 0, errors.join(' | '));
  await browser.close();
  const failed = results.filter((x) => !x).length;
  console.log(`\n${results.length - failed}/${results.length} đạt`);
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
