// Phân loại thì và tìm động từ. Hàm thuần, không đụng DOM.
import { normalize, stripAccents } from './grader.js';

// Danh mục thì theo thứ tự học. `soon: true` = chưa có dữ liệu, hiện ra để người học biết lộ trình.
export const TENSE_CATALOG = [
  { id: 'present', label: 'Hiện tại (présent)', note: 'A1' },
  { id: 'futur_proche', label: 'Tương lai gần (futur proche)', note: 'A1.9' },
  { id: 'passe_compose', label: 'Quá khứ kép (passé composé)', note: 'A2.2' },
  { id: 'imparfait', label: 'Quá khứ chưa hoàn thành (imparfait)', note: 'A2.8' },
  { id: 'futur_simple', label: 'Tương lai đơn (futur simple)', note: 'A2.9' },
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
    const forms = Object.values((v.tenses && v.tenses[tense]) || {});
    return [v.inf, v.vi, ...forms].some((s) => fold(s).includes(q));
  });
}
