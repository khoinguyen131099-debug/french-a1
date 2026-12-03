// Tùy chọn giọng đọc: hàm thuần, không đụng DOM. Lưu theo từng máy (giọng của iPad khác iPhone) trong localStorage.
export const TTS_KEY = 'french-a1-tts';
export const DEFAULT_RATE = 0.9;
export const RATES = [
  { value: 0.7, label: 'Rất chậm' },
  { value: 0.8, label: 'Chậm' },
  { value: 0.9, label: 'Vừa (mặc định)' },
  { value: 1, label: 'Bình thường' },
];

const norm = (lang) => String(lang || '').replace('_', '-');

export function frenchVoices(voices) {
  return (voices || []).filter((v) => /^fr/i.test(norm(v.lang)));
}

// Giọng tự động: ưu tiên giọng cài trên máy (chạy offline), rồi fr-FR.
const score = (v) => (v.localService ? 2 : 0) + (/^fr-fr$/i.test(norm(v.lang)) ? 1 : 0);
export function autoVoice(voices) {
  return frenchVoices(voices).sort((a, b) => score(b) - score(a))[0] || null;
}

// Giọng đã chọn nếu còn trên máy; nếu không còn thì quay về giọng tự động.
export function chooseVoice(voices, prefs) {
  const list = frenchVoices(voices);
  const picked = prefs && prefs.voiceURI ? list.find((v) => v.voiceURI === prefs.voiceURI) : null;
  return picked || autoVoice(voices);
}

export function sanitize(p) {
  const rate = RATES.some((r) => r.value === (p && p.rate)) ? p.rate : DEFAULT_RATE;
  const voiceURI = p && typeof p.voiceURI === 'string' && p.voiceURI ? p.voiceURI : null;
  return { voiceURI, rate };
}

export function loadPrefs(storage) {
  try { return sanitize(JSON.parse(storage.getItem(TTS_KEY))); } catch { return sanitize(null); }
}

export function savePrefs(storage, prefs) {
  try { storage.setItem(TTS_KEY, JSON.stringify(sanitize(prefs))); return true; } catch { return false; }
}
