// Leçon: bài học có lộ trình từng bước, "thầy" dẫn dắt. Nội dung nằm trong content/a1/lessons.json (chỉ đọc).
import { plainRich } from './rich.js';
// Mỗi bước có thể gồm: say (lời thầy), words (từ mới), lines (hội thoại), table, examples, checklist,
// grammar (mã chủ đề ngữ pháp để mở bài đầy đủ) và practice ({ grammar } hoặc { lesson }) để làm bài tập.
// Tiến độ (bước đã xong) chỉ lưu trên máy này, không nằm trong bản sao lưu.

const KEY = 'french-a1-lessons';

export function loadProgress(storage) {
  try {
    const o = JSON.parse(storage.getItem(KEY) || '{}');
    return o && typeof o === 'object' && !Array.isArray(o) ? o : {};
  } catch { return {}; }
}
function save(storage, o) { try { storage.setItem(KEY, JSON.stringify(o)); return true; } catch { return false; } }

const doneOf = (progress, lesson) => {
  const ids = new Set(lesson.steps.map((s) => s.id));
  const d = progress && progress[lesson.id] && Array.isArray(progress[lesson.id].done) ? progress[lesson.id].done : [];
  return d.filter((x) => ids.has(x)); // bước đã bị xóa khỏi bài thì bỏ qua
};

export const doneCount = (progress, lesson) => new Set(doneOf(progress, lesson)).size;
export const isDone = (progress, lesson, stepId) => doneOf(progress, lesson).includes(stepId);
// Bước đầu tiên chưa xong (để "Tiếp tục"); xong hết thì 0.
export function nextStep(progress, lesson) {
  const i = lesson.steps.findIndex((s) => !isDone(progress, lesson, s.id));
  return i < 0 ? 0 : i;
}
export function markDone(storage, lesson, stepId) {
  const p = loadProgress(storage), d = new Set(doneOf(p, lesson));
  d.add(stepId); p[lesson.id] = { done: [...d] };
  return save(storage, p);
}
export function resetLesson(storage, lesson) {
  const p = loadProgress(storage); delete p[lesson.id];
  return save(storage, p);
}

// Bài tập của một bước luyện: theo chủ đề ngữ pháp ({ grammar }) hoặc theo Leçon ({ lesson }).
export function stepExercises(exercises, practice) {
  if (!practice) return [];
  return exercises.filter((e) => (practice.grammar && e.grammar === practice.grammar) || (practice.lesson && e.lesson === practice.lesson && (!practice.set || e.set === practice.set)));
}

// Lời nhắn "đóng vai thầy" cho khung chat AI: kèm nội dung bước đang học.
export function lessonPrompt(lesson, i) {
  const s = lesson.steps[i], total = lesson.steps.length;
  const out = [
    'Tôi là người Việt đang học tiếng Pháp trình độ A1–A2. Bạn hãy đóng vai người thầy kiên nhẫn: trả lời bằng tiếng Việt, đơn giản, đi từng bước, ví dụ tiếng Pháp luôn kèm bản dịch, không bỏ sót ngoại lệ, và cuối cùng hỏi tôi 1 câu nhỏ để kiểm tra đã hiểu chưa.',
    `Tôi đang học Leçon "${lesson.title_vi}" (${lesson.title_fr}), bước ${i + 1}/${total}: ${s.title}.`,
  ];
  if (s.say && s.say.length) out.push('Nội dung thầy trong ứng dụng đã nói:', ...s.say.map(plainRich));
  if (s.words && s.words.length) out.push('Từ mới:', ...s.words.map((w) => `- ${w.fr}: ${w.vi}`));
  if (s.lines && s.lines.length) out.push('Hội thoại:', ...s.lines.map((l) => `- ${l.who}: ${l.fr} (${l.vi})`));
  if (s.examples && s.examples.length) out.push('Ví dụ:', ...s.examples.map((e) => `- ${e.fr} (${e.vi})`));
  out.push('Hãy giải thích lại bước này theo cách khác dễ hiểu hơn, rồi cho tôi 3 câu luyện nhỏ. Câu hỏi của tôi:');
  return out.join('\n');
}

