import test from 'node:test';
import assert from 'node:assert/strict';
import { RATE_STOPS, rateLabel, nearestRateIndex, DEFAULT_RATE, frenchVoices, autoVoice, chooseVoice, sanitize, loadPrefs, savePrefs, TTS_KEY } from '../app/js/core/tts-prefs.js';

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

test('tốc độ: đúng 7 mốc 0,5 đến 2, mặc định 1, giá trị lạ về mốc gần nhất', () => {
  assert.deepEqual(RATE_STOPS, [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2]);
  assert.equal(DEFAULT_RATE, 1);
  assert.ok(RATE_STOPS.includes(DEFAULT_RATE));
  assert.equal(sanitize({ rate: 5 }).rate, 2);
  assert.equal(sanitize({ rate: 0.1 }).rate, 0.5);
  assert.equal(sanitize({ rate: 0.9 }).rate, 1);    // bản cũ lưu 0.9
  assert.equal(sanitize({ rate: 0.8 }).rate, 0.75); // bản cũ lưu 0.8
  assert.equal(sanitize({ rate: 0.7 }).rate, 0.75);
  assert.equal(sanitize({ rate: '0.8' }).rate, 1);  // không phải số: về mặc định
  assert.equal(sanitize({ rate: NaN }).rate, 1);
  assert.equal(sanitize({ voiceURI: 123 }).voiceURI, null);
  assert.equal(nearestRateIndex(1.25), 3);
  assert.equal(rateLabel(0.75), '0,75');
  assert.equal(rateLabel(1), '1');
});

test('lưu và đọc lại; dữ liệu hỏng hoặc kho lỗi vẫn chạy được', () => {
  const st = fakeStore();
  assert.equal(savePrefs(st, { voiceURI: 'tho', rate: 1.25 }), true);
  assert.deepEqual(loadPrefs(st), { voiceURI: 'tho', rate: 1.25 });
  assert.deepEqual(loadPrefs(fakeStore({ [TTS_KEY]: '{hỏng' })), { voiceURI: null, rate: 1 });
  assert.deepEqual(loadPrefs(null), { voiceURI: null, rate: 1 });
  assert.equal(savePrefs({ setItem() { throw new Error('đầy'); } }, {}), false);
});
