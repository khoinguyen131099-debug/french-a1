// Phát âm bằng giọng có sẵn của thiết bị (đã kiểm tra offline ở Step 0.1).
// Chỉ gọi speak() từ thao tác bấm của người dùng. "canceled"/"interrupted" là bình thường, không phải lỗi.
const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;

function frenchVoices() {
  return speechSynthesis.getVoices().filter((v) => /^fr/i.test(String(v.lang).replace('_', '-')));
}

// Ưu tiên giọng cài trên máy, rồi fr-FR.
function pickVoice() {
  const list = frenchVoices();
  const score = (v) => (v.localService ? 2 : 0) + (/^fr-fr$/i.test(String(v.lang).replace('_', '-')) ? 1 : 0);
  return list.sort((a, b) => score(b) - score(a))[0] || null;
}

export function ttsAvailable() {
  return supported;
}

export function hasFrenchVoice() {
  return supported && frenchVoices().length > 0;
}

export function speak(text) {
  if (!supported || !text) return false;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  const voice = pickVoice();
  u.lang = voice ? voice.lang : 'fr-FR';
  if (voice) u.voice = voice;
  u.rate = 0.9;
  speechSynthesis.speak(u);
  return true;
}

if (supported) {
  // Danh sách giọng nạp bất đồng bộ trên một số trình duyệt.
  speechSynthesis.addEventListener('voiceschanged', () => {});
  speechSynthesis.getVoices();
}
