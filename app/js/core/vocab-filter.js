// Tìm từ vựng trong chế độ danh sách. Hàm thuần, không đụng DOM.
import { normalize, stripAccents } from './grader.js';

const fold = (s) => stripAccents(normalize(s));

// Tìm theo từ tiếng Pháp (có hoặc không mạo từ), nghĩa tiếng Việt hoặc câu ví dụ; không phân biệt hoa thường và dấu.
export function searchVocab(items, query) {
  const q = fold(query);
  if (!q) return items;
  return items.filter((v) => {
    const parts = [v.fr, v.article ? `${v.article} ${v.fr}` : '', v.elision && v.article ? `l'${v.fr}` : '', v.vi, v.example && v.example.fr, v.example && v.example.vi];
    return parts.some((s) => s && fold(s).includes(q));
  });
}

export const POS_VI = { n: 'danh từ', adj: 'tính từ', adv: 'trạng từ', num: 'số từ', expr: 'cụm từ', interj: 'thán từ' };
