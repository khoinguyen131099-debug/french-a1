// Phân loại thì và tìm động từ. Hàm thuần, không đụng DOM.
import { normalize, stripAccents } from './grader.js';

// Danh mục thì theo thứ tự hiển thị: Présent, Passé composé, Imparfait, Futur simple, Futur proche. `soon: true` = chưa có dữ liệu, hiện ra để người học biết lộ trình.
export const TENSE_CATALOG = [
  { id: 'present', label: 'Hiện tại (présent)', note: 'A1' },
  { id: 'passe_compose', label: 'Quá khứ kép (passé composé)', note: 'A2.2' },
  { id: 'imparfait', label: 'Quá khứ tiếp diễn (imparfait)', note: 'A2.8' },
  { id: 'futur_simple', label: 'Tương lai đơn (futur simple)', note: 'A2.9' },
  { id: 'futur_proche', label: 'Tương lai gần (futur proche)', note: 'A1.9' },
];

const fold = (s) => stripAccents(normalize(s));

// Các thì mà ít nhất một động từ có dữ liệu.
export function tensesAvailable(verbs) {
  const have = new Set();
  for (const v of verbs) for (const t of Object.keys(v.tenses || {})) have.add(t);
  return have;
}

// Tìm theo nguyên mẫu, nghĩa tiếng Việt hoặc bất kỳ dạng chia nào; không phân biệt hoa thường và dấu.
// Chỉ giữ động từ có dữ liệu ở thì `tense` (nếu có).
export function searchVerbs(verbs, query, tense) {
  const q = fold(query);
  return verbs.filter((v) => {
    if (tense && !(v.tenses && v.tenses[tense])) return false;
    if (!q) return true;
    // Có chỉ định thì: tìm trong dạng chia của thì đó; không chỉ định: tìm trong dạng chia ở mọi thì.
    const forms = tense ? Object.values((v.tenses && v.tenses[tense]) || {}) : Object.values(v.tenses || {}).flatMap((f) => Object.values(f));
    const alts = Object.entries(v.alt || {}).filter(([t]) => !tense || t === tense).flatMap(([, f]) => Object.values(f).flat());
    return [v.inf, v.vi, ...forms, ...alts].some((s) => fold(s).includes(q));
  });
}

// Chọn động từ cần luyện. `selected` là mảng id; null = chưa chọn gì (mặc định luyện tất cả).
export const FOCUS_KEY = 'french-a1-verb-focus';

export function exercisesForVerbs(exercises, selected) {
  if (!Array.isArray(selected)) return exercises;
  const set = new Set(selected);
  return exercises.filter((e) => set.has(e.verbId));
}

// Chỉ giữ id còn tồn tại (động từ có thể bị đổi tên/xóa giữa các phiên bản).
export function loadFocus(storage, verbs) {
  try {
    const raw = JSON.parse(storage.getItem(FOCUS_KEY));
    if (!Array.isArray(raw)) return null;
    const known = new Set(verbs.map((v) => v.id));
    return raw.filter((id) => known.has(id));
  } catch { return null; }
}

export function saveFocus(storage, ids) {
  try { storage.setItem(FOCUS_KEY, JSON.stringify(ids)); return true; } catch { return false; }
}

// Chọn thì cần luyện (giống chọn động từ). null = chưa chọn gì, mặc định luyện mọi thì đang có dữ liệu.
export const TENSE_FOCUS_KEY = 'french-a1-tense-focus';

export function exercisesFor(exercises, verbIds, tenseIds) {
  const vs = Array.isArray(verbIds) ? new Set(verbIds) : null;
  const ts = Array.isArray(tenseIds) ? new Set(tenseIds) : null;
  return exercises.filter((e) => (!vs || vs.has(e.verbId)) && (!ts || ts.has(e.tense)));
}

export function loadTenseFocus(storage, available) {
  try {
    const raw = JSON.parse(storage.getItem(TENSE_FOCUS_KEY));
    if (!Array.isArray(raw)) return null;
    const known = new Set(available);
    return raw.filter((id) => known.has(id));
  } catch { return null; }
}

export function saveTenseFocus(storage, ids) {
  try { storage.setItem(TENSE_FOCUS_KEY, JSON.stringify(ids)); return true; } catch { return false; }
}
