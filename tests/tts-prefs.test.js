import test from 'node:test';
import assert from 'node:assert/strict';
import { RATES, DEFAULT_RATE, frenchVoices, autoVoice, chooseVoice, sanitize, loadPrefs, savePrefs, TTS_KEY } from '../app/js/core/tts-prefs.js';

const V = [
  { name: 'Samantha', lang: 'en-US', voiceURI: 'en', localService: true },
  { name: 'Amélie', lang: 'fr-CA', voiceURI: 'ca', localService: true },
  { name: 'Thomas', lang: 'fr-FR', voiceURI: 'tho', localService: true },
  { name: 'Online', lang: 'fr_FR', voiceURI: 'net', localService: false },
];
const fakeStore = (init = {}) => { const m = { ...init }; return { getItem: (k) => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = v; }, m }; };

test('chỉ lấy giọng tiếng Pháp, nhận cả fr_FR', () => {
  assert.deepEqual(frenchVoices(V).map((v) => v.voiceURI), ['ca', 'tho', 'net']);
});

test('tự động: ưu tiên giọng cài sẵn và fr-FR', () => {
  assert.equal(autoVoice(V).voiceURI, 'tho');
  assert.equal(autoVoice([V[0]]), null);
});

test('giọng đã chọn được dùng; không còn thì quay về tự động', () => {
  assert.equal(chooseVoice(V, { voiceURI: 'ca' }).voiceURI, 'ca');
  assert.equal(chooseVoice(V, { voiceURI: 'biến-mất' }).voiceURI, 'tho');
  assert.equal(chooseVoice(V, { voiceURI: 'en' }).voiceURI, 'tho'); // không chọn được giọng không phải tiếng Pháp
  assert.equal(chooseVoice(V, null).voiceURI, 'tho');
});

test('tốc độ: chỉ nhận giá trị trong danh sách, mặc định 0,9', () => {
  assert.equal(DEFAULT_RATE, 0.9);
  assert.ok(RATES.some((r) => r.value === DEFAULT_RATE));
  assert.equal(sanitize({ rate: 5 }).rate, 0.9);
  assert.equal(sanitize({ rate: '0.8' }).rate, 0.9);
  assert.equal(sanitize({ rate: 0.7 }).rate, 0.7);
  assert.equal(sanitize({ voiceURI: 123 }).voiceURI, null);
});

test('lưu và đọc lại; dữ liệu hỏng hoặc kho lỗi vẫn chạy được', () => {
  const st = fakeStore();
  assert.equal(savePrefs(st, { voiceURI: 'tho', rate: 0.8 }), true);
  assert.deepEqual(loadPrefs(st), { voiceURI: 'tho', rate: 0.8 });
  assert.deepEqual(loadPrefs(fakeStore({ [TTS_KEY]: '{hỏng' })), { voiceURI: null, rate: 0.9 });
  assert.deepEqual(loadPrefs(null), { voiceURI: null, rate: 0.9 });
  assert.equal(savePrefs({ setItem() { throw new Error('đầy'); } }, {}), false);
});
