import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sapMoi, chenTheoGoiY, chonOf, lamMoiDs, tomTatDs, parseKeyFile, extractKeys, waitFor, maskKey, ghi, NCC, newState, keysOf, savedFields, applySaved, readSSE, rankModels, thinkingConfig, askAll, kiemTraHanMuc, tomTatKiemTra, thuMot, giaiThichLoi, msDenNuaDemPT, thoiGian, bamKey, callOnce, classify, systemPrompt } from '../app/js/core/ai-chat.js';

const enc = new TextEncoder();
const sse = (...objs) => new Response(new ReadableStream({ start(c) { for (const o of objs) c.enqueue(enc.encode('data: ' + JSON.stringify(o) + '\n\n')); c.close(); } }), { status: 200 });
const gem = (t) => ({ candidates: [{ content: { parts: [{ text: t }] } }] });
const err = (status, body = {}) => new Response(JSON.stringify(body), { status });
const MODELS = { models: [
  { name: 'models/gemini-2.5-flash', supportedGenerationMethods: ['generateContent'] },
  { name: 'models/gemini-2.5-flash-lite', supportedGenerationMethods: ['generateContent'] },
  { name: 'models/gemini-2.0-flash', supportedGenerationMethods: ['generateContent'] },
  { name: 'models/embedding-001', supportedGenerationMethods: ['embedContent'] },
] };
const ok = (j) => new Response(JSON.stringify(j), { status: 200 });

test('nhà cung cấp: Gemini và ChatGPT; nhiều key mỗi dòng một key', () => {
  assert.deepEqual(Object.keys(NCC), ['gemini', 'openai']);
  const a = newState(); a.key.gemini = ' k1 \n\nk2\n';
  assert.deepEqual(keysOf(a), ['k1', 'k2']);
  assert.deepEqual(keysOf(a, 'openai'), []);
});

test('lưu cài đặt: chỉ nhà cung cấp, key, mô hình; không lưu tin nhắn; nạp bỏ qua dữ liệu lạ', () => {
  const a = newState(); a.key.gemini = 'k'; a.msgs.push({ role: 'user', text: 'x' }); a.tay.gemini = true; a.model.gemini = 'm';
  const s = savedFields(a);
  assert.deepEqual(Object.keys(s).sort(), ['chon', 'key', 'kt', 'model', 'muc', 'ncc', 'tay']);
  const b = applySaved(newState(), JSON.parse(JSON.stringify(s)));
  assert.equal(b.key.gemini, 'k'); assert.equal(b.tay.gemini, true); assert.equal(b.msgs.length, 0);
  assert.equal(applySaved(newState(), { ncc: 'khác', key: 5 }).ncc, 'gemini');
  assert.doesNotThrow(() => applySaved(newState(), null));
});

test('lời nhắc hệ thống: gia sư tiếng Pháp, trả lời tiếng Việt, có ngày giờ', () => {
  const p = systemPrompt(new Date('2026-12-05T08:00:00Z'));
  assert.match(p, /tiếng Pháp/); assert.match(p, /tiếng Việt/); assert.match(p, /2026/);
});

test('đọc luồng SSE: nhiều dòng, dòng cuối không có xuống dòng, bỏ [DONE]', async () => {
  const got = [];
  const res = new Response(new ReadableStream({ start(c) { c.enqueue(enc.encode('data: {"a":1}\n\ndata: {"a":')); c.enqueue(enc.encode('2}\r\n\ndata: [DONE]\n\ndata: {"a":3}')); c.close(); } }));
  await readSSE(res, (j) => got.push(j.a));
  assert.deepEqual(got, [1, 2, 3]);
});

