import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseKeyFile, maskKey, ghi, NCC, newState, keysOf, savedFields, applySaved, readSSE, rankModels, thinkingConfig, askAll, callOnce, classify, systemPrompt } from '../app/js/core/ai-chat.js';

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
  assert.deepEqual(Object.keys(s).sort(), ['key', 'model', 'muc', 'ncc', 'tay']);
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
  assert.ok(gen.url.includes('gemini-2.0-flash:')); // bỏ bản mới nhất (hạn mức thấp), dùng bản thứ 2 trở đi
  assert.ok(!gen.url.includes('KEY1')); assert.equal(gen.init.headers['x-goog-api-key'], 'KEY1');
  assert.equal(gen.init.credentials, 'omit');
  const body = JSON.parse(gen.init.body);
  assert.equal(body.contents[0].parts[0].text, 'Salut');
  assert.match(body.systemInstruction.parts[0].text, /tiếng Pháp/);
  assert.equal(a.auto.gemini, 'gemini-2.0-flash');
  assert.equal(a.info['gemini|0|gemini-2.0-flash'].ok, 1); // ghi nhận cho phần Chi tiết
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
    return m === 'gemini-2.0-flash' ? err(429, {}) : sse(gem('xong'));
  };
  const a = newState(); a.key.gemini = 'A';
  assert.equal(await askAll(a, [{ role: 'user', text: 'q' }], null, { fetch }), 'xong');
  assert.deepEqual(seen, ['gemini-2.0-flash', 'gemini-2.5-flash-lite']);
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
    return m === 'gemini-2.0-flash' ? sse({ candidates: [{ finishReason: 'SAFETY' }] }) : sse(gem('được rồi'));
  };
  const a = newState(); a.key.gemini = 'A';
  assert.equal(await askAll(a, [{ role: 'user', text: 'q' }], null, { fetch }), 'được rồi');
  assert.deepEqual(seen, ['gemini-2.0-flash', 'gemini-2.5-flash-lite']);
  const r = a.info['gemini|0|gemini-2.0-flash'];
  assert.equal(r.loi, 1); assert.match(r.why, /không trả nội dung \(SAFETY\)/);
  const e = await callOnce(a, [{ role: 'user', text: 'q' }], 'gemini-2.0-flash', null, 'A', { fetch }).catch((x) => x);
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

test('nhập key từ tệp .txt: mỗi dòng một key, bỏ trống/ghi chú/trùng/dòng lạ, gộp với key đang có', () => {
  const txt = '\uFEFF# ghi chú\r\nAIzaKEY00000001\r\n\r\n  AIzaKEY00000002  \nAIzaKEY00000001\ncó khoảng trắng\nngắn\n';
  const r = parseKeyFile(txt, ['EXISTING-KEY-1']);
  assert.deepEqual(r.keys, ['EXISTING-KEY-1', 'AIzaKEY00000001', 'AIzaKEY00000002']);
  assert.deepEqual([r.added, r.dup, r.skipped], [2, 1, 2]);
  assert.equal(parseKeyFile('EXISTING-KEY-1', ['EXISTING-KEY-1']).added, 0);
  assert.equal(parseKeyFile('', []).keys.length, 0);
  const many = Array.from({ length: 30 }, (_, i) => 'KEY-NUMBER-' + String(i).padStart(3, '0')).join('\n');
  assert.equal(parseKeyFile(many, []).keys.length, 20); // tối đa 20 key
});

test('che key khi báo kết quả: chỉ lộ 4 ký tự cuối', () => {
  assert.equal(maskKey('AIzaSyABCDEFGH1234'), '…1234');
  assert.ok(!maskKey('AIzaSyABCDEFGH1234').includes('AIza'));
});

