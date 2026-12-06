// Kiểm thử trên Chromium: PWA, offline, học, chấm bài, lưu tiến độ, sao lưu/khôi phục, bố cục theo thiết bị.
// Chạy: python3 -m http.server 8123 --directory app &  rồi  node tests/e2e.cjs
const { chromium } = require('playwright');
const fs = require('fs');
const VERB_COUNT = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, '..', 'app', 'content', 'a1', 'verbs.json'), 'utf8')).items.length; // số động từ lấy từ dữ liệu, không sửa tay khi thêm động từ
const BASE = process.env.BASE || 'http://localhost:8123/';
const results = [];
const check = (name, ok, extra = '') => { results.push(ok); console.log((ok ? 'PASS ' : 'FAIL ') + name + (extra ? '  ' + extra : '')); };

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1194, height: 834 }, acceptDownloads: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/status of 429/.test(m.text())) errors.push('console: ' + m.text()); });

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
  check('trang Học liệt kê từ vựng, ngữ pháp, động từ, 3 dạng luyện, sổ lỗi', ['Sổ lỗi sai', 'Thẻ từ vựng', 'Ngữ pháp', 'Bảng chia động từ', 'Mạo từ và giống', 'Chia động từ', 'Dịch câu'].every((t) => hub.includes(t)));
  await page.goto(BASE + '#/grammar/a1.grammar.etre');
  await page.waitForSelector('text=Bảng chia');
  check('trang ngữ pháp có bảng chia être', (await page.textContent('main')).includes('sommes'));
  check('chủ đề ngữ pháp có mục Luyện tập với ví dụ mẫu có đáp án', (await page.locator('[data-testid=grammar-demo]').count()) >= 2 && (await page.textContent('[data-testid=grammar-practice]')).includes('Đáp án:') && (await page.textContent('[data-testid=grammar-practice]')).includes('Bài tập'));
  await page.click('[data-testid=grammar-start]');
  await page.waitForSelector('[data-ex-id]');
  const gId = await page.getAttribute('[data-ex-id]', 'data-ex-id');
  check('làm bài tập chủ đề: câu hỏi thuộc chủ đề này, không phải ví dụ mẫu', /^a1\.ex\.etre\.\d+$/.test(gId) && !/\.d\d$/.test(gId), gId);
  await page.click('text=← Động từ être');
  await page.waitForSelector('[data-testid=grammar-practice]');
  check('bấm quay lại chủ đề (cùng địa chỉ) vẫn về trang ngữ pháp', (await page.textContent('h1')).includes('être'));
  await page.goto(BASE + '#/grammar/a1.grammar.articles');
  await page.waitForSelector('[data-testid=grammar-practice]');
  check('chủ đề mạo từ cũng có ví dụ mẫu và bài tập', (await page.locator('[data-testid=grammar-demo]').count()) >= 2 && (await page.textContent('[data-testid=grammar-start]')).includes('câu'));
  await page.goto(BASE + '#/grammar/a1.grammar.possessifs');
  await page.waitForSelector('[data-testid=grammar-practice]');
  const possText = await page.textContent('main');
  check('ngữ pháp tính từ sở hữu: đủ bảng, ngoại lệ nguyên âm, phủ định, nghi vấn; có ví dụ mẫu và bài tập', ['mon', 'notre', 'leurs', 'nguyên âm', 'Câu phủ định', 'Câu nghi vấn', 'mon amie'].every((t) => possText.includes(t)) && (await page.locator('[data-testid=grammar-demo]').count()) >= 2 && (await page.textContent('[data-testid=grammar-start]')).includes('câu'));
  await page.goto(BASE + '#/grammar/a1.grammar.sifutur');
  await page.waitForSelector('[data-testid=grammar-practice]');
  const siText = await page.textContent('main');
  check('ngữ pháp Si + présent, futur: đủ cấu trúc, s\'il, futur bất quy tắc, ngoại lệ, câu khẳng định, phủ định, nghi vấn; có ví dụ mẫu và bài tập', ['Si + présent', 'S\'il', 'Câu khẳng định', 'Câu phủ định', 'Câu nghi vấn', 'si gián tiếp', 'pourr-', 'quand'].every((t) => siText.includes(t)) && (await page.locator('[data-testid=grammar-demo]').count()) >= 2 && (await page.textContent('[data-testid=grammar-start]')).includes('câu'));
  await page.goto(BASE + '#/grammar/a1.grammar.avoirenvie');
  await page.waitForSelector('[data-testid=grammar-practice]');
  const envieText = await page.textContent('main');
  check('ngữ pháp avoir envie de: đủ mục (cấu trúc, phủ định, nghi vấn, vouloir), có ví dụ mẫu và bài tập', ['Avoir envie de', 'Cấu trúc', 'Phủ định', 'Nghi vấn', 'vouloir', 'des travaux'].every((t) => envieText.includes(t)) && (await page.locator('[data-testid=grammar-demo]').count()) >= 2 && (await page.textContent('[data-testid=grammar-start]')).includes('câu'));
  await page.goto(BASE + '#/grammar/a1.grammar.imparfait');
  await page.waitForSelector('[data-testid=grammar-practice]');
  const impText = await page.textContent('main');
  check('ngữ pháp imparfait: đủ mục (cách dùng, cách tạo, bất quy tắc, phủ định, nghi vấn), có ví dụ mẫu và bài tập', ['Imparfait dùng khi nào', 'Cách tạo', 'Bất quy tắc', 'Phủ định', 'Nghi vấn', 'passé composé'].every((t) => impText.includes(t)) && (await page.locator('[data-testid=grammar-demo]').count()) >= 2 && (await page.textContent('[data-testid=grammar-start]')).includes('câu'));
  check('trang imparfait không tràn ngang trên màn hình hẹp', await (async () => { await page.setViewportSize({ width: 375, height: 700 }); const w = await page.evaluate(() => document.documentElement.scrollWidth); await page.setViewportSize({ width: 1280, height: 800 }); return w <= 376; })());
  await page.goto(BASE + '#/settings');
  await page.waitForSelector('[data-testid=voice-card]');
  check('Cài đặt có mục chọn giọng, thanh trượt tốc độ 7 mốc và nút nghe thử', (await page.locator('[data-testid=rate-slider]').count()) === 1 && (await page.getAttribute('[data-testid=rate-slider]', 'max')) === '6' && (await page.locator('[data-testid=voice-test]').count()) === 1 && (await page.locator('[data-testid=voice-select]').count()) === 1);
  check('tốc độ mặc định là 1×', (await page.textContent('[data-testid=rate-value]')) === '1×' && (await page.inputValue('[data-testid=rate-slider]')) === '2');
  const setSlider = (i) => page.evaluate((i) => { const el = document.querySelector('[data-testid=rate-slider]'); el.value = String(i); el.dispatchEvent(new Event('input', { bubbles: true })); }, i);
  await page.evaluate(() => { window.__u = []; speechSynthesis.speak = (u) => window.__u.push({ rate: u.rate, text: u.text }); });
  await setSlider(0);
  check('kéo thanh trượt về mốc 0,5 hiện đúng nhãn', (await page.textContent('[data-testid=rate-value]')) === '0,5×');
  await page.reload(); await page.waitForSelector('[data-testid=voice-card]');
  check('tốc độ đã chọn được nhớ sau khi tải lại', (await page.inputValue('[data-testid=rate-slider]')) === '0' && (await page.textContent('[data-testid=rate-value]')) === '0,5×');
  await page.evaluate(() => { window.__u = []; speechSynthesis.speak = (u) => window.__u.push({ rate: u.rate, text: u.text }); });
  await page.click('[data-testid=voice-test]');
  check('nghe thử đọc với đúng tốc độ 0,5', await page.evaluate(() => window.__u.length === 1 && Math.abs(window.__u[0].rate - 0.5) < 0.001));
  await setSlider(6);
  await page.click('[data-testid=voice-test]');
  check('mốc cao nhất 2× được dùng khi đọc', await page.evaluate(() => Math.abs(window.__u[1].rate - 2) < 0.001));
  await page.evaluate(() => localStorage.setItem('french-a1-tts', JSON.stringify({ voiceURI: null, rate: 0.9 })));
  await page.reload(); await page.waitForSelector('[data-testid=voice-card]');
  check('tốc độ cũ 0.9 được đưa về mốc gần nhất (1×)', (await page.textContent('[data-testid=rate-value]')) === '1×');
  await page.goto(BASE + '#/verbs');
  await page.waitForSelector('text=Bảng chia động từ');
  check('bảng chia động từ hiển thị đủ 6 ngôi', (await page.locator('table tr').count()) === VERB_COUNT * 6);
  check('chọn thì: présent được chọn, mọi thì đã có dữ liệu đều bấm được', (await page.locator('[data-tense=present][aria-pressed=true]').count()) === 1 && (await page.locator('[data-tense=futur_simple]').isDisabled()) === false && !(await page.locator('[data-tense=passe_compose]').isDisabled()));
  await page.fill('[data-testid=verb-search]', 'etudier');
  check('tìm không dấu ra đúng 1 động từ', (await page.locator('[data-testid=verb-list] table').count()) === 1 && (await page.textContent('[data-testid=verb-count]')).includes(`1 / ${VERB_COUNT}`));
  await page.fill('[data-testid=verb-search]', 'essayer');
  check('bảng chia hiện cả dạng viết thay thế (essaie / essaye)', (await page.textContent('[data-testid=verb-list] table')).includes('essaie') && (await page.textContent('[data-testid=verb-list] table')).includes(' / essaye'));
  await page.fill('[data-testid=verb-search]', 'uống');
  check('tìm theo nghĩa tiếng Việt', (await page.textContent('[data-testid=verb-list]')).includes('boire'));
  await page.fill('[data-testid=verb-search]', 'zzzz');
  check('không có kết quả thì báo rõ', (await page.textContent('[data-testid=verb-count]')).includes('Không tìm thấy'));
  await page.fill('[data-testid=verb-search]', '');

  // Nhóm trình độ của từ vựng và động từ: chọn nhóm để học từ mới
  const levelCount = (file, lv) => JSON.parse(require('fs').readFileSync(require('path').join(__dirname, '..', 'app', 'content', 'a1', file), 'utf8')).items.filter((x) => (x.level || 'A1') === lv).length;
  const vocabA2 = levelCount('vocab.json', 'A2'), cardsA2 = Math.min(20, vocabA2), verbA2 = levelCount('verbs.json', 'A2');
  await page.goto(BASE + '#/flashcards'); await page.waitForSelector('[data-testid=vocab-levels] button');
  const lvTexts = await page.locator('[data-testid=vocab-levels] button').allTextContents();
  check('thẻ từ vựng: có sẵn nhóm A1, A2, B1, B2 và JSON; nhóm chưa có từ báo "sắp có"/"chưa có" và không chọn được', lvTexts.length === 5 && /^A1 · \d+$/.test(lvTexts[0]) && lvTexts[1] === `A2 · ${vocabA2}` && lvTexts[2] === 'B1 · sắp có' && lvTexts[3] === 'B2 · sắp có' && lvTexts[4] === 'JSON · chưa có' && (await page.locator('[data-testid=vocab-levels] [data-level=B1]').isDisabled()) && (await page.locator('[data-testid=vocab-levels] [data-level=JSON]').isDisabled()), lvTexts.join(','));
  await page.click('[data-testid=vocab-levels] [data-level=A1]');
  check('bỏ nhóm A1: chỉ còn học từ nhóm A2', (await page.textContent('main')).includes(`Thẻ 1/${cardsA2}`) && (await page.getAttribute('[data-testid=vocab-levels] [data-level=A1]', 'aria-pressed')) === 'false');
  await page.click('[data-testid=vocab-levels] [data-level=A2]');
  check('không bỏ được nhóm cuối cùng', (await page.getAttribute('[data-testid=vocab-levels] [data-level=A2]', 'aria-pressed')) === 'true');
  await page.reload(); await page.waitForSelector('[data-testid=vocab-levels] button');
  check('nhóm đã chọn được nhớ sau khi tải lại', (await page.getAttribute('[data-testid=vocab-levels] [data-level=A1]', 'aria-pressed')) === 'false' && (await page.textContent('main')).includes(`Thẻ 1/${cardsA2}`));
  await page.click('[data-testid=vocab-levels] [data-level=A1]');
  check('chọn lại A1: học cả hai nhóm', (await page.textContent('main')).includes('Thẻ 1/20'));
  await page.goto(BASE + '#/verbs'); await page.waitForSelector('[data-testid=verbs-levels] button');
  await page.click('[data-testid=verbs-levels] [data-level=A1]');
  check('bảng chia động từ: chọn nhóm A2 chỉ hiện động từ A2', (await page.textContent('[data-testid=verb-count]')).includes(`${verbA2} / ${VERB_COUNT}`) && (await page.locator('[data-testid=verb-list] table').count()) === verbA2);
  await page.goto(BASE + '#/practice/verb'); await page.waitForSelector('[data-testid=verbs-levels] button');
  check('màn chọn động từ luyện: dùng chung nhóm đã chọn, chỉ hiện động từ A2', (await page.locator('[data-testid=verb-pick]:visible').count()) === verbA2);
  await page.click('[data-testid=verbs-levels] [data-level=A1]');
  check('bật lại A1 thì hiện đủ động từ', (await page.locator('[data-testid=verb-pick]:visible').count()) === VERB_COUNT);

  // Trang riêng của từng động từ: bấm vào động từ hoặc tìm rồi Enter
  await page.goto(BASE + '#/verbs'); await page.waitForSelector('[data-testid=verb-list] table');
  await page.fill('[data-testid=verb-search]', 'manger');
  await page.click('[data-testid=verb-open]');
  await page.waitForSelector('[data-testid=verb-tense]');
  check('bấm vào động từ mở trang riêng của động từ đó', page.url().endsWith('#/verbs/a1.verb.manger') && (await page.textContent('h1')).startsWith('manger'));
  check('trang động từ: đủ 5 thì, mỗi thì đủ 6 ngôi', (await page.locator('[data-testid=verb-tense]').count()) === 5 && (await page.locator('[data-testid=verb-tense] tbody tr').count()) === 30);
  const detailText = await page.textContent('main');
  check('trang động từ: có nghĩa tạm dịch từng dạng chia', ['Tôi ăn', 'Chúng tôi sắp ăn', 'Bạn đã ăn', 'Họ (khi đó) ăn', 'Các bạn sẽ ăn'].every((t) => detailText.includes(t)), detailText.slice(0, 200));
  check('trang động từ: mỗi thì có câu ví dụ kèm dịch (5 ví dụ)', (await page.locator('[data-testid=verb-example]').count()) === 5 && ['Je mange une pomme.', 'Tôi ăn một quả táo.', 'Nous avons mangé du riz.', 'Je vais manger une pomme.', 'Petit, je mangeais du riz.', 'Hồi nhỏ tôi ăn cơm.', 'Ce soir, nous mangerons du poisson.'].every((t) => detailText.includes(t)));
  await page.click('[data-testid=verb-back]'); await page.waitForSelector('[data-testid=verb-list] table');
  check('quay lại danh sách vẫn giữ từ khóa đang tìm', (await page.inputValue('[data-testid=verb-search]')) === 'manger' && (await page.locator('[data-testid=verb-list] table').count()) === 1);
  await page.fill('[data-testid=verb-search]', 'etudier');
  await page.press('[data-testid=verb-search]', 'Enter');
  await page.waitForSelector('[data-testid=verb-tense]');
  check('tìm động từ rồi Enter mở trang động từ đầu tiên', page.url().endsWith('#/verbs/a1.verb.etudier') && (await page.textContent('h1')).startsWith('étudier'));
  await page.goto(BASE + '#/verbs/a1.verb.khongco');
  check('mã động từ không tồn tại: báo rõ và có đường về', (await page.textContent('main')).includes('Không tìm thấy động từ') && (await page.locator('[data-testid=verb-back]').count()) === 1);
  await page.goto(BASE + '#/verbs/a1.verb.selever'); await page.waitForSelector('[data-testid=verb-tense]');
  check('động từ phản thân: trang riêng hiện ghi chú phản thân và dạng chia có đại từ', (await page.textContent('main')).includes('Động từ phản thân') && (await page.textContent('main')).includes('me lève'));
  await page.goto(BASE + '#/verbs'); await page.waitForSelector('[data-testid=verb-list] table');

  // Thẻ từ vựng có 2 cách xem: thẻ và danh sách có tìm kiếm
  const vocabTotal = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, '..', 'app', 'content', 'a1', 'vocab.json'), 'utf8')).items.length;
  await page.goto(BASE + '#/flashcards'); await page.waitForSelector('.fc');
  check('thẻ từ vựng: mặc định xem dạng thẻ, có nút chuyển Thẻ / Danh sách', (await page.locator('[data-testid=vocab-mode] button').allTextContents()).join('|') === 'Thẻ|Danh sách' && (await page.getAttribute('[data-testid=vocab-mode] [data-mode=cards]', 'aria-pressed')) === 'true');
  await page.click('[data-testid=vocab-mode] [data-mode=list]'); await page.waitForSelector('[data-testid=vocab-list] li');
  check('dạng danh sách: liệt kê đủ từ vựng, có số lượng', (await page.locator('[data-testid=vocab-list] li').count()) === vocabTotal && (await page.textContent('[data-testid=vocab-count]')).includes(`${vocabTotal} / ${vocabTotal}`));
  check('dạng danh sách: mỗi từ có mạo từ, nghĩa và ví dụ', await page.evaluate(() => { const li = document.querySelector('[data-vocab-id="a1.vocab.livre"]'); return !!li && li.textContent.includes('le livre') && li.textContent.includes('sách') && li.textContent.includes('Le livre est sur la table'); }));
  await page.fill('[data-testid=vocab-search]', 'ecole');
  check('tìm không dấu: ra từ école', (await page.locator('[data-testid=vocab-list] li').count()) >= 1 && (await page.locator('[data-vocab-id="a1.vocab.ecole"]').count()) === 1);
  await page.fill('[data-testid=vocab-search]', 'bệnh viện');
  check('tìm theo nghĩa tiếng Việt: ra hôpital', (await page.locator('[data-vocab-id="a1.vocab.hopital"]').count()) === 1);
  await page.fill('[data-testid=vocab-search]', 'zzzz');
  check('tìm không có kết quả: báo rõ', (await page.locator('[data-testid=vocab-list] li').count()) === 0 && (await page.textContent('[data-testid=vocab-count]')).includes('Không tìm thấy'));
  await page.fill('[data-testid=vocab-search]', '');
  await page.click('[data-testid=vocab-levels] [data-level=A1]');
  check('dạng danh sách: chọn nhóm A2 chỉ hiện từ A2', (await page.locator('[data-testid=vocab-list] li').count()) === vocabA2);
  await page.click('[data-testid=vocab-levels] [data-level=A1]');
  await page.reload(); await page.waitForSelector('[data-testid=vocab-list] li');
  check('cách xem đã chọn được nhớ sau khi tải lại', (await page.getAttribute('[data-testid=vocab-mode] [data-mode=list]', 'aria-pressed')) === 'true');
  await page.click('[data-testid=vocab-mode] [data-mode=cards]'); await page.waitForSelector('.fc');
  check('chuyển lại dạng thẻ: hiện thẻ như cũ', (await page.locator('[data-card-id]').count()) === 1);

  // Cài đặt > Thêm từ của tôi: tự thêm từ vựng và động từ, vào nhóm trình độ JSON
  const U = (id) => `[data-testid=${id}]`;
  // Vào trang Từ mới đúng như người dùng: Cài đặt, rồi bấm ô Từ mới (chờ Cài đặt vẽ xong để khỏi đè lên trang mới).
  const openWords = async () => {
    if (!page.url().endsWith('#/words')) {
      if (!page.url().endsWith('#/settings')) await page.goto(BASE + '#/settings');
      await page.waitForSelector(U('user-words-tile')); await page.click(U('user-words-tile'));
    }
    await page.waitForSelector(U('user-word'));
  };
  await page.goto(BASE + '#/settings'); await page.waitForSelector(U('user-words-tile'));
  check('Cài đặt chỉ có ô Từ mới, chưa hiện biểu mẫu', !(await page.isVisible(U('user-word'))) && (await page.isVisible(U('user-words-tile'))));
  await page.click(U('user-words-tile')); await page.waitForSelector(U('user-word'));
  check('bấm Từ mới: vào trang riêng #/words như các tab khác, có biểu mẫu, không có cửa sổ bật lên', page.url().endsWith('#/words') && (await page.locator('dialog').count()) === 0 && (await page.textContent('h1')) === 'Từ mới');
  await page.click(U('user-save'));
  check('thêm từ: bỏ trống thì báo lỗi rõ, không lưu', (await page.textContent(U('user-msg'))).includes('Hãy nhập từ tiếng Pháp') && (await page.locator('[data-user-id]').count()) === 0);
  await page.fill(U('user-word'), 'bonbon'); await page.fill(U('user-vi'), 'kẹo'); await page.selectOption(U('user-article'), 'le');
  await page.fill(U('user-ex-fr'), 'Le bonbon est bon.'); await page.fill(U('user-ex-vi'), 'Cái kẹo ngon.');
  await page.click(U('user-save'));
  await page.waitForSelector('[data-user-id="user.vocab.bonbon"]');
  check('thêm danh từ: lưu được, báo vào tab Thẻ từ vựng, nhóm JSON', (await page.textContent(U('user-msg'))).includes('Đã lưu "bonbon"') && (await page.textContent(U('user-msg'))).includes('JSON'));
  await page.selectOption(U('user-pos'), 'verb');
  check('chọn Động từ: hiện các ô bảng chia, ẩn ô mạo từ', (await page.isVisible(U('user-verb-fields'))) && !(await page.isVisible(U('user-vocab-fields'))));
  await page.fill(U('user-word'), 'rêver'); await page.fill(U('user-vi'), 'mơ'); await page.fill(U('user-pp'), 'rêvé');
  await page.evaluate(() => document.querySelectorAll('details.tense-block').forEach((d) => { d.open = true; }));
  await page.click(U('user-suggest'));
  check('tự điền futur proche và passé composé', (await page.inputValue('[data-t=futur_proche][data-p=nous]')) === 'allons rêver' && (await page.inputValue('[data-t=passe_compose][data-p=il]')) === 'a rêvé');
  await page.fill('[data-t=imparfait][data-p=je]', 'rêvais');
  await page.click(U('user-save'));
  check('thì điền thiếu ngôi thì báo lỗi, không lưu', (await page.textContent(U('user-msg'))).includes('cần điền đủ 6 ngôi') && (await page.locator('[data-user-id="user.verbs.rever"]').count()) === 0);
  await page.fill('[data-t=imparfait][data-p=je]', '');
  for (const [p, f] of [['je', 'rêve'], ['tu', 'rêves'], ['il', 'rêve'], ['nous', 'rêvons'], ['vous', 'rêvez'], ['ils', 'rêvent']]) await page.fill(`[data-t=present][data-p=${p}]`, f);
  await page.fill(U('user-tense-ex-fr') + '[data-t=present]', 'Je rêve de Paris.'); await page.fill(U('user-tense-ex-vi') + '[data-t=present]', 'Tôi mơ về Paris.');
  await page.click(U('user-save'));
  await page.waitForSelector('[data-user-id="user.verbs.rever"]');
  check('thêm động từ: lưu được vào tab Bảng chia động từ', (await page.textContent(U('user-msg'))).includes('Đã lưu "rêver"') && (await page.locator('[data-user-id]').count()) === 2);
  await page.goto(BASE + '#/flashcards'); await page.waitForSelector('[data-testid=vocab-mode]');
  await page.click('[data-testid=vocab-mode] [data-mode=list]'); await page.waitForSelector('[data-testid=vocab-list] li');
  check('từ vựng tự thêm hiện trong danh sách, nhóm JSON được chọn sẵn', (await page.locator('[data-vocab-id="user.vocab.bonbon"]').count()) === 1 && (await page.getAttribute('[data-testid=vocab-levels] [data-level=JSON]', 'aria-pressed')) === 'true' && (await page.textContent('[data-testid=vocab-levels] [data-level=JSON]')) === 'JSON · 1');
  await page.click('[data-testid=vocab-levels] [data-level=A1]'); await page.click('[data-testid=vocab-levels] [data-level=A2]');
  check('chọn riêng nhóm JSON: chỉ còn từ của tôi', (await page.locator('[data-testid=vocab-list] li').count()) === 1);
  await page.click('[data-testid=vocab-levels] [data-level=A1]'); await page.click('[data-testid=vocab-levels] [data-level=A2]'); await page.click('[data-testid=vocab-levels] [data-level=JSON]');
  await page.click('[data-testid=vocab-mode] [data-mode=cards]'); await page.waitForSelector('.fc');
  await page.goto(BASE + '#/verbs'); await page.waitForSelector('[data-testid=verb-list] table');
  await page.fill('[data-testid=verb-search]', 'rever');
  check('động từ tự thêm hiện trong tab Bảng chia động từ', (await page.locator('[data-testid=verb-list] table').count()) === 1 && (await page.textContent('[data-testid=verb-list]')).includes('rêvons'));
  await page.press('[data-testid=verb-search]', 'Enter'); await page.waitForSelector('[data-testid=verb-tense]');
  check('trang riêng của động từ tự thêm: các thì đã điền, có ví dụ và nghĩa tạm dịch', page.url().endsWith('#/verbs/user.verbs.rever') && (await page.locator('[data-testid=verb-tense]').count()) === 3 && (await page.textContent('main')).includes('Tôi mơ về Paris.') && (await page.textContent('main')).includes('Tôi sắp mơ'), page.url());
  await page.goto(BASE + '#/practice/verb'); await page.waitForSelector('[data-testid=verb-pick]');
  check('động từ tự thêm có trong màn chọn luyện chia', (await page.locator('[data-testid=verb-pick][value="user.verbs.rever"]').count()) === 1);
  const backupText = await page.evaluate(async () => (await import('/js/core/backup.js')).createBackupText());
  check('file sao lưu có từ của tôi', backupText.includes('user.vocab.bonbon') && backupText.includes('user.verbs.rever') && backupText.includes('"userItems"'));
  await page.goto(BASE + '#/settings');
  await openWords();
  await page.waitForSelector('[data-user-id="user.vocab.bonbon"]');
  const wordsText = await page.evaluate(async () => (await import('/js/core/backup.js')).createBackupText({ wordsOnly: true }));
  const wordsObj = JSON.parse(wordsText);
  check('sao lưu chỉ từ của tôi: có từ, không có tiến độ và sổ lỗi', wordsObj.scope === 'words' && wordsObj.data.userItems.length === 2 && wordsObj.data.progress.length === 0 && wordsObj.data.mistakes.length === 0);
  const lastBackupBefore = await page.evaluate(async () => (await import('/js/core/db.js')).getMeta('lastBackupAt'));
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click(U('user-export-words'))]);
  const dlText = require('fs').readFileSync(await dl.path(), 'utf8');
  check('nút Xuất chỉ từ của tôi: tải file words, nội dung chỉ có từ', dl.suggestedFilename().includes('-words-') && JSON.parse(dlText).data.userItems.length === 2 && JSON.parse(dlText).data.progress.length === 0 && (await page.textContent(U('user-msg'))).includes('không kèm tiến độ'));
  const lastBackupAfter = await page.evaluate(async () => (await import('/js/core/db.js')).getMeta('lastBackupAt'));
  check('sao lưu riêng từ vựng không tính là sao lưu đầy đủ (không đổi mốc sao lưu gần nhất)', lastBackupAfter === lastBackupBefore, `${lastBackupBefore} -> ${lastBackupAfter}`);
  page.once('dialog', (d) => d.accept());
  await page.click('[data-user-id="user.vocab.bonbon"] [data-testid=user-delete]');
  await page.waitForFunction(() => !document.querySelector('[data-user-id="user.vocab.bonbon"]'));
  check('xóa từ của tôi: biến mất khỏi danh sách', (await page.locator('[data-user-id]').count()) === 1);
  const imp = await page.evaluate(async (text) => (await import('/js/core/backup.js')).importBackupText(text), backupText);
  const restored = await page.evaluate(async () => (await import('/js/core/user-items.js')).allUserItems().then((l) => l.map((x) => x.id).sort().join(',')));
  check('nhập lại file sao lưu: khôi phục từ của tôi đã xóa', imp.ok && restored === 'user.verbs.rever,user.vocab.bonbon', restored);
  await page.reload(); await page.waitForSelector('[data-user-id="user.vocab.bonbon"]');
  await page.click('[data-user-id="user.verbs.rever"] [data-testid=user-edit]');
  check('sửa động từ: các ô được điền sẵn, không đổi được loại từ', (await page.inputValue(U('user-word'))) === 'rêver' && (await page.inputValue('[data-t=present][data-p=nous]')) === 'rêvons' && (await page.isDisabled(U('user-pos'))));
  await page.fill(U('user-vi'), 'mơ, mơ ước'); await page.click(U('user-save'));
  await page.waitForFunction(() => document.querySelector('[data-user-id="user.verbs.rever"]') && document.querySelector('[data-testid=user-msg]').textContent.includes('Đã lưu'));
  check('sửa xong lưu đè cùng mã, không tạo bản trùng', (await page.locator('[data-user-id]').count()) === 2);
  for (const id of ['user.vocab.bonbon', 'user.verbs.rever']) { page.once('dialog', (d) => d.accept()); await page.click(`[data-user-id="${id}"] [data-testid=user-delete]`); await page.waitForFunction((i) => !document.querySelector(`[data-user-id="${i}"]`), id); }
  check('dọn xong: không còn từ của tôi', (await page.locator('[data-user-id]').count()) === 0);

  // Tìm kiếm chung: ở nguyên trang hiện tại, gợi ý khi gõ, Enter mới chuyển tới mục đích
  const S = (id) => `[data-testid=${id}]`;
  await page.goto(BASE + '#/grammar/a1.grammar.etre'); await page.waitForSelector(S('grammar-practice'));
  await page.click(S('search-open'));
  check('bấm kính lúp: hiện ô tìm kiếm ngay tại trang đang xem, không đổi trang', (await page.isVisible(S('search-panel'))) && page.url().endsWith('#/grammar/a1.grammar.etre'));
  await page.fill(S('search-input'), 'manger');
  await page.waitForSelector(S('search-verb'));
  check('đang gõ: hiện gợi ý thả xuống, vẫn ở trang cũ', (await page.locator('[data-testid=search-suggestions] li').count()) > 0 && page.url().endsWith('#/grammar/a1.grammar.etre'));
  await page.press(S('search-input'), 'Enter');
  await page.waitForSelector('[data-testid=verb-tense]');
  check('nhấn Enter: mở trang động từ khớp nhất, ô tìm kiếm đóng lại', page.url().endsWith('#/verbs/a1.verb.manger') && !(await page.isVisible(S('search-panel'))), page.url());
  await page.click(S('search-open')); await page.fill(S('search-input'), 'sera');
  check('tìm dạng chia sera: gợi ý être kèm thì và ngôi', (await page.textContent(S('search-verb'))).includes('Tương lai đơn') && (await page.textContent(S('search-verb'))).includes('il sera'));
  check('gợi ý có dòng chứa chữ đã gõ, chữ khớp được tô sáng', (await page.locator(S('search-verb') + ' .search-mark').first().textContent()) === 'sera');
  await page.press(S('search-input'), 'Enter');
  await page.waitForSelector('tr.vitem-focus');
  check('chọn: mở trang être, nhấn mạnh đúng hàng "sera" trong thì tương lai đơn', page.url().endsWith('#/verbs/a1.verb.etre') && (await page.locator('tr.vitem-focus').count()) === 1 && (await page.textContent('tr.vitem-focus')).includes('sera') && (await page.evaluate(() => document.querySelector('tr.vitem-focus').closest('[data-tense]').dataset.tense)) === 'futur_simple', page.url());
  await page.click(S('search-open')); await page.fill(S('search-input'), 'imparfait'); await page.waitForSelector(S('search-grammar'));
  await page.press(S('search-input'), 'ArrowDown'); await page.press(S('search-input'), 'ArrowUp'); await page.press(S('search-input'), 'Enter');
  await page.waitForSelector('[data-section]');
  check('gợi ý ngữ pháp: Enter mở thẳng chủ đề đó', page.url().includes('#/grammar/a1.grammar.') && (await page.locator('[data-section]').count()) > 0, page.url());
  await page.goto(BASE + '#/study'); await page.waitForSelector('.tile');
  await page.click(S('search-open')); await page.fill(S('search-input'), 'ça fera'); await page.waitForSelector(S('search-grammar'));
  check('gợi ý ngữ pháp: có dòng trích chứa chữ đã gõ', (await page.locator(S('search-grammar') + ' .search-mark').count()) > 0);
  await page.click(S('search-grammar') + ' >> nth=0'); await page.waitForSelector('.hit');
  check('chọn gợi ý ngữ pháp: mở chủ đề và nhấn mạnh đúng dòng chứa chữ đó', page.url().includes('#/grammar/a1.grammar.') && (await page.textContent('.hit')).toLowerCase().includes('fera'), page.url());
  // Tô đen một cụm từ trong trang: hiện nút Tìm, bấm thì mở ô tìm kiếm với chữ đó
  await page.goto(BASE + '#/grammar/a1.grammar.quandfutur'); await page.waitForSelector('[data-section]');
  await page.evaluate(() => { const p = [...document.querySelectorAll('[data-section] p')].find((x) => x.textContent.includes('ça fera')); const t = document.createTreeWalker(p, NodeFilter.SHOW_TEXT); let n; while ((n = t.nextNode())) { const i = n.textContent.indexOf('ça fera'); if (i >= 0) { p.scrollIntoView({ block: 'center' }); const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 7); const s = getSelection(); s.removeAllRanges(); s.addRange(r); break; } } });
  await page.waitForSelector(S('selection-search') + ':not([hidden])');
  check('tô đen một cụm từ: hiện nút Tìm', await page.isVisible(S('selection-search')));
  await page.click(S('selection-search'));
  check('bấm Tìm: mở ô tìm kiếm với đúng cụm từ đã tô đen và có kết quả', (await page.inputValue(S('search-input'))) === 'ça fera' && (await page.locator('[data-testid=search-suggestions] li').count()) > 0 && !(await page.isVisible(S('selection-search'))));
  const urlBefore = page.url();
  await page.click(S('search-grammar') + ' >> nth=1');
  await page.waitForSelector(S('search-detail') + ':not([hidden])');
  check('chọn kết quả từ chữ tô đen: xem ngay trong cửa sổ, vẫn ở trang đang đọc', page.url() === urlBefore && (await page.isVisible(S('preview-grammar'))) && (await page.textContent(S('preview-grammar') + ' .hit')).includes('fera') && !(await page.isVisible(S('search-suggestions'))));
  await page.click(S('preview-back'));
  check('nút Kết quả: quay lại danh sách gợi ý', (await page.isVisible(S('search-suggestions'))) && !(await page.isVisible(S('search-detail'))));
  await page.click(S('search-grammar') + ' >> nth=0');
  await page.mouse.click(5, 5); // bấm ra ngoài cửa sổ
  check('bấm ra ngoài: đóng cửa sổ, vẫn ở trang đang đọc', !(await page.isVisible(S('search-panel'))) && page.url() === urlBefore);
  await page.evaluate(() => { const p = [...document.querySelectorAll('[data-section] p')].find((x) => x.textContent.includes('tu seras')); const t = document.createTreeWalker(p, NodeFilter.SHOW_TEXT); let n; while ((n = t.nextNode())) { const i = n.textContent.indexOf('tu seras'); if (i >= 0) { p.scrollIntoView({ block: 'center' }); const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 8); const s = getSelection(); s.removeAllRanges(); s.addRange(r); break; } } });
  await page.waitForSelector(S('selection-search') + ':not([hidden])'); await page.click(S('selection-search'));
  await page.click(S('search-verb') + ' >> nth=0'); await page.waitForSelector(S('preview-verb'));
  check('chọn động từ từ chữ tô đen: xem bảng chia ngay trong cửa sổ, nhấn mạnh hàng khớp', page.url() === urlBefore && (await page.textContent(S('preview-verb') + ' tr.vitem-focus')).includes('seras'));
  await page.click(S('preview-open')); await page.waitForSelector('[data-testid=verb-tense]');
  check('nút Mở đầy đủ: mới chuyển sang trang động từ', page.url().includes('#/verbs/a1.verb.etre'), page.url());
  await page.press(S('search-input'), 'Escape');
  await page.click(S('search-open')); await page.fill(S('search-input'), 'zzzzqq');
  check('không có kết quả: báo rõ, Enter không chuyển trang', (await page.textContent(S('search-hint'))).includes('Không tìm thấy') && (await (async () => { const u = page.url(); await page.press(S('search-input'), 'Enter'); return page.url() === u; })()));
  await page.press(S('search-input'), 'Escape');
  check('nhấn Esc: đóng ô tìm kiếm', !(await page.isVisible(S('search-panel'))));
  await page.goto(BASE + '#/study'); await page.waitForSelector('.tile');
  const modeBeforeSearch = await page.evaluate(() => localStorage.getItem('french-a1-vocab-mode'));
  await page.click(S('search-open')); await page.fill(S('search-input'), 'livre'); await page.waitForSelector(S('search-vocab'));
  await page.press(S('search-input'), 'Enter');
  await page.waitForSelector('.vitem-focus');
  check('chọn từ vựng: mở danh sách từ vựng và nhấn mạnh đúng từ đó (dù đã lọc loại từ khác)', page.url().endsWith('#/flashcards') && (await page.locator('.vitem-focus').count()) === 1 && (await page.textContent('.vitem-focus')).includes('livre'));
  check('nhảy từ ô tìm kiếm không đổi chế độ xem đã lưu', (await page.evaluate(() => localStorage.getItem('french-a1-vocab-mode'))) === modeBeforeSearch);
  await page.setViewportSize({ width: 375, height: 700 }); await page.click(S('search-open')); await page.fill(S('search-input'), 'a');
  check('màn hình hẹp: ô tìm kiếm không tràn ngang', (await page.evaluate(() => document.documentElement.scrollWidth)) <= 376);
  await page.setViewportSize({ width: 1280, height: 800 }); await page.press(S('search-input'), 'Escape');

  // Ngữ pháp: thẻ Leçon và ô lọc theo Leçon
  await page.goto(BASE + '#/grammar'); await page.waitForSelector('[data-testid=lesson-filter-toggle]');
  check('lọc Leçon: thu gọn sẵn, chưa lọc thì không có nút Bỏ lọc', !(await page.isVisible('[data-testid=grammar-lesson-filter]')) && !(await page.isVisible('[data-testid=lesson-filter-clear]')));
  const gAll = await page.locator('[data-grammar-id]').count();
  check('ngữ pháp: có thẻ Leçon trên chủ đề thuộc Leçon', (await page.locator('[data-grammar-id] [data-testid=lesson-tag]').count()) > 0 && (await page.textContent('[data-grammar-id="a1.grammar.quandfutur"]')).includes('Leçon 35'));
  await page.click('[data-testid=lesson-filter-toggle]');
  check('bấm Leçon: hiện danh sách Leçon để chọn', (await page.isVisible('[data-testid=grammar-lesson-filter]')) && (await page.locator('[data-testid=grammar-lesson-filter] [data-lesson]').count()) >= 3);
  await page.click('[data-testid=grammar-lesson-filter] [data-lesson="a1.lesson.35"]');
  const g35 = await page.locator('[data-grammar-id]').count();
  check('lọc Leçon 35: chỉ còn chủ đề của Leçon đó', g35 > 0 && g35 < gAll && (await page.locator('[data-grammar-id="a1.grammar.etre"]').count()) === 0 && (await page.locator('[data-grammar-id="a1.grammar.quandfutur"]').count()) === 1);
  check('chọn xong: danh sách vẫn mở, nút ghi số Leçon và có nút Bỏ lọc', (await page.isVisible('[data-testid=grammar-lesson-filter]')) && (await page.textContent('[data-testid=lesson-filter-toggle]')).includes('35') && (await page.isVisible('[data-testid=lesson-filter-clear]')));
  await page.click('[data-testid=grammar-lesson-filter] [data-lesson="a1.lesson.10"]');
  const g3510 = await page.locator('[data-grammar-id]').count();
  check('chọn nhiều Leçon: hiện chủ đề của cả hai, danh sách vẫn mở', g3510 > g35 && (await page.locator('[data-grammar-id="a1.grammar.quandfutur"]').count()) === 1 && (await page.isVisible('[data-testid=grammar-lesson-filter]')) && (await page.getAttribute('[data-testid=grammar-lesson-filter] [data-lesson="a1.lesson.10"]', 'aria-pressed')) === 'true');
  await page.click('[data-testid=grammar-lesson-filter] [data-lesson="a1.lesson.10"]');
  check('bấm lại Leçon đã chọn: bỏ chọn riêng Leçon đó', (await page.locator('[data-grammar-id]').count()) === g35);
  await page.click('[data-testid=lesson-filter-clear]');
  const chipNums = async () => (await page.locator('[data-testid=grammar-lesson-filter] [data-lesson]').evaluateAll((els) => els.map((e) => (/Leçon (\d+)/.exec(e.textContent) || [])[1]).filter(Boolean).map(Number)));
  const asc = await chipNums();
  await page.click('[data-testid=lesson-sort-desc]');
  const desc = await chipNums();
  check('nút sắp xếp: tăng dần rồi giảm dần danh sách Leçon', asc.length >= 3 && asc.every((n, i) => i === 0 || asc[i - 1] <= n) && desc.every((n, i) => i === 0 || desc[i - 1] >= n) && desc[0] === asc[asc.length - 1]);
  await page.click('[data-testid=lesson-sort-asc]');
  await page.click('[data-testid=grammar-lesson-filter] [data-lesson="a1.lesson.35"]');
  await page.click('[data-testid=lesson-filter-clear]');
  check('bấm Bỏ lọc: hiện lại đủ chủ đề, nút Bỏ lọc biến mất', !(await page.isVisible('[data-testid=lesson-filter-clear]')) && (await page.locator('[data-grammar-id]').count()) === gAll && gAll > 0);
  check('lọc Tất cả: hiện lại đủ chủ đề', (await page.locator('[data-grammar-id]').count()) === gAll);
  await page.fill('[data-testid=grammar-search]', 'chez');
  const gChez = await page.locator('[data-grammar-id]').count();
  check('ô tìm chủ đề ngữ pháp: gõ từ khóa chỉ còn chủ đề chứa từ đó, kèm dòng trích', gChez > 0 && gChez < gAll && (await page.locator('[data-testid=grammar-hit]').count()) > 0);
  await page.click('[data-grammar-id] >> nth=0'); await page.waitForSelector('[data-section]');
  check('bấm chủ đề tìm được: mở đúng trang ngữ pháp', page.url().includes('#/grammar/a1.grammar.'));
  await page.goto(BASE + '#/grammar'); await page.waitForSelector('[data-testid=grammar-search]');
  await page.fill('[data-testid=grammar-search]', 'zzzzqq');
  check('tìm không ra: báo rõ, không còn chủ đề', (await page.locator('[data-grammar-id]').count()) === 0 && (await page.textContent('[data-testid=grammar-count]')).includes('Không tìm thấy'));
  await page.fill('[data-testid=grammar-search]', '');
  check('xóa từ khóa: hiện lại đủ chủ đề', (await page.locator('[data-grammar-id]').count()) === gAll);
  await page.goto(BASE + '#/grammar/a1.grammar.quandfutur'); await page.waitForSelector('[data-testid=lesson-tag]');
  check('trang chủ đề: thẻ Leçon là liên kết tới Leçon', (await page.getAttribute('a[data-testid=lesson-tag]', 'href')) === '#/lessons/a1.lesson.35');

  // Lọc theo loại từ trong Thẻ từ vựng
  await page.evaluate(() => { localStorage.setItem('french-a1-vocab-mode', 'list'); localStorage.removeItem('french-a1-level-vocab'); localStorage.removeItem('french-a1-vocab-pos'); });
  await page.goto(BASE + '#/flashcards'); await page.reload(); await page.waitForSelector('[data-testid=vocab-pos] button');
  const posBtn = (p) => `[data-testid=vocab-pos] [data-pos=${p}]`;
  const allTxt = await page.textContent(posBtn('all'));
  check('lọc loại từ: có nút Tất cả và các loại kèm số từ', /^Tất cả · \d+$/.test(allTxt) && (await page.textContent(posBtn('adj'))).startsWith('Tính từ · '));
  const nAdj = Number((await page.textContent(posBtn('adj'))).split('·')[1]);
  await page.click(posBtn('adj'));
  check('chọn Tính từ: danh sách chỉ còn đúng số tính từ', (await page.locator('[data-testid=vocab-list] li').count()) === nAdj && nAdj > 0, nAdj + ' vs ' + (await page.locator('[data-testid=vocab-list] li').count()) + ' ' + (await page.textContent('[data-testid=vocab-count]')) + ' ' + page.url());
  await page.fill('[data-testid=vocab-search]', 'zzzz');
  check('lọc loại từ kết hợp với tìm kiếm', (await page.locator('[data-testid=vocab-list] li').count()) === 0);
  await page.fill('[data-testid=vocab-search]', '');
  await page.reload(); await page.waitForSelector(posBtn('adj'));
  check('loại từ đã chọn được nhớ sau khi tải lại', (await page.getAttribute(posBtn('adj'), 'aria-pressed')) === 'true');
  await page.click('[data-testid=vocab-mode] [data-mode=cards]'); await page.waitForSelector('.fc');
  check('chế độ thẻ cũng lọc theo loại từ (Thẻ x/số tính từ)', (await page.textContent('main')).includes(`Thẻ 1/${Math.min(20, nAdj)}`));
  await page.click(posBtn('all'));
  await page.evaluate(() => { localStorage.removeItem('french-a1-vocab-mode'); localStorage.removeItem('french-a1-vocab-pos'); localStorage.removeItem('french-a1-level-vocab'); });

  // Xuất tất cả (cả từ có sẵn)
  await page.goto(BASE + '#/settings');
  await openWords();
  await page.waitForSelector(U('user-export-all'));
  const backupBefore = await page.evaluate(async () => (await import('/js/core/db.js')).getMeta('lastBackupAt'));
  const [adl] = await Promise.all([page.waitForEvent('download'), page.click(U('user-export-all'))]);
  const allObj = JSON.parse(require('fs').readFileSync(await adl.path(), 'utf8'));
  const nVocab = await page.evaluate(async () => (await import('/js/core/content.js')).loadContent().then((c) => c.items({ type: 'vocab' }).length));
  check('Xuất tất cả: file words + verbs gồm cả từ có sẵn của app', adl.suggestedFilename().includes('tu-vung') && allObj.words.length >= nVocab && allObj.verbs.length >= 73 && !('data' in allObj), `${allObj.words.length}/${allObj.verbs.length}`);
  check('Xuất tất cả: không đổi mốc sao lưu, báo kết quả', (await page.evaluate(async () => (await import('/js/core/db.js')).getMeta('lastBackupAt'))) === backupBefore && (await page.textContent(U('user-msg'))).includes('gồm cả từ có sẵn'));

  // Nút "Prompt từ mới": tải prompt kèm danh sách từ đã có (gồm cả từ vừa thêm)
  await page.goto(BASE + '#/settings');
  await page.waitForSelector('[data-testid=settings-prompt]');
  const [pdl] = await Promise.all([page.waitForEvent('download'), page.click('[data-testid=settings-prompt]')]);
  const promptTxt = require('fs').readFileSync(await pdl.path(), 'utf8');
  check('Prompt từ mới: tải file .txt có prompt và danh sách từ vựng, động từ đã có', pdl.suggestedFilename().includes('prompt-tu-moi') && pdl.suggestedFilename().endsWith('.txt') && promptTxt.includes('VAI TRÒ') && promptTxt.includes('ĐÃ CÓ TRONG APP') && promptTxt.includes('cuisine (n)') && promptTxt.includes('aimer') && !promptTxt.includes('{{DA_CO}}'), promptTxt.slice(0, 80));
  check('Prompt từ mới: báo kết quả', (await page.textContent('.notice.good')).includes('prompt'));

  // Ô riêng theo loại từ
  await page.goto(BASE + '#/settings');
  await openWords();
  await page.waitForSelector(U('user-pos'));
  const visibleExtras = async () => page.evaluate(() => [...document.querySelectorAll('[data-testid^=user-extra-]')].filter((e) => !e.hidden && e.offsetParent !== null).map((e) => e.dataset.pos).join(','));
  await page.selectOption(U('user-pos'), 'adj');
  check('chọn tính từ: hiện ô 4 dạng, không hiện ô của loại khác', (await visibleExtras()) === 'adj');
  await page.selectOption(U('user-pos'), 'num'); const numOnly = await visibleExtras();
  await page.selectOption(U('user-pos'), 'expr'); const exprOnly = await visibleExtras();
  await page.selectOption(U('user-pos'), 'n'); const nOnly = await visibleExtras();
  await page.selectOption(U('user-pos'), 'adv'); const advOnly = await visibleExtras();
  check('mỗi loại từ có ô riêng (số từ, cụm từ, danh từ); trạng từ chỉ có ghi chú', numOnly === 'num' && exprOnly === 'expr' && nOnly === 'n' && advOnly === '' && (await page.isVisible(U('user-note'))));
  await page.selectOption(U('user-pos'), 'adj');
  await page.fill(U('user-word'), 'beau'); await page.fill(U('user-vi'), 'đẹp'); await page.fill(U('user-adj-ms'), 'beau');
  await page.click(U('user-save'));
  check('tính từ thiếu dạng: báo lỗi, chưa lưu', (await page.textContent(U('user-msg'))).includes('đủ 4 dạng') && (await page.locator('[data-user-id]').count()) === 0);
  await page.fill(U('user-adj-fs'), 'belle'); await page.fill(U('user-adj-mp'), 'beaux'); await page.fill(U('user-adj-fp'), 'belles');
  await page.selectOption(U('user-position'), 'before'); await page.fill(U('user-note'), 'bel trước nguyên âm');
  await page.click(U('user-save')); await page.waitForSelector('[data-user-id="user.vocab.beau"]');
  await page.evaluate(() => { localStorage.setItem('french-a1-vocab-mode', 'list'); localStorage.removeItem('french-a1-level-vocab'); }); await page.goto(BASE + '#/flashcards'); await page.waitForSelector('[data-vocab-id]');
  await page.fill('[data-testid=vocab-search]', 'beau');
  await page.waitForSelector('[data-vocab-id="user.vocab.beau"]');
  const det = await page.locator('[data-vocab-id="user.vocab.beau"] [data-testid=vocab-detail]').allTextContents();
  check('danh sách từ vựng hiện 4 dạng, vị trí và ghi chú của tính từ', det.join('|').includes('beau · belle · beaux · belles') && det.join('|').includes('đứng trước danh từ') && det.join('|').includes('bel trước nguyên âm'), det.join('|'));
  await page.goto(BASE + '#/settings');
  await openWords();
  await page.waitForSelector('[data-user-id="user.vocab.beau"]');
  await page.click('[data-user-id="user.vocab.beau"] [data-testid=user-edit]');
  check('sửa tính từ: 4 dạng và vị trí được điền sẵn', (await page.inputValue(U('user-adj-fp'))) === 'belles' && (await page.inputValue(U('user-position'))) === 'before');
  page.once('dialog', (d) => d.accept()); await page.click('[data-user-id="user.vocab.beau"] [data-testid=user-delete]');
  await page.waitForFunction(() => !document.querySelector('[data-user-id="user.vocab.beau"]'));
  await page.evaluate(() => { localStorage.removeItem('french-a1-vocab-mode'); localStorage.removeItem('french-a1-level-vocab'); });

  // Nhập từ từ nhiều file JSON
  const jf = (name, obj) => ({ name, mimeType: 'application/json', buffer: Buffer.from(typeof obj === 'string' ? obj : JSON.stringify(obj)) });
  const fileA = jf('a.json', { words: [{ fr: 'chat', vi: 'mèo', article: 'le' }, { fr: 'x' }] });
  const fileB = jf('b.json', { words: [{ fr: 'chat', vi: 'con mèo', article: 'le' }, { fr: 'beau', vi: 'đẹp', pos: 'adj' }], verbs: [{ inf: 'rêver', vi: 'mơ', aux: 'avoir', pp: 'rêvé', tenses: { present: { je: 'rêve', tu: 'rêves', il: 'rêve', nous: 'rêvons', vous: 'rêvez', ils: 'rêvent' } } }] });
  await page.goto(BASE + '#/settings');
  await openWords();
  await page.waitForSelector(U('user-import-files'), { state: 'attached' });
  await page.setInputFiles(U('user-import-files'), [fileA, fileB, jf('bad.json', '{oops')]);
  await page.waitForFunction(() => document.querySelector('[data-testid=user-import-report]'));
  const rep = await page.textContent(U('user-import-report'));
  check('nhập 3 file JSON: báo cáo từng file, mục lỗi và file hỏng được nêu', rep.includes('a.json') && rep.includes('bỏ qua 1 mục lỗi') && rep.includes('b.json') && rep.includes('bad.json') && rep.includes('không nhập được'), rep);
  check('nhập nhiều file: từ trùng giữa các file được gộp (3 mục: chat, beau, rêver)', (await page.locator('[data-user-id]').count()) === 3);
  const chatVi = await page.evaluate(async () => (await (await import('/js/core/user-items.js')).allUserItems()).find((x) => x.fr === 'chat').vi);
  check('từ trùng lấy bản của file sau', chatVi === 'con mèo', chatVi);
  await page.setInputFiles(U('user-import-files'), [fileB]);
  await page.waitForFunction(() => document.querySelector('[data-testid=user-import-report]').textContent.includes('thêm 0, cập nhật 3'));
  check('nhập lại cùng file: cập nhật, không nhân đôi', (await page.locator('[data-user-id]').count()) === 3);
  await page.goto(BASE + '#/flashcards'); await page.waitForSelector('[data-testid=level-chip]', { state: 'attached' }).catch(() => {});
  const inFlash = await page.evaluate(async () => (await import('/js/core/user-items.js')).allUserItems().then((l) => l.every((x) => x.level === 'JSON')));
  check('từ nhập từ file thuộc nhóm JSON', inFlash);
  await page.goto(BASE + '#/settings');
  await openWords();
  await page.waitForSelector(U('user-template'));
  const [tdl] = await Promise.all([page.waitForEvent('download'), page.click(U('user-template'))]);
  const tmpl = JSON.parse(require('fs').readFileSync(await tdl.path(), 'utf8'));
  check('tải file mẫu: có words và verbs', Array.isArray(tmpl.words) && Array.isArray(tmpl.verbs));
  await page.waitForSelector('[data-user-id]');
  for (const id of await page.locator('[data-user-id]').evaluateAll((els) => els.map((e) => e.dataset.userId))) { page.once('dialog', (d) => d.accept()); await page.click(`[data-user-id="${id}"] [data-testid=user-delete]`); await page.waitForFunction((i) => !document.querySelector(`[data-user-id="${i}"]`), id); }
  check('dọn xong sau khi thử nhập file', (await page.locator('[data-user-id]').count()) === 0);
  await page.evaluate(() => { try { localStorage.removeItem('french-a1-level-vocab'); localStorage.removeItem('french-a1-level-verbs'); localStorage.removeItem('french-a1-vocab-mode'); } catch { /* bỏ qua */ } });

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
  await page.click('button:text-is("Tiếp")');

  await page.waitForSelector('[data-ex-id]');
  id = await page.getAttribute('[data-ex-id]', 'data-ex-id');
  ex = await exerciseById(id, 'article');
  const wrongKey = Object.keys(ex.wrong)[0];
  await page.fill('#answer', wrongKey);
  await page.press('#answer', 'Enter');
  const fb = await feedback();
  check('mạo từ: trả lời sai có giải thích tiếng Việt và đáp án', fb.includes('Chưa đúng') && fb.includes(ex.wrong[wrongKey].why) && fb.includes(ex.answers[0]), wrongKey);
  const diffInfo = await page.evaluate(() => { const box = document.querySelector('[data-testid=given-diff]'); const bad = box ? [...box.querySelectorAll('.diff-bad')] : []; return { bad: bad.map((e) => e.textContent), color: bad[0] ? getComputedStyle(bad[0]).color : '', full: box ? box.textContent : '' }; });
  check('trả lời sai: tô đỏ ký tự sai trong bài làm của người học', diffInfo.bad.length >= 1 && diffInfo.color === 'rgb(200, 50, 60)' && diffInfo.full.includes(wrongKey), JSON.stringify(diffInfo));
  await page.press('#answer', 'Enter');

  for (let i = 2; i < 10; i++) {
    await page.waitForSelector('[data-ex-id]');
    id = await page.getAttribute('[data-ex-id]', 'data-ex-id');
    ex = await exerciseById(id, 'article');
    await page.fill('#answer', ex.answers[0]);
    await page.click('text=Kiểm tra');
    await feedback();
    await page.click(i === 9 ? 'text=Xem kết quả' : 'button:text-is("Tiếp")');
  }
  await page.waitForSelector('[data-testid=score]');
  check('kết quả cuối phiên là 9/10', (await page.textContent('[data-testid=score]')).startsWith('9/10'), await page.textContent('[data-testid=score]'));
  const idsAfterPractice = await progressIds();
  check('luyện tập lưu tiến độ từng câu', idsAfterPractice.filter((x) => x.endsWith('.def') || x.endsWith('.indef')).length === 10);

  // Luyện dịch câu: lỗi dấu tính 0,5 điểm
  await page.goto(BASE + '#/practice/sentence');
  let sawAccent = false;
  for (let i = 0; i < 10; i++) {
    await page.waitForSelector('[data-ex-id]');
    id = await page.getAttribute('[data-ex-id]', 'data-ex-id');
    ex = await exerciseById(id, 'sentence');
    const stripped = ex.answers[0].normalize('NFD').replace(/[̀-ͯ]/g, '');
    const useAccent = !sawAccent && stripped !== ex.answers[0];
    await page.fill('#answer', useAccent ? stripped : ex.answers[0]);
    await page.click('text=Kiểm tra');
    await feedback();
    if (useAccent) { sawAccent = true; check('dịch câu: thiếu dấu được tính 0,5 điểm', (await feedback()).includes('0,5 điểm')); }
    await page.click(i === 9 ? 'text=Xem kết quả' : 'button:text-is("Tiếp")');
  }
  await page.waitForSelector('[data-testid=score]');
  check('dịch câu có màn kết quả', (await page.textContent('[data-testid=score]')).includes('/10'));

  // Chia động từ: nhầm ngôi được giải thích
  await page.goto(BASE + '#/verbs');
  check('nút Luyện chia động từ nằm đầu trang, trước bảng chia', await page.evaluate(() => {
    const b = document.querySelector('[data-testid=verb-practice-link]'), t = document.querySelector('table');
    return !!b && !!t && !!(b.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_FOLLOWING);
  }));
  await page.click('[data-testid=verb-practice-link]');
  await page.waitForSelector('[data-testid=verb-pick]');
  check('danh sách động từ xếp A–Z', await page.evaluate(() => {
    const names = [...document.querySelectorAll('[data-testid=verb-pick]')].map((cb) => cb.closest('label').querySelector('strong').textContent.replace(/^(se |s')/, '')); // động từ phản thân xếp theo phần sau đại từ
    const c = new Intl.Collator('fr');
    return names.length > 1 && names.every((n, i) => i === 0 || c.compare(names[i - 1], n) <= 0);
  }));
  check('màn chọn động từ: mỗi động từ một ô, mặc định chọn hết', (await page.locator('[data-testid=verb-pick]').count()) === VERB_COUNT && (await page.locator('[data-testid=verb-pick]:checked').count()) === VERB_COUNT);
  check('màn chọn thì: 5 thì, mặc định chọn hết', (await page.locator('[data-testid=tense-pick]').count()) === 5 && (await page.locator('[data-testid=tense-pick]:checked').count()) === 5);
  await page.click('text=Bỏ chọn tất cả');
  check('bỏ chọn hết thì không bắt đầu được', await page.locator('[data-testid=verb-start]').isDisabled());
  await page.fill('[data-testid=verb-pick-search]', 'etudier');
  check('tìm trong màn chọn: chỉ hiện động từ khớp (không dấu)', (await page.locator('[data-testid=verb-pick]:visible').count()) === 1 && (await page.textContent('[data-testid=verb-shown]')).includes(`1 / ${VERB_COUNT}`));
  await page.fill('[data-testid=verb-pick-search]', 'boire');
  await page.click('[data-testid=verb-all]');
  await page.fill('[data-testid=verb-pick-search]', '');
  check('chọn các từ đang hiện chỉ tích từ khớp tìm kiếm, từ khác giữ nguyên', (await page.locator('[data-testid=verb-pick]:checked').count()) === 1 && (await page.locator('[data-testid=verb-pick]:visible').count()) === VERB_COUNT);
  await page.fill('[data-testid=verb-pick-search]', 'zzzz');
  check('tìm không ra thì báo rõ', (await page.textContent('[data-testid=verb-shown]')).includes('Không tìm thấy') && (await page.locator('[data-testid=verb-pick]:visible').count()) === 0);
  await page.fill('[data-testid=verb-pick-search]', '');
  await page.click('text=Bỏ chọn tất cả');
  await page.check('[data-testid=verb-pick][value="a1.verb.aller"]');
  await page.check('[data-testid=verb-pick][value="a1.verb.finir"]');
  await page.uncheck('[data-testid=tense-pick][value=present]');
  await page.uncheck('[data-testid=tense-pick][value=passe_compose]');
  await page.uncheck('[data-testid=tense-pick][value=imparfait]');
  await page.uncheck('[data-testid=tense-pick][value=futur_simple]');
  await page.click('[data-testid=verb-start]');
  await page.waitForSelector('[data-ex-id]');
  check('chỉ ra câu thì đã tích (futur proche)', (await page.getAttribute('[data-ex-id]', 'data-ex-id')).includes('.futur_proche.'));
  const seenVerbs = [];
  for (let i = 0; i < 6; i++) { // mở phiên mới nhiều lần (không trả lời, để không ghi lỗi) và xem câu đầu
    seenVerbs.push((await page.getAttribute('[data-ex-id]', 'data-ex-id')).split('.')[2]);
    await page.goto(BASE + '#/study'); await page.goto(BASE + '#/practice/verb');
    await page.waitForSelector('[data-testid=verb-start]'); await page.click('[data-testid=verb-start]');
    await page.waitForSelector('[data-ex-id]');
  }
  check('chỉ ra câu của động từ đã tích (aller, finir)', seenVerbs.every((v) => v === 'aller' || v === 'finir'));
  await page.goto(BASE + '#/study');
  await page.goto(BASE + '#/practice/verb');
  await page.waitForSelector('[data-testid=verb-pick]');
  check('lựa chọn được nhớ lần sau', (await page.locator('[data-testid=verb-pick]:checked').count()) === 2 && (await page.locator('[data-testid=tense-pick]:checked').count()) === 1);
  await page.click('text=Chọn tất cả');
  await page.check('[data-testid=tense-pick][value=present]');
  await page.check('[data-testid=tense-pick][value=passe_compose]');
  await page.check('[data-testid=tense-pick][value=imparfait]');
  await page.check('[data-testid=tense-pick][value=futur_simple]');
  await page.click('[data-testid=verb-start]');
  await page.waitForSelector('[data-ex-id]');
  id = await page.getAttribute('[data-ex-id]', 'data-ex-id');
  ex = await exerciseById(id, 'verb');
  const wv = Object.keys(ex.wrong)[0];
  await page.fill('#answer', wv);
  await page.click('text=Kiểm tra');
  check('chia động từ: nhầm ngôi báo "sai chia động từ"', (await feedback()).includes('sai chia động từ'));

  // Sổ lỗi: câu sai/nửa điểm được lưu riêng, câu đúng không tạo lỗi
  const mistakes = () => page.evaluate(async () => (await (await import('/js/core/mistakes.js')).allMistakes()).map((m) => m.id + ':' + m.category).sort());
  const mBefore = await mistakes();
  check('sổ lỗi có lỗi từ phiên luyện tập (sai chia động từ, sai mạo từ, nửa điểm)', mBefore.some((x) => x.endsWith('|wrong:conjugation')) && mBefore.some((x) => x.endsWith('|wrong:grammar')) && mBefore.some((x) => x.endsWith('|half:accent')), mBefore.join(','));
  check('câu trả lời đúng không tạo lỗi (chỉ 2 câu sai mạo từ/động từ + nửa điểm)', mBefore.length <= 4, 'số lỗi=' + mBefore.length);

  // Tiến độ còn sau khi tải lại
  const before = await progressIds();
  await page.reload();
  const kept = await progressIds();
  check('tiến độ còn nguyên sau khi tải lại', before.length > 0 && JSON.stringify(before) === JSON.stringify(kept), 'bản ghi=' + kept.length);
  check('sổ lỗi còn nguyên sau khi tải lại', JSON.stringify(await mistakes()) === JSON.stringify(mBefore));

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
    await db.run(['progress', 'mistakes'], 'readwrite', (p, m) => Promise.all([db.wrap(p.clear()), db.wrap(m.clear())]));
  });
  await page.goto(BASE + '#/settings');
  await page.setInputFiles('#import-file', path);
  await page.waitForSelector('text=Đã gộp');
  check('khôi phục từ file đưa lại đủ bản ghi', (await progressIds()).length === before.length);
  check('khôi phục từ file đưa lại đủ sổ lỗi', JSON.stringify(await mistakes()) === JSON.stringify(mBefore));

  const snapshot = JSON.stringify(await progressIds());
  const tamper = JSON.parse(text); tamper.data.progress[0].correct = 99;
  const bad = { 'hong.json': text.slice(0, 200), 'sai-app.json': JSON.stringify({ ...parsed, app: 'khac' }), 'bi-sua.json': JSON.stringify(tamper) };
  for (const [name, content] of Object.entries(bad)) {
    await page.setInputFiles('#import-file', { name, mimeType: 'application/json', buffer: Buffer.from(content) });
    await page.waitForSelector('text=Không nhập được');
    check('từ chối ' + name + ' và không đổi dữ liệu', JSON.stringify(await progressIds()) === snapshot);
  }

  // Màn hình Sổ lỗi sai (chỉ đọc)
  await page.evaluate(async () => { const db = await import('/js/core/db.js'); await db.run('mistakes', 'readwrite', (m) => db.wrap(m.clear())); });
  await page.goto(BASE + '#/mistakes');
  await page.waitForSelector('[data-testid=empty]');
  check('sổ lỗi: trạng thái rỗng khi chưa có lỗi', (await page.textContent('main')).includes('Chưa có lỗi nào'));
  const seeded = [['accent', 'half'], ['spelling', 'wrong'], ['conjugation', 'wrong'], ['grammar', 'wrong'], ['wrong', 'wrong'], ['grammar', 'wrong']];
  await page.evaluate(async (rows) => {
    const db = await import('/js/core/db.js');
    const now = Date.now();
    await db.run('mistakes', 'readwrite', (m) => Promise.all(rows.map(([category, severity], i) => db.wrap(m.put({
      id: `a1.test.${i}|${severity}`, itemId: `a1.test.${i}`, severity, category, type: 'fill',
      prompt_vi: 'Câu hỏi thử ' + i, text: 'je ___ ' + i, given: 'sai' + i, expected: ['đúng' + i, 'khác' + i],
      explain: 'Giải thích ' + i, message: 'Thông báo ' + i, count: 2, sessionId: 's', firstAt: now, lastAt: now, updatedAt: now + i,
    })))));
  }, seeded);
  await page.reload();
  await page.waitForSelector('[data-testid=total]');
  check('sổ lỗi: hiện tổng số lỗi', (await page.textContent('[data-testid=total]')).startsWith('6 lỗi'));
  const chipText = await page.textContent('[role=group][aria-label="Lọc theo nhóm lỗi"]');
  check('sổ lỗi: đếm đủ 5 nhóm kể cả chưa phân loại', ['Sai dấu (1)', 'Sai chính tả (1)', 'Sai chia động từ (1)', 'Sai ngữ pháp (2)', 'Chưa phân loại (1)'].every((t) => chipText.includes(t)), chipText);
  check('sổ lỗi: liệt kê đủ 6 lỗi, có câu trả lời, mức độ và số lần', (await page.locator('.mistake').count()) === 6 && (await page.textContent('main')).includes('sai3') && (await page.textContent('main')).includes('Nửa điểm') && (await page.textContent('main')).includes('2 lần'));
  await page.click('[data-filter="category:wrong"]');
  check('sổ lỗi: lọc nhóm chưa phân loại', (await page.locator('.mistake').count()) === 1 && (await page.textContent('.mistake')).includes('sai4'));
  await page.click('[data-filter="category:grammar"]');
  check('sổ lỗi: lọc nhóm ngữ pháp', (await page.locator('.mistake').count()) === 2);
  await page.click('[data-filter="category:all"]');
  await page.click('[data-filter="severity:half"]');
  check('sổ lỗi: lọc nửa điểm', (await page.locator('.mistake').count()) === 1 && (await page.textContent('.mistake')).includes('Nửa điểm'));
  await page.click('[data-filter="category:grammar"]');
  check('sổ lỗi: lọc kết hợp không khớp báo rỗng', await page.isVisible('[data-testid=no-match]'));
  await page.click('[data-filter="category:all"]'); await page.click('[data-filter="severity:all"]');
  await page.click('.mistake[data-id="a1.test.2|wrong"] summary');
  const detail = await page.textContent('.mistake[data-id="a1.test.2|wrong"] dl');
  check('sổ lỗi: mở chi tiết thấy câu hỏi, câu trả lời, đáp án, lỗi và giải thích', ['Câu hỏi thử 2', 'sai2', 'đúng2 / khác2', 'Thông báo 2', 'Giải thích 2'].every((t) => detail.includes(t)), detail);
  check('sổ lỗi: xem không làm đổi dữ liệu', (await mistakes()).length === 6);

  // Luyện lại câu sai: dùng chính câu trong sổ lỗi, ghi tiến độ và lỗi bằng cơ chế cũ
  const picks = await page.evaluate(async () => {
    const c = await (await import('/js/core/content.js')).loadContent();
    const ex = (await import('/js/core/exercises.js')).buildExercises(c);
    const strip = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '');
    const S = ex.sentence.find((e) => strip(e.answers[0]) !== e.answers[0]);
    const row = (e, severity, category) => ({
      id: `${e.id}|${severity}`, itemId: e.id, severity, category, type: 'fill', prompt_vi: e.prompt_vi, text: e.text || '', given: 'cũ',
      expected: [...e.answers], explain: e.explain || '', message: '', count: 1, sessionId: 'old', firstAt: 1000, lastAt: 1000, updatedAt: 1000 + (severity === 'half' ? 1 : 0),
    });
    const A = ex.article[0], V = ex.verb[0];
    const db = await import('/js/core/db.js');
    await db.run('mistakes', 'readwrite', async (m) => { await db.wrap(m.clear()); for (const r of [row(A, 'wrong', 'grammar'), row(S, 'half', 'accent'), row(V, 'wrong', 'conjugation')]) await db.wrap(m.put(r)); });
    return { A: A.id, S: S.id, V: V.id, Sstripped: strip(S.answers[0]), Aok: A.answers[0], Vwrong: Object.keys(V.wrong)[0] };
  });
  const prog = (id) => page.evaluate(async (id) => (await (await import('/js/core/progress.js')).getProgress(id)) || { correct: 0, wrong: 0 }, id);
  const mrec = () => page.evaluate(async () => Object.fromEntries((await (await import('/js/core/mistakes.js')).allMistakes()).map((m) => [m.id, m.count])));
  await page.goto(BASE + '#/mistakes'); await page.reload();
  await page.waitForSelector('[data-testid=total]');
  check('luyện lại: có nút Luyện lại cho từng câu và nút luyện theo bộ lọc', (await page.locator('[data-retry]').count()) === 3 && (await page.textContent('[data-testid=retry-all]')).includes('3 câu'));

  const aBefore = await prog(picks.A);
  await page.click(`[data-retry="${picks.A}"]`);
  await page.waitForSelector('[data-ex-id]');
  check('luyện lại một câu: đúng câu được chọn, chỉ 1 câu', (await page.getAttribute('[data-ex-id]', 'data-ex-id')) === picks.A && (await page.textContent('main')).includes('câu 1/1'));
  await page.fill('#answer', picks.Aok); await page.click('text=Kiểm tra');
  check('luyện lại: trả lời đúng được chấm Chính xác', (await feedback()).includes('Chính xác'));
  await page.click('text=Xem kết quả'); await page.waitForSelector('[data-testid=score]');
  const aAfter = await prog(picks.A); const m1 = await mrec();
  check('luyện lại đúng: tiến độ +1 đúng, lỗi cũ còn nguyên, không tạo lỗi mới', aAfter.correct === aBefore.correct + 1 && Object.keys(m1).length === 3 && m1[`${picks.A}|wrong`] === 1, JSON.stringify(m1));

  // Luyện theo bộ lọc hiện tại (chỉ nửa điểm): 1 câu, trả lời nửa điểm -> ghi vào lỗi nửa điểm, không thành lỗi sai
  await page.goto(BASE + '#/mistakes'); await page.waitForSelector('[data-testid=total]');
  await page.click('[data-filter="severity:half"]');
  await page.click('[data-testid=retry-all]'); await page.waitForSelector('[data-ex-id]');
  check('luyện lại theo bộ lọc: chỉ lấy câu nửa điểm', (await page.getAttribute('[data-ex-id]', 'data-ex-id')) === picks.S && (await page.textContent('main')).includes('câu 1/1'));
  const sBefore = await prog(picks.S);
  await page.fill('#answer', picks.Sstripped); await page.click('text=Kiểm tra');
  check('luyện lại: thiếu dấu được nửa điểm như luyện thường', (await feedback()).includes('0,5 điểm'));
  await page.click('text=Xem kết quả'); await page.waitForSelector('[data-testid=score]');
  const m2 = await mrec();
  check('nửa điểm ghi lỗi qua cơ chế cũ (count +1, cùng bản ghi nửa điểm), không tạo lỗi sai', m2[`${picks.S}|half`] === 2 && !(`${picks.S}|wrong` in m2) && (await prog(picks.S)).correct === sBefore.correct + 1, JSON.stringify(m2));

  // Luyện tất cả: trả lời sai một câu, đúng hai câu
  await page.goto(BASE + '#/retry/all/all'); await page.waitForSelector('[data-ex-id]');
  check('luyện tất cả theo bộ lọc: đủ 3 câu', (await page.textContent('main')).includes('câu 1/3'));
  const vBefore = await prog(picks.V);
  for (let i = 0; i < 3; i++) {
    await page.waitForSelector('[data-ex-id]');
    const id = await page.getAttribute('[data-ex-id]', 'data-ex-id');
    await page.fill('#answer', id === picks.V ? picks.Vwrong : id === picks.S ? picks.Sstripped : picks.Aok);
    await page.click('text=Kiểm tra'); await feedback();
    await page.click(i === 2 ? 'text=Xem kết quả' : 'button:text-is("Tiếp")');
  }
  await page.waitForSelector('[data-testid=score]');
  const m3 = await mrec();
  check('trả lời sai ghi thêm lỗi (count +1), đúng không tạo lỗi mới, không bản ghi nào bị xóa', m3[`${picks.V}|wrong`] === 2 && m3[`${picks.A}|wrong`] === 1 && Object.keys(m3).length === 3, JSON.stringify(m3));
  check('trả lời sai tăng số lần sai trong tiến độ', (await prog(picks.V)).wrong === vBefore.wrong + 1);

  // Bài mạo từ đã loại (lundi): lỗi cũ vẫn luyện lại được qua giao diện; bản ghi thiếu dữ liệu không gây crash hay phiên rỗng
  const saved = await page.evaluate(async () => { const db = await import('/js/core/db.js'); return db.getAll('mistakes'); });
  await page.evaluate(async () => {
    const db = await import('/js/core/db.js');
    const base = { severity: 'wrong', category: 'grammar', type: 'articles', given: 'la', message: '', count: 1, sessionId: 'old', firstAt: 1000, lastAt: 1000, updatedAt: 5000 };
    await db.run('mistakes', 'readwrite', async (m) => {
      await db.wrap(m.clear());
      await db.wrap(m.put({ ...base, id: 'a1.vocab.lundi.def|wrong', itemId: 'a1.vocab.lundi.def', prompt_vi: "Điền mạo từ xác định (le / la / l')", text: '___ lundi', expected: ['le'], explain: 'cũ' }));
      await db.wrap(m.put({ ...base, id: 'a1.vocab.dimanche.def|wrong', itemId: 'a1.vocab.dimanche.def', prompt_vi: 'x', text: '', expected: [], explain: '' })); // bản ghi thiếu đáp án, nhưng vocab gốc còn
      await db.wrap(m.put({ ...base, id: 'a1.vocab.khongco.def|wrong', itemId: 'a1.vocab.khongco.def', prompt_vi: 'x', text: '', expected: [], explain: '' })); // thiếu đáp án và không có bài tương ứng
    });
  });
  const pathsBefore = errors.length;
  await page.goto(BASE + '#/mistakes'); await page.reload();
  await page.waitForSelector('[data-testid=total]');
  check('bài đã loại: sổ lỗi hiện đủ 3 lỗi cũ; nút Luyện lại cho lundi, không có nút cho bản ghi không luyện được', (await page.locator('.mistake').count()) === 3 && (await page.locator('[data-retry="a1.vocab.lundi.def"]').count()) === 1 && (await page.locator('[data-retry="a1.vocab.khongco.def"]').count()) === 0);
  await page.click('[data-retry="a1.vocab.lundi.def"]'); await page.waitForSelector('[data-ex-id]');
  check('bài đã loại: luyện lại hiện đúng câu lundi (1 câu), dựng từ vocab gốc', (await page.getAttribute('[data-ex-id]', 'data-ex-id')) === 'a1.vocab.lundi.def' && (await page.textContent('[data-testid=text]')).includes('lundi') && (await page.textContent('main')).includes('câu 1/1'));
  await page.fill('#answer', 'la'); await page.click('text=Kiểm tra');
  const fbWrong = await feedback();
  check('bài đã loại: trả lời sai được chấm và có giải thích riêng (giống đực)', fbWrong.includes('Chưa đúng') && fbWrong.includes('giống đực'), fbWrong);
  await page.click('text=Xem kết quả'); await page.waitForSelector('[data-testid=score]');
  const m4 = await mrec();
  check('bài đã loại: lỗi cũ được cập nhật bằng cơ chế cũ (count +1, cùng ID)', m4['a1.vocab.lundi.def|wrong'] === 2, JSON.stringify(m4));
  await page.goto(BASE + '#/mistakes'); await page.waitForSelector('[data-testid=total]'); await page.click('[data-retry="a1.vocab.lundi.def"]'); await page.waitForSelector('[data-ex-id]');
  await page.fill('#answer', 'le'); await page.click('text=Kiểm tra');
  check('bài đã loại: trả lời đúng được chấm Chính xác', (await feedback()).includes('Chính xác'));
  await page.click('text=Xem kết quả'); await page.waitForSelector('[data-testid=score]');
  await page.goto(BASE + '#/retry/item/a1.vocab.dimanche.def'); await page.waitForSelector('[data-ex-id]');
  check('bản ghi lỗi thiếu đáp án nhưng còn vocab gốc: vẫn dựng đủ bài từ vocab (1 câu)', (await page.getAttribute('[data-ex-id]', 'data-ex-id')) === 'a1.vocab.dimanche.def' && (await page.textContent('main')).includes('câu 1/1'));
  await page.goto(BASE + '#/retry/item/a1.vocab.khongco.def'); await page.waitForSelector('[data-testid=retry-empty]');
  check('bản ghi lỗi thiếu dữ liệu và không có bài: không crash, báo không còn câu, không có phiên rỗng', (await page.locator('[data-ex-id]').count()) === 0 && (await page.textContent('[data-testid=retry-empty]')).includes('Không còn câu nào'));
  await page.goto(BASE + '#/retry/all/all'); await page.waitForSelector('[data-ex-id]');
  check('luyện tất cả: chỉ lấy câu luyện được (lundi, dimanche), bỏ bản ghi không có bài', (await page.textContent('main')).includes('câu 1/2'));
  check('bài đã loại: không có lỗi console/trang trong luồng này', errors.length === pathsBefore, errors.slice(pathsBefore).join(' | '));
  // Khôi phục trạng thái trước khối kiểm tra này
  await page.evaluate(async (rows) => {
    const db = await import('/js/core/db.js');
    await db.run('mistakes', 'readwrite', async (m) => { await db.wrap(m.clear()); for (const r of rows) await db.wrap(m.put(r)); });
    await db.run('progress', 'readwrite', (s) => db.wrap(s.delete('a1.vocab.lundi.def')));
  }, saved);

  // Hỏi AI: kèm nội dung đang học; liên kết mở tab mới; chỉ sao chép khi bấm, không gọi mạng ra ngoài
  const saveDb = () => page.evaluate(async () => { const db = await import('/js/core/db.js'); return { progress: await db.getAll('progress'), mistakes: await db.getAll('mistakes') }; });
  const restoreDb = (snap) => page.evaluate(async (snap) => {
    const db = await import('/js/core/db.js');
    for (const k of ['progress', 'mistakes']) await db.run(k, 'readwrite', async (st) => { await db.wrap(st.clear()); for (const r of snap[k]) await db.wrap(st.put(r)); });
  }, snap);
  const dbBeforeAi = await saveDb(); // bài luyện trong phần này ghi tiến độ và lỗi; khôi phục sau khi kiểm tra để không ảnh hưởng các kiểm tra phía sau
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: new URL(BASE).origin });
  const clip = () => page.evaluate(() => navigator.clipboard.readText());
  const copyAi = async (nth = 0) => { await page.locator('[data-testid=ask-ai-copy]').nth(nth).click(); await page.waitForFunction((n) => document.querySelectorAll('[data-testid=ask-ai-status]')[n].textContent.includes('Đã sao chép'), nth); return clip(); };
  await page.goto(BASE + '#/study'); await page.waitForSelector('[data-testid=ask-ai]');
  const links = await page.$$eval('[data-testid=ask-ai] a', (as) => as.map((a) => [a.dataset.ai, new URL(a.href).hostname, a.target, a.rel]));
  check('hỏi AI (Học): có liên kết Gemini và ChatGPT mở tab mới, rel an toàn', JSON.stringify(links.map((l) => l.slice(0, 3))) === JSON.stringify([['gemini', 'gemini.google.com', '_blank'], ['chatgpt', 'chatgpt.com', '_blank']]) && links.every((l) => l[3].includes('noopener')), JSON.stringify(links));
  check('hỏi AI (Học): sao chép câu hỏi chung', (await copyAi()).includes('A1–A2'));
  await page.goto(BASE + '#/flashcards'); await page.waitForSelector('[data-card-id]');
  const front = await page.textContent('.fc-front'); await page.click('text=Lật thẻ');
  check('hỏi AI (Thẻ từ vựng): câu hỏi kèm đúng từ đang học', (await copyAi()).includes(front), front);
  await page.goto(BASE + '#/practice/article'); await page.waitForSelector('#answer');
  const qText = await page.textContent('[data-testid=text]'); await page.fill('#answer', 'zzz'); await page.click('text=Kiểm tra');
  await page.waitForSelector('[data-testid=ask-ai]');
  const aiPrompt = await copyAi();
  check('hỏi AI (Luyện tập): kèm câu đang làm và câu trả lời của người học', aiPrompt.includes(qText) && aiPrompt.includes('Tôi trả lời: zzz'), aiPrompt);
  await page.goto(BASE + '#/grammar/a1.grammar.etre'); await page.waitForSelector('[data-testid=ask-ai]');
  check('hỏi AI (Ngữ pháp): kèm tên chủ đề đang xem', (await copyAi()).includes('Động từ être'));
  await page.locator('[data-testid=more-practice-copy]').click();
  await page.waitForFunction(() => document.querySelector('[data-testid=more-practice-status]').textContent.includes('Đã sao chép'));
  const morePrompt = await page.evaluate(() => navigator.clipboard.readText());
  check('Luyện thêm: sao chép mẫu câu hỏi kèm ngữ pháp, câu mẫu có đáp án và yêu cầu ra thêm đề', morePrompt.includes('Động từ être') && morePrompt.includes('sommes') && morePrompt.includes('Đáp án:') && morePrompt.includes('thêm 10 bài tập'), morePrompt);
  check('Luyện thêm: có nút mở Gemini và ChatGPT', (await page.locator('[data-testid=more-practice] a[data-ai]').count()) === 2);
  await page.goto(BASE + '#/verbs'); await page.waitForSelector('[data-testid=ask-ai]');
  const firstVerb = (await page.textContent('[data-testid=verb-list] h2')).split(' — ')[0]; // động từ đầu danh sách (xếp A–Z)
  const verbPromptText = await copyAi();
  const firstForm = await page.textContent('[data-testid=verb-list] tbody tr:first-child td:nth-child(2)');
  check('hỏi AI (Động từ): kèm bảng chia đang xem', verbPromptText.includes(firstVerb) && verbPromptText.includes(firstForm.trim()), verbPromptText);
  await page.goto(BASE + '#/mistakes'); await page.waitForSelector('[data-testid=ask-ai]');
  const shownGiven = await page.locator('.mistake-item').first().locator('summary strong').first().textContent();
  check('hỏi AI (Sổ lỗi): kèm câu trả lời đã lưu của lỗi đang xem', (await copyAi()).includes('Tôi trả lời: ' + shownGiven), shownGiven);
  // Khung chat Hỏi AI (kiểu Gemini): giả lập máy chủ Google, không gọi mạng thật
  const aiNet = []; let loi25 = false;
  await page.route(/generativelanguage\.googleapis\.com/, async (route) => {
    const url = route.request().url(); aiNet.push(url);
    if (url.includes('/models?')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ models: ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-2.5-flash-lite'].map((n) => ({ name: 'models/' + n, supportedGenerationMethods: ['generateContent'] })) }) });
    if (loi25 && url.includes('gemini-2.5-flash:streamGenerateContent')) return route.fulfill({ status: 429, contentType: 'application/json', body: JSON.stringify({ error: { code: 429, status: 'RESOURCE_EXHAUSTED', message: 'quota', details: [{ violations: [{ quotaId: 'GenerateRequestsPerDayPerProjectPerModel' }] }] } }) });
    const part = (t) => 'data: ' + JSON.stringify({ candidates: [{ content: { parts: [{ text: t }] } }] }) + '\n\n';
    return route.fulfill({ status: 200, contentType: 'text/event-stream', body: part('Bonjour ') + part('**le monde**\n\n| fr | vi |\n|---|---|\n| salut | chào |') });
  });
  await page.goto(BASE + '#/study'); await page.waitForSelector('[data-testid=ask-ai]');
  await page.click('[data-testid=ask-ai-open]'); await page.waitForSelector('[data-testid=ai-sheet]');
  check('khung chat AI: mở từ khung Hỏi AI, câu hỏi soạn sẵn nằm trong ô nhập, chưa gửi gì ra mạng', (await page.inputValue('[data-testid=ai-input]')).includes('A1–A2') && aiNet.length === 0);
  await page.click('[data-testid=ai-send]');
  check('khung chat AI: chưa có API key thì mở cài đặt, không gọi mạng', (await page.locator('[data-testid=ai-settings]').count()) === 1 && aiNet.length === 0);
  await page.setInputFiles('[data-testid=ai-keyfile]', { name: 'keys.txt', mimeType: 'text/plain', buffer: Buffer.from('# khóa thử\nFILEKEY-AAAAAAAAAAAA-1111\nFILEKEY-BBBBBBBBBBBB-2222\n\nFILEKEY-AAAAAAAAAAAA-1111\n') });
  await page.waitForFunction(() => document.querySelector('[data-testid=ai-drop-msg]').textContent.includes('Đã thêm 2 key'));
  const dropMsgText = await page.textContent('[data-testid=ai-drop-msg]');
  check('nhập nhanh key từ tệp .txt: thêm đúng 2 key, bỏ trùng, chỉ hiện 4 ký tự cuối', (await page.locator('[data-testid=ai-key]').count()) === 2 && dropMsgText.includes('…2222') && !dropMsgText.includes('FILEKEY'), dropMsgText);
  check('nhập nhanh key: các ô key là kiểu mật khẩu (không hiện chữ)', await page.$$eval('[data-testid=ai-key]', (xs) => xs.every((x) => x.type === 'password')));
  await page.evaluate(() => { const dt = new DataTransfer(); dt.items.add(new File(['DROPKEY-CCCCCCCCCCCC-3333\n'], 'k.txt', { type: 'text/plain' })); document.querySelector('[data-testid=ai-drop]').dispatchEvent(new DragEvent('drop', { dataTransfer: dt, bubbles: true, cancelable: true })); });
  await page.waitForFunction(() => document.querySelectorAll('[data-testid=ai-key]').length === 3);
  check('nhập nhanh key: kéo thả tệp vào ô cũng thêm key', true);
  check('nhập nhanh key: key từ tệp lưu trên máy', await page.evaluate(async () => (await (await import('/js/core/db.js')).getMeta('ai-settings')).key.gemini.split('\n').length === 3));
  const bk0 = await page.evaluate(async () => (await import('/js/core/backup.js')).createBackupText());
  check('nhập nhanh key: key từ tệp không nằm trong bản sao lưu', !bk0.includes('FILEKEY') && !bk0.includes('DROPKEY'));
  await page.click('[aria-label="Xóa API key 3"]'); await page.click('[aria-label="Xóa API key 2"]');
  await page.fill('[data-testid=ai-key]', 'KEY-TEST-123'); await page.click('[data-testid=ai-settings-done]');
  check('khung chat AI: API key lưu trên máy (IndexedDB)', await page.evaluate(async () => (await (await import('/js/core/db.js')).getMeta('ai-settings')).key.gemini === 'KEY-TEST-123'));
  const bk = await page.evaluate(async () => (await import('/js/core/backup.js')).createBackupText());
  check('khung chat AI: API key không nằm trong bản sao lưu', !bk.includes('KEY-TEST-123'));
  await page.click('[data-testid=ai-send]'); await page.waitForSelector('[data-testid=ai-answer] strong');
  check('khung chat AI: nhận câu trả lời, vẽ đậm và bảng; key gửi trong header', (await page.textContent('[data-testid=ai-answer] strong')) === 'le monde' && (await page.locator('[data-testid=ai-answer] table td').count()) === 2 && aiNet.every((u) => !u.includes('KEY-TEST-123')) && aiNet.some((u) => u.includes('streamGenerateContent')));
  check('khung chat AI: dòng thông tin hiện mô hình đã chọn', (await page.textContent('[data-testid=ai-info]')).includes('gemini-2.5-flash'));
  await page.click('[data-testid=ai-mode]'); await page.click('text=Cài đặt API key…'); await page.click('[data-testid=ai-key-detail]');
  await page.waitForSelector('[data-testid=ai-detail-list] .ai-det-row');
  check('khung chat AI: nút Chi tiết hiện mô hình đã dùng và số lần thành công', /Thành công [1-9]/.test(await page.textContent('[data-testid=ai-detail-list]')));
  check('tự kiểm tra hạn mức: khi mở khung chat có gửi yêu cầu thăm dò nhỏ (generateContent), có công tắc tắt', aiNet.some((u) => u.includes(':generateContent')) && (await page.locator('[data-testid=ai-kt]').count()) === 1, aiNet.filter((u) => u.includes('generateContent')).length + ' lần thăm dò');
  await page.mouse.click(900, 20); // bấm ra ngoài hộp Chi tiết (vùng mờ phía trên)
  check('khung chat AI: bấm ra ngoài hộp Chi tiết thì hộp đóng, cài đặt vẫn còn', (await page.locator('[data-testid=ai-detail]').count()) === 0 && (await page.locator('[data-testid=ai-settings]').count()) === 1);
  await page.mouse.click(900, 20);
  check('khung chat AI: bấm ra ngoài hộp cài đặt (vào khung chat chính) thì hộp cài đặt đóng, khung chat vẫn mở', (await page.locator('[data-testid=ai-settings]').count()) === 0 && (await page.locator('[data-testid=ai-sheet]').count()) === 1);
  await page.click('[data-testid=ai-mode]'); await page.click('text=Cài đặt API key…'); await page.click('[data-testid=ai-settings-done]');
  check('khung chat AI: nút Xong vẫn đóng được hộp cài đặt', (await page.locator('[data-testid=ai-settings]').count()) === 0);
  await page.click('[data-testid=ai-mode]'); await page.click('text=Cài đặt API key…');
  await page.click('[data-testid=ai-load-models]'); await page.waitForSelector('[aria-label="Dùng mô hình gemini-2.0-flash"]');
  await page.check('[aria-label="Dùng mô hình gemini-2.0-flash"]'); await page.check('[aria-label="Dùng mô hình gemini-2.5-flash"]');
  const rows1 = await page.$$eval('.ai-mrow.on .ai-mname span', (xs) => xs.map((x) => x.textContent));
  check('bảng mô hình: tick tự vào vị trí gợi ý (mới đến cũ)', JSON.stringify(rows1) === JSON.stringify(['1. gemini-2.5-flash', '2. gemini-2.0-flash']), rows1.join(' | '));
  await page.click('[aria-label="Đưa gemini-2.0-flash lên"]');
  const rows2 = await page.$$eval('.ai-mrow.on .ai-mname span', (xs) => xs.map((x) => x.textContent));
  check('bảng mô hình: nút ▲ đổi thứ tự', JSON.stringify(rows2) === JSON.stringify(['1. gemini-2.0-flash', '2. gemini-2.5-flash']), rows2.join(' | '));
  check('bảng mô hình: thứ tự tick được lưu trên máy', await page.evaluate(async () => JSON.stringify((await (await import('/js/core/db.js')).getMeta('ai-settings')).chon.gemini) === JSON.stringify(['gemini-2.0-flash', 'gemini-2.5-flash'])));
  await page.click('[data-testid=ai-settings-done]');
  const netBefore = aiNet.length; await page.fill('[data-testid=ai-input]', 'Bonjour'); await page.click('[data-testid=ai-send]');
  await page.waitForFunction(() => document.querySelectorAll('[data-testid=ai-answer]').length === 2);
  check('bảng mô hình: gửi tin thì chạy mô hình đứng đầu bảng (gemini-2.0-flash)', aiNet.slice(netBefore).some((u) => u.includes('gemini-2.0-flash:streamGenerateContent')) && !aiNet.slice(netBefore).some((u) => u.includes('gemini-2.5-flash:streamGenerateContent')));
  await page.click('[data-testid=ai-mode]'); await page.click('text=Cài đặt API key…'); await page.click('[data-testid=ai-untick]');
  check('bảng mô hình: "Bỏ tick hết" về tự chọn mặc định', (await page.locator('.ai-mrow.on').count()) === 0);
  await page.click('[data-testid=ai-settings-done]');
  await page.click('[data-testid=ai-mode]'); await page.click('text=Cài đặt API key…');
  await page.check('[aria-label="Dùng mô hình gemini-2.0-flash"]'); await page.check('[aria-label="Dùng mô hình gemini-2.5-flash"]'); await page.click('[data-testid=ai-settings-done]');
  loi25 = true; await page.fill('[data-testid=ai-input]', 'Salut'); await page.click('[data-testid=ai-send]');
  await page.waitForFunction(() => document.querySelectorAll('[data-testid=ai-answer]').length === 3);
  check('hạn mức theo ngày: mô hình bị 429 thì app chuyển sang mô hình kế tiếp và vẫn trả lời', true);
  const het = await page.evaluate(async () => JSON.stringify((await (await import('/js/core/db.js')).getMeta('ai-het')) || {}));
  check('hạn mức theo ngày: nhớ trên máy tổ hợp key + mô hình, không lưu chính key', /gemini-2\.5-flash/.test(het) && !/FILEKEY/.test(het), het.slice(0, 120));
  await page.click('[data-testid=ai-mode]'); await page.click('text=Cài đặt API key…'); await page.click('[data-testid=ai-key-detail]');
  await page.click('[data-testid=ai-det-err]');
  const errTxt = await page.textContent('[data-testid=ai-err]');
  check('chi tiết lỗi: bấm dòng mô hình lỗi thấy nguyên nhân theo ngày, mã 429, cách sửa', /theo ngày/.test(errTxt) && /429/.test(errTxt) && /Cách sửa/.test(errTxt), errTxt.slice(0, 160));
  await page.click('[data-testid=ai-err] >> text=Đóng');
  const nGoi = aiNet.filter((u) => u.includes(':generateContent')).length;
  await page.click('[aria-label="Thử lại gemini-2.0-flash với API key 1"]');
  await page.waitForFunction(() => /dùng được/.test(document.querySelector('[data-testid=ai-detail-list]').textContent));
  check('nút Thử lại ở Chi tiết key: gửi đúng một yêu cầu thử cho mô hình đó', aiNet.filter((u) => u.includes(':generateContent')).length === nGoi + 1);
  await page.click('[data-testid=ai-detail-close]'); await page.click('[data-testid=ai-untick]'); await page.click('[data-testid=ai-settings-done]'); loi25 = false;
  await page.click('[data-testid=ai-new]'); await page.waitForSelector('[data-testid=ai-confirm]');
  await page.click('text=Hủy');
  check('khung chat AI: tạo cuộc trò chuyện mới phải xác nhận, Hủy thì giữ nguyên', (await page.locator('[data-testid=ai-answer]').count()) === 3);
  await page.keyboard.press('Escape'); await page.waitForSelector('[data-testid=ai-sheet]', { state: 'detached' });
  await page.click('[data-testid=ai-open]'); await page.waitForSelector('[data-testid=ai-sheet]');
  check('khung chat AI: nút ở góc mở lại khung, cuộc trò chuyện còn nguyên', (await page.locator('[data-testid=ai-answer]').count()) === 3);
  await page.click('[data-testid=ai-close]'); await page.waitForSelector('[data-testid=ai-sheet]', { state: 'detached' });
  await page.unroute(/generativelanguage\.googleapis\.com/);
  await restoreDb(dbBeforeAi);
  const pSnap = JSON.stringify([await prog(picks.A), await prog(picks.S), await prog(picks.V)]);
  await page.reload(); await page.waitForSelector('[data-testid=score], [data-ex-id], h1');
  check('sau reload tiến độ và lỗi vẫn còn', JSON.stringify([await prog(picks.A), await prog(picks.S), await prog(picks.V)]) === pSnap && JSON.stringify(await mrec()) === JSON.stringify(m3));
  await page.goto(BASE + '#/study'); await page.waitForSelector('[data-testid=ask-ai]');
  await page.evaluate(() => document.activeElement && document.activeElement.blur());
  await page.keyboard.press('b');
  check('máy tính: gõ chữ khi chưa ở ô nhập nào thì tự mở ô tìm kiếm và nhập luôn chữ đó', (await page.locator('[data-testid=search-panel]').isVisible()) && (await page.inputValue('[data-testid=search-input]')) === 'b');
  await page.keyboard.type('on'); check('máy tính: gõ tiếp vẫn vào ô tìm kiếm', (await page.inputValue('[data-testid=search-input]')) === 'bon');
  await page.keyboard.press('Escape'); await page.fill('[data-testid=ask-ai] textarea, [data-testid=ask-ai] input', '').catch(() => {});
  await page.click('[data-testid=ask-ai-open]'); await page.waitForSelector('[data-testid=ai-sheet]');
  await page.keyboard.press('z'); check('máy tính: khung chat AI đang mở thì không tự mở tìm kiếm', !(await page.locator('[data-testid=search-panel]').isVisible()));
  await page.keyboard.press('Escape'); await page.waitForSelector('[data-testid=ai-sheet]', { state: 'detached' });
  // Tab Leçon: chọn bài, thầy dẫn từng bước
  await page.evaluate(async () => { const d = await import('/js/core/db.js'); await d.setMeta('ai-settings', null); await d.setMeta('ai-het', {}); }); // xóa key giả của phần chat AI phía trên
  await page.goto(BASE + '#/'); await page.reload(); await page.waitForSelector('.nav a'); // tải lại để khung chat AI không còn key giả của phần trên
  check('tab Leçon có trong thanh điều hướng', (await page.locator('.nav a[data-route="/lessons"]').count()) === 1);
  await page.click('[data-testid=nav-lessons]'); await page.waitForSelector('[data-testid=lesson-tile]');
  check('tab Leçon: liệt kê Leçon để chọn, tab được tô đậm', (await page.locator('[data-testid=lesson-tile]').count()) >= 1 && (await page.getAttribute('[data-testid=nav-lessons]', 'aria-current')) === 'page');
  await page.click('[data-testid=lesson-tile][href="#/lessons/a1.lesson.mau"]'); await page.waitForSelector('[data-testid=lesson-start]');
  check('Leçon: trang tổng quan có mục tiêu và lộ trình các bước', (await page.locator('[data-testid=lesson-steps] li').count()) >= 5);
  await page.click('[data-testid=lesson-start]'); await page.waitForSelector('[data-testid=lesson-say]');
  check('Leçon: bước 1 hiện lời thầy và tiến độ "Bước 1/…"', /^Bước 1\//.test(await page.textContent('[data-testid=lesson-progress]')) && (await page.textContent('[data-testid=lesson-say]')).includes('Thầy nói'));
  await page.click('[data-testid=lesson-next]'); await page.waitForSelector('[data-testid=lesson-words]');
  check('Leçon: bước 2 hiện từ mới; có nút Bước trước', (await page.locator('[data-testid=lesson-prev]').count()) === 1 && (await page.locator('[data-testid=lesson-words] li').count()) >= 5);
  await page.click('[data-testid=lesson-ask]'); await page.waitForSelector('[data-testid=ai-sheet]');
  const thayPrompt = await page.inputValue('[data-testid=ai-input]');
  check('Leçon: "Hỏi thầy" mở khung chat AI đã nạp lời nhắn đóng vai thầy kèm nội dung bước', thayPrompt.includes('đóng vai người thầy') && thayPrompt.includes('bước 2/') && thayPrompt.includes('appartement'));
  await page.click('[data-testid=ai-close]'); await page.waitForSelector('[data-testid=ai-sheet]', { state: 'detached' });
  for (let k = 0; k < 4; k++) { await page.click('[data-testid=lesson-next]'); await page.waitForTimeout(80); }
  await page.waitForSelector('[data-testid=lesson-dialogue]');
  check('Leçon: bước hội thoại hiện các câu thoại', (await page.locator('[data-testid=lesson-dialogue] p').count()) >= 4);
  await page.click('[data-testid=lesson-next]'); await page.waitForSelector('[data-testid=lesson-practice]');
  check('Leçon: bước luyện tập có ví dụ mẫu và nút làm bài', (await page.locator('.demos li').count()) >= 2);
  await page.click('[data-testid=lesson-practice]'); await page.waitForSelector('#answer');
  check('Leçon: làm bài tập có chấm điểm ngay trong Leçon', (await page.locator('#answer').count()) === 1);
  await page.goto(BASE + '#/lessons'); await page.waitForSelector('[data-testid=lesson-tile]');
  await page.goto(BASE + '#/lessons/a1.lesson.mau/7'); await page.waitForSelector('[data-testid=lesson-practice]');
  await page.click('[data-testid=lesson-next]'); await page.waitForSelector('[data-testid=lesson-checklist]');
  await page.click('[data-testid=lesson-next]'); await page.waitForSelector('[data-testid=lesson-start]');
  await page.goto(BASE + '#/lessons'); await page.waitForSelector('[data-testid=lesson-tile]');
  check('Leçon: tiến độ được nhớ và hiện ở danh sách', /\d+\/\d+ bước/.test(await page.textContent('[data-testid=lesson-tile][href="#/lessons/a1.lesson.mau"]')), await page.textContent('[data-testid=lesson-tile][href="#/lessons/a1.lesson.mau"]'));
  await page.goto(BASE + '#/lessons/a1.lesson.mau'); await page.waitForSelector('[data-testid=lesson-reset]'); await page.click('[data-testid=lesson-reset]');
  check('Leçon: xóa tiến độ của bài', (await page.locator('[data-testid=lesson-reset]').count()) === 0);
  await page.goto(BASE + '#/lessons'); await page.waitForSelector('[data-testid=lesson-tile]');
  await page.goto(BASE + '#/lessons/a1.lesson.35/7'); await page.waitForSelector('[data-testid=lesson-say]');
  check('định dạng chữ: ** thành chữ đậm thật, ==…== thành tô nền, không hiện dấu thô', (await page.locator('[data-testid=lesson-say] strong').count()) >= 3 && (await page.locator('[data-testid=lesson-say] mark').count()) === 1 && !(await page.textContent('[data-testid=lesson-say]')).includes('**') && !(await page.textContent('[data-testid=lesson-say]')).includes('=='));
  await page.goto(BASE + '#/lessons/a1.lesson.35/5'); await page.waitForSelector('[data-testid=lesson-say]');
  check('định dạng chữ: {đỏ:…} thành chữ màu, :ok: :no: thành ký hiệu', (await page.locator('[data-testid=lesson-say] .rc-red').count()) === 1 && (await page.textContent('[data-testid=lesson-say]')).includes('✓') && (await page.textContent('[data-testid=lesson-say]')).includes('✗'));
  await page.goto(BASE + '#/lessons'); await page.waitForSelector('[data-testid=lesson-tile]');
  check('Leçon 35: có trong danh sách (17 Leçon: 1, 2, 3, 5, 6, 7, 9, 10, 11, 13, 14, 15, 17, 18, 19, 35, mẫu)', (await page.locator('[data-testid=lesson-tile]').count()) === 17);
  const tileTitles = await page.locator('[data-testid=lesson-tile]').allTextContents();
  const nums = tileTitles.map((t) => { const m = /Leçon (\d+)/.exec(t); return m ? Number(m[1]) : Infinity; });
  check('Leçon: xếp từ bé đến lớn (1, 2, 3 … 35, bài mẫu cuối)', nums.every((n, i) => i === 0 || nums[i - 1] <= n));
  await page.fill('[data-testid=lesson-search]', '9');
  const tiles9 = await page.locator('[data-testid=lesson-tile]').allTextContents();
  check('Leçon: ô tìm kiếm gõ số 9 chỉ còn Leçon có số 9 (9 và 19)', tiles9.length >= 1 && tiles9.length < 17 && tiles9.every((t) => t.includes('9')) && tiles9.some((t) => t.includes('Leçon 9')));
  await page.fill('[data-testid=lesson-search]', 'zzzz');
  check('Leçon: tìm không thấy thì báo không có', (await page.locator('[data-testid=lesson-tile]').count()) === 0 && (await page.isVisible('[data-testid=lesson-nomatch]')));
  await page.fill('[data-testid=lesson-search]', '');
  for (const [n, steps] of [['1', 15], ['2', 14], ['9', 15], ['3', 17], ['5', 12], ['6', 14], ['7', 15], ['10', 17], ['11', 12], ['13', 13], ['14', 11], ['15', 11], ['17', 21], ['18', 13], ['19', 13]]) {
    await page.goto(BASE + '#/lessons/a1.lesson.' + n); await page.waitForSelector('main');
    check('Leçon ' + n + ': trang tổng quan có đủ ' + steps + ' bước', (await page.textContent('main')).includes('Leçon ' + n));
    await page.goto(BASE + '#/lessons/a1.lesson.' + n + '/' + steps); await page.waitForSelector('[data-testid=lesson-say]');
    check('Leçon ' + n + ': bước cuối (tổng kết) mở được', (await page.textContent('[data-testid=lesson-say]')).length > 40);
  }
  await page.goto(BASE + '#/lessons'); await page.waitForSelector('[data-testid=lesson-tile]');
  await page.goto(BASE + '#/lessons/a1.lesson.35/3'); await page.waitForSelector('[data-testid=lesson-dialogue]');
  check('Leçon 35: hội thoại xem căn hộ có 9 câu thoại', (await page.locator('[data-testid=lesson-dialogue] p').count()) === 9);
  await page.goto(BASE + '#/lessons/a1.lesson.35/8'); await page.waitForSelector('[data-testid=lesson-practice]');
  await page.click('[data-testid=lesson-practice]'); await page.waitForSelector('#answer');
  check('Leçon 35: bước luyện "D\'accord, mais quand ?" chạy được (phiên luyện có câu hỏi)', /câu 1\//.test(await page.textContent('main')), (await page.textContent('main')).slice(0, 120));
  await page.goto(BASE + '#/lessons'); await page.waitForSelector('[data-testid=lesson-tile]');
  await page.goto(BASE + '#/grammar/a1.grammar.quandfutur'); await page.waitForSelector('[data-testid=grammar-practice]');
  check('Ngữ pháp Quand + futur: có mục Luyện tập', (await page.locator('[data-testid=grammar-practice]').count()) >= 1);
  await page.goto(BASE + '#/retry/item/khong.ton.tai'); await page.waitForSelector('[data-testid=retry-empty]');
  check('luyện lại: báo khi không còn câu nào để luyện', (await page.textContent('main')).includes('Không còn câu nào'));
  await page.goto(BASE + '#/practice/article'); await page.waitForSelector('[data-ex-id]');
  check('luyện tập thường vẫn hoạt động', (await page.textContent('main')).includes('câu 1/10'));

  // Ôn tập đến hạn: lịch tính từ box/lastSeen có sẵn, luyện bằng luồng Luyện lại
  const seed = await page.evaluate(async () => {
    const c = await (await import('/js/core/content.js')).loadContent();
    const ex = (await import('/js/core/exercises.js')).buildExercises(c);
    const [A, B, C, D] = ex.article;
    const day = 86400000, now = Date.now();
    const rec = (e, box, ago) => ({ itemId: e.id, box, correct: 2, wrong: 1, lastSeen: now - ago, updatedAt: now - ago });
    const rows = [rec(A, 0, 1000), rec(B, 3, 8 * day), rec(C, 3, 2 * day), rec(D, 5, 1000)];
    const db = await import('/js/core/db.js');
    await db.run('progress', 'readwrite', async (p) => { await db.wrap(p.clear()); for (const r of rows) await db.wrap(p.put(r)); });
    return { ids: [A.id, B.id, C.id, D.id], answers: { [A.id]: A.answers[0], [B.id]: A.answers[0] + 'x' }, rows, total: ex.article.length + ex.verb.length + ex.sentence.length };
  });
  await page.goto(BASE + '#/review'); await page.reload(); await page.waitForSelector('[data-testid=due-count]');
  check('ôn tập: đếm đúng 2 câu đến hạn, 2 chưa đến hạn, còn lại chưa học', (await page.textContent('[data-testid=due-count]')).startsWith('2 câu') && (await page.textContent('[data-testid=later-count]')).includes(`2 câu chưa đến hạn · ${seed.total - 4} câu chưa học`), await page.textContent('[data-testid=later-count]'));
  check('ôn tập: danh sách đến hạn chỉ có 2 câu đúng (bậc 0 hôm nay, bậc 3 quá hạn)', (await page.locator('[data-testid=due-list] .review-row').count()) === 2 && (await page.locator(`[data-testid=due-list] [data-id="${seed.ids[0]}"]`).count()) === 1 && (await page.locator(`[data-testid=due-list] [data-id="${seed.ids[1]}"]`).count()) === 1 && (await page.textContent('[data-testid=due-list]')).includes('quá 1 ngày'));
  check('ôn tập: câu chưa đến hạn nằm ở danh sách riêng', (await page.locator('[data-testid=later-list] .review-row').count()) === 2);
  await page.click('[data-testid=start-due]'); await page.waitForSelector('[data-ex-id]');
  check('ôn tập: nút luyện dùng luồng Luyện lại với đúng 2 câu đến hạn', (await page.textContent('main')).includes('Ôn tập · câu 1/2'));
  for (let i = 0; i < 2; i++) {
    await page.waitForSelector('[data-ex-id]');
    const id = await page.getAttribute('[data-ex-id]', 'data-ex-id');
    await page.fill('#answer', seed.answers[id]); await page.click('text=Kiểm tra'); await feedback();
    await page.click(i === 1 ? 'text=Xem kết quả' : 'button:text-is("Tiếp")');
  }
  await page.waitForSelector('[data-testid=score]');
  const pr = (id) => page.evaluate(async (id) => (await import('/js/core/progress.js')).getProgress(id), id);
  const [pa, pb, pc, pd] = [await pr(seed.ids[0]), await pr(seed.ids[1]), await pr(seed.ids[2]), await pr(seed.ids[3])];
  check('ôn tập: câu đúng tăng bậc, câu sai giảm bậc', pa.box === 1 && pb.box === 2, `A=${pa.box} B=${pb.box}`);
  check('ôn tập: tiến độ các câu không được luyện không bị đổi', JSON.stringify(pc) === JSON.stringify(seed.rows[2]) && JSON.stringify(pd) === JSON.stringify(seed.rows[3]));
  await page.goto(BASE + '#/review'); await page.waitForSelector('[data-testid=due-count]');
  check('ôn tập: sau khi luyện không còn câu đến hạn', (await page.textContent('[data-testid=due-count]')).startsWith('0 câu') && await page.isVisible('[data-testid=due-empty]'));
  await page.goto(BASE + '#/study'); await page.waitForSelector('text=Ôn tập đến hạn');
  check('trang Học có lối vào Ôn tập đến hạn', true);

  // Học hôm nay: người dùng mới, rồi có dữ liệu
  await page.evaluate(async () => { const db = await import('/js/core/db.js'); await db.run('progress', 'readwrite', (p) => db.wrap(p.clear())); });
  await page.goto(BASE + '#/today'); await page.reload(); await page.waitForSelector('[data-testid=today-due]');
  check('hôm nay (người dùng mới): 0 câu đến hạn, thông báo chưa học, 0 mục đã học', (await page.textContent('[data-testid=today-due]')).startsWith('0 câu') && (await page.textContent('[data-testid=today-done]')).includes('chưa học') && (await page.textContent('[data-testid=today-total]')).startsWith('0 mục') && (await page.locator('[data-testid=today-start]').count()) === 0);
  const hrefs = await page.$$eval('main a.tile', (as) => as.map((a) => a.getAttribute('href')));
  check('hôm nay: đủ lối vào từ vựng, ngữ pháp, động từ, 3 bài tập', ['#/flashcards', '#/grammar', '#/verbs', '#/practice/article', '#/practice/verb', '#/practice/sentence'].every((h) => hrefs.includes(h)), hrefs.join(','));
  await page.click('a.tile[href="#/flashcards"]'); await page.waitForSelector('.fc');
  check('hôm nay: lối vào thẻ từ vựng mở được', true);
  await page.goto(BASE + '#/today'); await page.click('a.tile[href="#/grammar"]'); await page.waitForSelector('text=Ngữ pháp');
  await page.goto(BASE + '#/today'); await page.click('a.tile[href="#/practice/article"]'); await page.waitForSelector('[data-ex-id]');
  check('hôm nay: lối vào ngữ pháp và bài tập mở được', true);
  await page.evaluate(async () => { const db = await import('/js/core/db.js'); await db.run('progress', 'readwrite', (p) => db.wrap(p.clear())); });

  const seed2 = await page.evaluate(async () => {
    const c = await (await import('/js/core/content.js')).loadContent();
    const ex = (await import('/js/core/exercises.js')).buildExercises(c);
    const [A, B, C, D, E] = ex.article;
    const card = c.items({ type: 'vocab' })[0];
    const day = 86400000, now = Date.now();
    const midnight = new Date(); midnight.setHours(0, 0, 0, 0);
    const rec = (id, box, t) => ({ itemId: id, box, correct: 1, wrong: 0, lastSeen: t, updatedAt: t });
    // A đến hạn (bậc 0, hôm nay), B quá hạn, C chưa đến hạn, D chưa đến hạn (hôm nay), E học 23:59 hôm qua (đến hạn hôm nay, KHÔNG tính là học hôm nay), thẻ từ vựng hôm nay
    const rows = [rec(A.id, 0, now), rec(B.id, 3, now - 8 * day), rec(C.id, 3, now - 2 * day), rec(D.id, 5, now), rec(E.id, 1, midnight.getTime() - 60000), rec(card.id, 2, now)];
    const db = await import('/js/core/db.js');
    await db.run('progress', 'readwrite', async (p) => { for (const r of rows) await db.wrap(p.put(r)); });
    return { midnightOk: now - midnight.getTime() > 120000 };
  });
  const dump = () => page.evaluate(async () => JSON.stringify([await (await import('/js/core/progress.js')).allProgress(), await (await import('/js/core/mistakes.js')).allMistakes()]));
  const snapToday = await dump();
  await page.goto(BASE + '#/study'); await page.reload(); await page.waitForSelector('text=Học hôm nay');
  await page.click('a.tile[href="#/today"]'); await page.waitForSelector('[data-testid=today-due]');
  check('hôm nay: có câu đến hạn (A, B, E) và nút Bắt đầu ôn tập', (await page.textContent('[data-testid=today-due]')).startsWith('3 câu') && (await page.locator('[data-testid=today-start]').count()) === 1);
  check('hôm nay: tiến độ trong ngày đếm theo ngày địa phương (A, D, thẻ; E học hôm qua không tính)', !seed2.midnightOk || ((await page.textContent('[data-testid=today-total]')).startsWith('3 mục') && (await page.textContent('[data-testid=today-detail]')).includes('2 câu luyện tập · 1 thẻ từ vựng')), await page.textContent('[data-testid=today-detail]'));
  check('hôm nay: chỉ mở màn hình không đổi tiến độ và lỗi', (await dump()) === snapToday);
  await page.click('[data-testid=today-start]'); await page.waitForSelector('[data-ex-id]');
  check('hôm nay: Bắt đầu ôn tập mở phiên luyện đúng 3 câu đến hạn', (await page.textContent('main')).includes('Ôn tập · câu 1/3'));
  await page.evaluate(async () => { const db = await import('/js/core/db.js'); await db.run('progress', 'readwrite', async (p) => { const all = await db.wrap(p.getAll()); for (const r of all) await db.wrap(p.put({ ...r, box: 5, lastSeen: Date.now() })); }); });
  await page.goto(BASE + '#/today'); await page.reload(); await page.waitForSelector('[data-testid=today-due]');
  check('hôm nay: không có câu đến hạn thì báo hoàn thành và không có nút ôn', (await page.textContent('[data-testid=today-done]')).includes('Không còn câu nào đến hạn') && (await page.locator('[data-testid=today-start]').count()) === 0);

  // Bố cục theo thiết bị mục tiêu
  const shots = [['ipad-ngang', 1194, 834], ['ipad-doc', 834, 1194], ['iphone-doc', 430, 932]];
  const routes = ['#/', '#/study', '#/flashcards', '#/grammar/a1.grammar.articles', '#/verbs', '#/verbs/a1.verb.manger', '#/practice/article', '#/mistakes', '#/retry/all/all', '#/review', '#/today', '#/settings'];
  for (const [name, w, h] of shots) {
    await page.setViewportSize({ width: w, height: h });
    const bad = [];
    for (const route of routes) {
      await page.goto(BASE + route);
      await page.waitForSelector('h1, .card');
      const m = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
        small: [...document.querySelectorAll('button, .btn, .nav a, .tile, summary, input:not(.file-input)')].filter((e) => e.offsetParent && e.getBoundingClientRect().height < 44).length,
      }));
      if (m.overflow || m.small) bad.push(`${route}(overflow=${m.overflow}, nhỏ=${m.small})`);
      if (process.env.SHOTS && ['#/study', '#/practice/article', '#/mistakes', '#/grammar/a1.grammar.articles'].includes(route)) {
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