test('xếp hạng mô hình: Flash mới nhất trước, Flash-Lite sau, bỏ bản preview, đẩy xuống cuối mô hình hay lỗi', () => {
  const ids = ['gemini-2.0-flash', 'gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-3-flash-preview', 'gemini-2.5-pro', 'gemini-2.5-flash-image'];
  assert.deepEqual(rankModels('gemini', ids), ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-2.5-flash-lite']);
  assert.deepEqual(rankModels('gemini', ids, { loiDem: { 'gemini|gemini-2.5-flash': 2 } }), ['gemini-2.0-flash', 'gemini-2.5-flash-lite', 'gemini-2.5-flash']);
  assert.deepEqual(rankModels('openai', ['gpt-4o', 'gpt-4o-mini', 'gpt-4.1-nano', 'text-embedding']), ['gpt-4o-mini', 'gpt-4.1-nano', 'gpt-4o']);
  assert.equal(thinkingConfig('gemini-2.5-flash').thinkingBudget, 0);
  assert.equal(thinkingConfig('gemini-2.5-flash-lite'), null);
  assert.equal(thinkingConfig('gpt-4o'), null);
});

test('phân loại lỗi', () => {
  assert.equal(classify({ status: 429 }), 'het'); assert.equal(classify({ keyLoi: true }), 'key');
  assert.equal(classify({ status: 503 }), 'tai'); assert.equal(classify({ status: 404 }), 'model'); assert.equal(classify({ status: 400 }), 'khac');
});

test('Gemini: gọi mô hình tự chọn, nhận chữ theo từng đoạn, key gửi trong header (không nằm trên địa chỉ)', async () => {
  const calls = [];
  const fetch = async (url, init) => {
    calls.push({ url, init });
    if (url.includes('/models?')) return ok(MODELS);
    return sse(gem('Bon'), gem('jour'));
  };
  const a = newState(); a.key.gemini = 'KEY1';
  const chunks = [];
  const out = await askAll(a, [{ role: 'user', text: 'Salut' }], (t) => chunks.push(t), { fetch });
  assert.equal(out, 'Bonjour'); assert.deepEqual(chunks, ['Bon', 'jour']);
  const gen = calls.find((c) => c.url.includes('streamGenerateContent'));
  assert.ok(gen.url.includes('gemini-2.5-flash:')); // bản Flash mới nhất được thử đầu tiên
  assert.ok(!gen.url.includes('KEY1')); assert.equal(gen.init.headers['x-goog-api-key'], 'KEY1');
  assert.equal(gen.init.credentials, 'omit');
  const body = JSON.parse(gen.init.body);
  assert.equal(body.contents[0].parts[0].text, 'Salut');
  assert.match(body.systemInstruction.parts[0].text, /tiếng Pháp/);
  assert.equal(a.auto.gemini, 'gemini-2.5-flash');
  assert.equal(a.info['gemini|0|gemini-2.5-flash'].ok, 1); // ghi nhận cho phần Chi tiết
});

test('hết hạn mức key 1 thì tự thử key 2 cùng mô hình', async () => {
  const used = [];
  const fetch = async (url, init) => {
    if (url.includes('/models?')) return ok(MODELS);
    used.push(init.headers['x-goog-api-key']);
    return init.headers['x-goog-api-key'] === 'A' ? err(429, { error: { status: 'RESOURCE_EXHAUSTED' } }) : sse(gem('ok'));
  };
  const a = newState(); a.key.gemini = 'A\nB'; a.lastKey.gemini = 0; // lần trước dùng key 1
  const toasts = [];
  assert.equal(await askAll(a, [{ role: 'user', text: 'q' }], null, { fetch, toast: (t) => toasts.push(t) }), 'ok');
  assert.deepEqual(used, ['A', 'B']);
  assert.ok(toasts.some((t) => /key 2\/2/.test(t)));
  // lần sau key A đang "nghỉ": đi thẳng key B
  used.length = 0;
  await askAll(a, [{ role: 'user', text: 'q2' }], null, { fetch });
  assert.deepEqual(used, ['B']);
});

test('hết hạn mức mọi key ở mô hình đầu thì chuyển sang mô hình khác', async () => {
  const seen = [];
  const fetch = async (url) => {
    if (url.includes('/models?')) return ok(MODELS);
    const m = /models\/([^:]+):/.exec(url)[1]; seen.push(m);
    return m === 'gemini-2.5-flash' ? err(429, {}) : sse(gem('xong'));
  };
  const a = newState(); a.key.gemini = 'A';
  assert.equal(await askAll(a, [{ role: 'user', text: 'q' }], null, { fetch }), 'xong');
  assert.deepEqual(seen, ['gemini-2.5-flash', 'gemini-2.0-flash']);
});

test('API key sai: báo rõ, không thử lặp vô ích', async () => {
  const fetch = async (url) => (url.includes('/models?') ? err(400, { error: { message: 'API key not valid' } }) : err(400, {}));
  const a = newState(); a.key.gemini = 'bad';
  await assert.rejects(askAll(a, [{ role: 'user', text: 'q' }], null, { fetch }), /Yêu cầu không hợp lệ|API key/);
  const b = newState();
  await assert.rejects(askAll(b, [{ role: 'user', text: 'q' }], null, { fetch }), /Chưa nhập API key của Gemini/);
});

test('ChatGPT: gửi Bearer, đọc delta, hỏi mô hình đã chọn tay', async () => {
  const calls = [];
  const fetch = async (url, init) => {
    calls.push({ url, init });
    return sse({ choices: [{ delta: { content: 'Sa' } }] }, { choices: [{ delta: { content: 'lut' } }] });
  };
  const a = newState(); a.ncc = 'openai'; a.key.openai = 'sk-x'; a.tay.openai = true; a.model.openai = 'gpt-4o-mini';
  assert.equal(await askAll(a, [{ role: 'user', text: 'q' }], null, { fetch }), 'Salut');
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, 'https://api.openai.com/v1/chat/completions');
  assert.equal(calls[0].init.headers.Authorization, 'Bearer sk-x');
  const body = JSON.parse(calls[0].init.body);
  assert.equal(body.model, 'gpt-4o-mini'); assert.equal(body.messages[0].role, 'system'); assert.equal(body.stream, true);
});

