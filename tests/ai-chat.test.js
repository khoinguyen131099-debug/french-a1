import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NCC, newState, keysOf, savedFields, applySaved, readSSE, rankModels, thinkingConfig, askAll, callOnce, classify, systemPrompt } from '../app/js/core/ai-chat.js';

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
  assert.ok(gen.url.includes('gemini-2.5-flash:'));
  assert.ok(!gen.url.includes('KEY1')); assert.equal(gen.init.headers['x-goog-api-key'], 'KEY1');
  assert.equal(gen.init.credentials, 'omit');
  const body = JSON.parse(gen.init.body);
  assert.equal(body.contents[0].parts[0].text, 'Salut');
  assert.match(body.systemInstruction.parts[0].text, /tiếng Pháp/);
  assert.equal(a.auto.gemini, 'gemini-2.5-flash');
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