test('mô hình đầu tiên: mỗi key chờ 3 giây, hết các key mà vẫn treo thì mới chuyển mô hình kế tiếp', async () => {
  const seen = [];
  const fetch = (url, init) => {
    if (url.includes('/models?')) return Promise.resolve(ok(MODELS));
    const m = /models\/([^:]+):/.exec(url)[1]; seen.push(m + '/' + init.headers['x-goog-api-key']);
    if (m === 'gemini-2.0-flash') return new Promise((_, rej) => init.signal.addEventListener('abort', () => rej(Object.assign(new Error('abort'), { name: 'AbortError' })))); // treo
    return Promise.resolve(sse(gem('nhanh')));
  };
  const a = newState(); a.key.gemini = 'A\nB'; a.firstWaitSec = 0.05; // rút ngắn 3 giây để test chạy nhanh
  const t0 = Date.now();
  assert.equal(await askAll(a, [{ role: 'user', text: 'q' }], null, { fetch }), 'nhanh');
  assert.ok(Date.now() - t0 < 3000);
  assert.deepEqual(seen, ['gemini-2.0-flash/A', 'gemini-2.0-flash/B', 'gemini-2.5-flash-lite/A']); // treo ở key A thì thử key B; hết key mới sang mô hình khác
  assert.match(a.info['gemini|0|gemini-2.0-flash'].why, /máy chủ quá tải|không phản hồi|lỗi/);
});

test('mặc định chờ 3 giây cho mô hình đầu tiên; chọn tay thì không rút ngắn', async () => {
  assert.equal((await import('../app/js/core/ai-chat.js')).FIRST_WAIT_SEC, 3);
  assert.equal((await import('../app/js/core/ai-chat.js')).NEXT_WAIT_SEC, 5);
  const a = newState(); a.key.gemini = 'A'; a.tay.gemini = true; a.model.gemini = 'gemini-2.0-flash'; a.firstWaitSec = 0.01;
  const fetch = async () => { await new Promise((r) => setTimeout(r, 80)); return sse(gem('chậm nhưng được')); }; // chậm hơn 0,01 giây nhưng chọn tay nên vẫn đợi
  assert.equal(await askAll(a, [{ role: 'user', text: 'q' }], null, { fetch }), 'chậm nhưng được');
});

test('mô hình đầu treo ở key A nhưng key B phản hồi: dùng luôn key B, không đổi mô hình', async () => {
  const seen = [];
  const fetch = (url, init) => {
    if (url.includes('/models?')) return Promise.resolve(ok(MODELS));
    const k = init.headers['x-goog-api-key']; seen.push(/models\/([^:]+):/.exec(url)[1] + '/' + k);
    if (k === 'A') return new Promise((_, rej) => init.signal.addEventListener('abort', () => rej(Object.assign(new Error('abort'), { name: 'AbortError' }))));
    return Promise.resolve(sse(gem('key B được')));
  };
  const a = newState(); a.key.gemini = 'A\nB'; a.firstWaitSec = 0.05;
  assert.equal(await askAll(a, [{ role: 'user', text: 'q' }], null, { fetch }), 'key B được');
  assert.deepEqual(seen, ['gemini-2.0-flash/A', 'gemini-2.0-flash/B']);
});

test('mô hình thứ hai trở đi cũng thử hết các key (mỗi key chờ ngắn) rồi mới xuống mô hình sau', async () => {
  const seen = [];
  const hang = (init) => new Promise((_, rej) => init.signal.addEventListener('abort', () => rej(Object.assign(new Error('abort'), { name: 'AbortError' }))));
  const fetch = (url, init) => {
    if (url.includes('/models?')) return Promise.resolve(ok(MODELS));
    const m = /models\/([^:]+):/.exec(url)[1], k = init.headers['x-goog-api-key']; seen.push(m + '/' + k);
    return m === 'gemini-2.0-flash-lite' ? Promise.resolve(sse(gem('xong'))) : hang(init);
  };
  const a = newState(); a.key.gemini = 'A\nB'; a.firstWaitSec = 0.03; a.nextWaitSec = 0.03;
  a.ds = { gemini: ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-2.5-flash-lite', 'gemini-2.0-flash-lite'] }; // thứ tự thử: 2.0-flash, 2.5-flash-lite, 2.0-flash-lite
  assert.equal(await askAll(a, [{ role: 'user', text: 'q' }], null, { fetch }), 'xong');
  assert.deepEqual(seen, ['gemini-2.0-flash/A', 'gemini-2.0-flash/B', 'gemini-2.5-flash-lite/A', 'gemini-2.5-flash-lite/B', 'gemini-2.0-flash-lite/A']);
});