test('bấm Dừng: báo "Đã dừng" (dung) thay vì lỗi', async () => {
  const a = newState(); a.key.gemini = 'k'; a.tay.gemini = true;
  const fetch = (url, init) => new Promise((_, rej) => { a.dung = true; init.signal.addEventListener('abort', () => rej(Object.assign(new Error('abort'), { name: 'AbortError' }))); a.ctrl.abort(); });
  await assert.rejects(callOnce(a, [{ role: 'user', text: 'q' }], 'gemini-2.5-flash', null, 'k', { fetch }), (e) => e.dung === true);
});

test('mô hình trả về rỗng: ghi lý do (finishReason) rồi thử mô hình kế tiếp', async () => {
  const seen = [];
  const fetch = async (url) => {
    if (url.includes('/models?')) return ok(MODELS);
    const m = /models\/([^:]+):/.exec(url)[1]; seen.push(m);
    return m === 'gemini-2.5-flash' ? sse({ candidates: [{ finishReason: 'SAFETY' }] }) : sse(gem('được rồi'));
  };
  const a = newState(); a.key.gemini = 'A';
  assert.equal(await askAll(a, [{ role: 'user', text: 'q' }], null, { fetch }), 'được rồi');
  assert.deepEqual(seen, ['gemini-2.5-flash', 'gemini-2.0-flash']);
  const r = a.info['gemini|0|gemini-2.5-flash'];
  assert.equal(r.loi, 1); assert.match(r.why, /không trả nội dung \(SAFETY\)/);
  const e = await callOnce(a, [{ role: 'user', text: 'q' }], 'gemini-2.5-flash', null, 'A', { fetch }).catch((x) => x);
  assert.equal(e.rong, true); assert.equal(classify(e), 'tai');
});

test('Chi tiết key: đếm thành công, hết hạn mức (kèm loại hạn mức), lỗi khác', () => {
  const a = newState();
  ghi(a, 'gemini', 1, 'm', 'ok'); ghi(a, 'gemini', 1, 'm', 'ok');
  ghi(a, 'gemini', 1, 'm', 'het', { raw: '"quotaid":"generaterequestsperdayperprojectpermodel"' });
  ghi(a, 'gemini', 1, 'm', 'tai', {});
  const r = a.info['gemini|1|m'];
  assert.deepEqual([r.ok, r.het, r.loi], [2, 1, 1]);
  assert.equal(r.why, 'máy chủ quá tải');
  ghi(a, 'gemini', 1, 'm', 'het', { raw: '"quotaid":"requestsperday"' });
  assert.match(a.info['gemini|1|m'].why, /theo ngày/);
});

test('nhập key từ tệp .txt: nhận theo hình dạng (AIza…, sk-…), mỗi tab chỉ nhận key của mình', () => {
  const g1 = 'AIza' + 'a'.repeat(35), g2 = 'AIza' + 'b'.repeat(35), o1 = 'sk-' + 'x'.repeat(30);
  const f = extractKeys(`# ghi chú\nGEMINI=${g1}\n${g2}\nOPENAI_KEY = "${o1}"\n${g1}\n`, 'gemini');
  assert.deepEqual(f.gemini, [g1, g2]); assert.deepEqual(f.openai, [o1]);
  const r = parseKeyFile(`${g1}\n${g2}\n${o1}\n`, 'gemini', [g1]);
  assert.deepEqual(r.keys, [g1, g2]); assert.deepEqual([r.added, r.dup, r.other], [1, 1, 1]);
  const o = parseKeyFile(`${g1}\n${o1}\n`, 'openai', []);
  assert.deepEqual(o.keys, [o1]); assert.equal(o.other, 1);
});

test('nhập key từ tệp .txt: không có key đúng hình dạng thì mỗi dòng dài >= 20 ký tự, không dấu cách là key của tab đang chọn', () => {
  const r = parseKeyFile('\uFEFF# ghi chú\r\nMYKEY-ABCDEFGHIJKLMN-1\r\n\r\nngắn\ncó khoảng trắng ở đây dài hơn hai mươi ký tự\nkey: MYKEY-ZZZZZZZZZZZZZZ-2\n', 'gemini', []);
  assert.deepEqual(r.keys, ['MYKEY-ABCDEFGHIJKLMN-1', 'MYKEY-ZZZZZZZZZZZZZZ-2']);
  assert.equal(parseKeyFile('', 'gemini', []).keys.length, 0);
  const many = Array.from({ length: 30 }, (_, i) => 'KEY-NUMBER-ABCDEFGH-' + String(i).padStart(3, '0')).join('\n');
  assert.equal(parseKeyFile(many, 'gemini', []).keys.length, 20); // tối đa 20 key
});

test('che key khi báo kết quả: chỉ lộ 4 ký tự cuối', () => {
  assert.equal(maskKey('AIzaSyABCDEFGH1234'), '…1234');
  assert.ok(!maskKey('AIzaSyABCDEFGH1234').includes('AIza'));
});

test('thời gian chờ chữ đầu mỗi key theo vị trí: 1-2 chờ 5 giây, 3-4 chờ 10 giây, còn lại chờ thường', () => {
  const ms = ['new', 'm1', 'm2', 'm3', 'm4', 'm5'];
  assert.deepEqual(ms.map((m) => waitFor(m, ms, 'new')), [5, 5, 10, 10, 0, 0]);
  assert.deepEqual(['a', 'b', 'c', 'd'].map((m) => waitFor(m, ['a', 'b', 'c', 'd'])), [5, 5, 10, 10]); // không có bản "mới nhất" riêng (ChatGPT)
});

const hang = (init) => new Promise((_, rej) => init.signal.addEventListener('abort', () => rej(Object.assign(new Error('abort'), { name: 'AbortError' }))));
const GEM4 = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-2.5-flash-lite', 'gemini-2.0-flash-lite'];

test('mô hình treo: mỗi key chờ ngắn rồi thử key kế; hết key mới xuống mô hình sau', async () => {
  const seen = [];
  const fetch = (url, init) => {
    if (url.includes('/models?')) return Promise.resolve(ok(MODELS));
    const m = /models\/([^:]+):/.exec(url)[1], k = init.headers['x-goog-api-key']; seen.push(m + '/' + k);
    return m === 'gemini-2.0-flash' ? Promise.resolve(sse(gem('xong'))) : hang(init);
  };
  const a = newState(); a.key.gemini = 'A\nB'; a.waitOverride = 0.03;
  assert.equal(await askAll(a, [{ role: 'user', text: 'q' }], null, { fetch }), 'xong');
  assert.deepEqual(seen, ['gemini-2.5-flash/A', 'gemini-2.5-flash/B', 'gemini-2.0-flash/A']);
});

test('mô hình treo ở key A nhưng key B phản hồi: dùng luôn key B, không đổi mô hình', async () => {
  const seen = [];
  const fetch = (url, init) => {
    if (url.includes('/models?')) return Promise.resolve(ok(MODELS));
    const k = init.headers['x-goog-api-key']; seen.push(/models\/([^:]+):/.exec(url)[1] + '/' + k);
    return k === 'A' ? hang(init) : Promise.resolve(sse(gem('key B được')));
  };
  const a = newState(); a.key.gemini = 'A\nB'; a.waitOverride = 0.03;
  assert.equal(await askAll(a, [{ role: 'user', text: 'q' }], null, { fetch }), 'key B được');
  assert.deepEqual(seen, ['gemini-2.5-flash/A', 'gemini-2.5-flash/B']);
});

test('các mô hình sau cũng thử hết key rồi mới xuống tiếp; chọn tay thì không rút ngắn thời gian chờ', async () => {
  const seen = [];
  const fetch = (url, init) => {
    if (url.includes('/models?')) return Promise.resolve(ok(MODELS));
    const m = /models\/([^:]+):/.exec(url)[1], k = init.headers['x-goog-api-key']; seen.push(m + '/' + k);
    return m === 'gemini-2.0-flash-lite' ? Promise.resolve(sse(gem('xong'))) : hang(init);
  };
  const a = newState(); a.key.gemini = 'A\nB'; a.waitOverride = 0.03; a.ds = { gemini: GEM4 };
  assert.equal(await askAll(a, [{ role: 'user', text: 'q' }], null, { fetch }), 'xong');
  assert.deepEqual(seen, ['gemini-2.5-flash/A', 'gemini-2.5-flash/B', 'gemini-2.0-flash/A', 'gemini-2.0-flash/B', 'gemini-2.5-flash-lite/A', 'gemini-2.5-flash-lite/B', 'gemini-2.0-flash-lite/A']);
  const b = newState(); b.key.gemini = 'A'; b.tay.gemini = true; b.model.gemini = 'gemini-2.0-flash'; b.waitOverride = 0.01;
  const slow = async () => { await new Promise((r) => setTimeout(r, 80)); return sse(gem('chậm nhưng được')); };
  assert.equal(await askAll(b, [{ role: 'user', text: 'q' }], null, { fetch: slow }), 'chậm nhưng được');
});

test('xếp mô hình đã tick: bản thường trước, Lite/mini/nano sau, mỗi nhóm mới đến cũ; tick chèn đúng vị trí gợi ý', () => {
  assert.deepEqual(sapMoi(['gemini-2.0-flash-lite', 'gemini-2.0-flash', 'gemini-2.5-flash-lite', 'gemini-2.5-flash']), ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-2.5-flash-lite', 'gemini-2.0-flash-lite']);
  const c = ['gemini-2.5-flash', 'gemini-2.5-flash-lite'];
  chenTheoGoiY(c, 'gemini-2.0-flash'); chenTheoGoiY(c, 'gemini-2.0-flash'); // chèn một lần, không trùng
  assert.deepEqual(c, ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-2.5-flash-lite']);
  const d = ['gemini-2.0-flash', 'gemini-2.5-flash']; // người học đã tự đổi thứ tự: tick thêm không làm đảo thứ tự cũ
  chenTheoGoiY(d, 'gemini-3-flash'); assert.deepEqual(d, ['gemini-3-flash', 'gemini-2.0-flash', 'gemini-2.5-flash']);
});

test('chế độ tự chọn: loại mô hình omni khỏi tự động', () => {
  assert.deepEqual(rankModels('openai', ['gpt-4o', 'gpt-4o-mini']), ['gpt-4o-mini', 'gpt-4o']);
  assert.ok(!rankModels('gemini', ['gemini-2.5-flash', 'gemini-2.5-flash-omni']).includes('gemini-2.5-flash-omni'));
});

test('đã tick mô hình: chỉ chạy các mô hình đó, đúng thứ tự trong bảng, không đoán mô hình vừa dùng', async () => {
  const seen = [];
  const fetch = async (url) => {
    if (url.includes('/models?')) return ok(MODELS);
    const m = /models\/([^:]+):/.exec(url)[1]; seen.push(m);
    return m === 'gemini-2.5-flash-lite' ? err(429, {}) : sse(gem('ok'));
  };
  const a = newState(); a.key.gemini = 'A';
  chonOf(a, 'gemini').push('gemini-2.5-flash-lite', 'gemini-2.0-flash'); // người học đặt Lite lên trước
  a.auto.gemini = 'gemini-2.5-flash'; a.autoT = Date.now(); // dù mô hình khác vừa trả lời, vẫn theo bảng
  assert.equal(await askAll(a, [{ role: 'user', text: 'q' }], null, { fetch }), 'ok');
  assert.deepEqual(seen, ['gemini-2.5-flash-lite', 'gemini-2.0-flash']);
});

test('đã tick mà không mô hình nào còn trong tài khoản: báo rõ cách xử lý', async () => {
  const fetch = async (url) => (url.includes('/models?') ? ok(MODELS) : sse(gem('ok')));
  const a = newState(); a.key.gemini = 'A'; chonOf(a, 'gemini').push('gemini-1.0-pro');
  await assert.rejects(askAll(a, [{ role: 'user', text: 'q' }], null, { fetch }), /Cập nhật danh sách mô hình/);
});

test('cập nhật danh sách mô hình: báo mô hình mới / bị gỡ, xóa dấu lỗi trong phiên; danh sách tick được lưu', async () => {
  let list = MODELS;
  const fetch = async () => ok(list);
  const a = newState(); a.key.gemini = 'A'; a.loiDem = { 'gemini|x': 3 };
  const k1 = await lamMoiDs(a, { fetch }); assert.equal(k1.tong, 3); assert.deepEqual(k1.them, []);
  list = { models: [{ name: 'models/gemini-3-flash', supportedGenerationMethods: ['generateContent'] }, MODELS.models[0]] };
  const k2 = await lamMoiDs(a, { fetch });
  assert.deepEqual(k2.them, ['gemini-3-flash']); assert.deepEqual(k2.bo.sort(), ['gemini-2.0-flash', 'gemini-2.5-flash-lite']);
  assert.deepEqual(a.loiDem, {}); assert.ok(a.dsT.gemini > 0);
  assert.match(tomTatDs(k2), /Mới: gemini-3-flash.*Đã bị gỡ/);
  chonOf(a, 'gemini').push('gemini-3-flash');
  const b = applySaved(newState(), JSON.parse(JSON.stringify(savedFields(a))));
  assert.deepEqual(b.chon.gemini, ['gemini-3-flash']);
  assert.deepEqual(applySaved(newState(), { chon: { gemini: [1, 'a'], openai: 'x' } }).chon, { gemini: ['a'] });
});

test('hạn mức theo ngày: nghỉ tới nửa đêm giờ Thái Bình Dương, nhớ trên máy, nhập key khác thì thử lại', async () => {
  const ms = msDenNuaDemPT(new Date('2026-12-05T12:00:00Z')); // 04:00 PST -> còn 20 giờ + 2 phút
  assert.equal(ms, (20 * 3600 + 120) * 1000);
  assert.equal(thoiGian(45), '45 giây'); assert.equal(thoiGian(600), '10 phút'); assert.equal(thoiGian(7260), '2 giờ 1 phút');
  const kho = {}, het = { load: async () => ({ ...kho }), save: async (o) => { for (const k of Object.keys(kho)) delete kho[k]; Object.assign(kho, o); } };
  const used = [];
  const fetch = async (url) => {
    if (url.includes('/models?')) return ok(MODELS);
    const m = /models\/([^:]+):/.exec(url)[1]; used.push(m);
    return m === 'gemini-2.5-flash' ? err(429, { error: { status: 'RESOURCE_EXHAUSTED', details: [{ violations: [{ quotaId: 'GenerateRequestsPerDayPerProjectPerModel' }] }] } }) : sse(gem('ok'));
  };
  const a = newState(); a.key.gemini = 'A';
  await askAll(a, [{ role: 'user', text: 'q' }], null, { fetch, het });
  const k = Object.keys(kho).find((x) => x.endsWith('|gemini-2.5-flash'));
  assert.ok(k, 'đã nhớ tổ hợp hết hạn mức theo ngày'); assert.ok(kho[k] - Date.now() > 60 * 60000);
  assert.ok(!JSON.stringify(kho).includes('"A"') && k.split('|')[1] === await bamKey('A'), 'chỉ lưu mã băm, không lưu key');
  // mở lại app (trạng thái mới): vẫn không thử lại mô hình đã hết hạn mức
  used.length = 0; const b = newState(); b.key.gemini = 'A';
  await askAll(b, [{ role: 'user', text: 'q' }], null, { fetch, het });
  assert.ok(!used.includes('gemini-2.5-flash'));
});

test('lỗi chi tiết: ghi lại lần lỗi gần nhất (đã ẩn key) và giải thích', () => {
  const a = newState();
  ghi(a, 'gemini', 0, 'm', 'tai', { status: 504, treo: true, dauHan: true, gio: 3, message: 'x AIzaSyABCDEFGHIJKLMNOPQRS y' });
  const r = a.info['gemini|0|m'];
  assert.equal(r.last.status, 504); assert.equal(r.last.gio, 3); assert.ok(!/AIza/.test(r.last.msg));
  assert.match(r.why, /không phản hồi kịp/);
  assert.match(giaiThichLoi(r.last)[0], /3 giây/);
  assert.match(giaiThichLoi({ status: 429, quota: 'perday' })[0], /theo ngày/);
  assert.match(giaiThichLoi({ status: 404 })[0], /không còn/);
});

test('tự kiểm tra hạn mức: mô hình 1 với mọi key trước, hết hạn mức thì hạ mô hình; nội dung cố định là câu hỏi dễ, không gửi nội dung người học', async () => {
  const goi = [], bodies = [];
  const fetch = async (url, init) => {
    if (url.includes('/models?')) return ok(MODELS);
    const m = /models\/([^:]+):/.exec(url)[1]; goi.push(m + '|' + init.headers['x-goog-api-key']); bodies.push(init.body);
    return m === 'gemini-2.5-flash' ? err(429, { error: { status: 'RESOURCE_EXHAUSTED' } }) : ok(gem('o'));
  };
  const a = newState(); a.key.gemini = 'A\nB';
  const r = await kiemTraHanMuc(a, { fetch });
  assert.deepEqual(goi, ['gemini-2.5-flash|A', 'gemini-2.5-flash|B', 'gemini-2.0-flash|A', 'gemini-2.0-flash|B']);
  assert.ok(bodies.every((b) => JSON.parse(b).contents[0].parts[0].text === '1+1=? Chỉ trả lời một chữ số.' && JSON.parse(b).generationConfig.maxOutputTokens === 1));
  assert.equal(r.thang, 'gemini-2.0-flash'); assert.equal(r.ha, 1);
  assert.match(tomTatKiemTra(r), /dùng gemini-2\.0-flash/);
  assert.equal(a.auto.gemini, 'gemini-2.0-flash'); assert.equal(a.lastKey.gemini, 0);
  assert.equal(await kiemTraHanMuc(a, { fetch }), null, 'mỗi phiên chỉ kiểm tra một lần');
});

test('tự kiểm tra hạn mức: tắt công tắc, đã hỏi thật, hoặc không phải Gemini thì không gọi gì', async () => {
  const fetch = async () => { throw new Error('không được gọi mạng'); };
  const a = newState(); a.key.gemini = 'A'; a.kt = false; assert.equal(await kiemTraHanMuc(a, { fetch }), null);
  const b = newState(); b.key.gemini = 'A'; b.busy = true; assert.equal(await kiemTraHanMuc(b, { fetch }), null);
  const c = newState(); c.ncc = 'openai'; c.key.openai = 'sk-x'; assert.equal(await kiemTraHanMuc(c, { fetch }), null);
  assert.equal(applySaved(newState(), { kt: false }).kt, false); assert.equal(savedFields(newState()).kt, true);
});

test('thời gian chờ: Flash mới nhất đứng từ vị trí 3 trở đi chỉ chờ 3 giây', () => {
  assert.deepEqual(['a', 'b', 'new', 'd'].map((m) => waitFor(m, ['a', 'b', 'new', 'd'], 'new')), [5, 5, 3, 10]);
});

test('nút Thử lại: một yêu cầu cho một cặp (key, mô hình); thành công thì bỏ nghỉ, lỗi theo ngày thì nghỉ và nhớ', async () => {
  const goi = []; let moi429 = true;
  const fetch = async (url, init) => { goi.push(url); return moi429 ? err(429, { error: { status: 'RESOURCE_EXHAUSTED', details: [{ violations: [{ quotaId: 'GenerateRequestsPerDayPerProjectPerModel' }] }] } }) : ok(gem('1')); };
  const kho = {}, het = { load: async () => ({ ...kho }), save: async (o) => { for (const k of Object.keys(kho)) delete kho[k]; Object.assign(kho, o); } };
  const a = newState(); a.key.gemini = 'A';
  let r = await thuMot(a, 0, 'gemini-2.5-flash', { fetch, het });
  assert.equal(goi.length, 1); assert.equal(r.lo, 'het'); assert.ok(a.cool['gemini|0|gemini-2.5-flash'] > Date.now() + 3600000); assert.equal(Object.keys(kho).length, 1);
  moi429 = false; r = await thuMot(a, 0, 'gemini-2.5-flash', { fetch, het });
  assert.ok(r.ok); assert.equal(a.cool['gemini|0|gemini-2.5-flash'], undefined); assert.equal(Object.keys(kho).length, 0);
});
