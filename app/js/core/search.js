// Tìm kiếm chung: từ vựng, động từ, ngữ pháp. Hàm thuần, không đụng DOM.
import { normalize, stripAccents } from './grader.js';
import { searchVocab } from './vocab-filter.js';
import { searchVerbs } from './verb-filter.js';

const fold = (s) => stripAccents(normalize(s));

// Câu trích ngắn quanh chỗ khớp trong đoạn văn của ngữ pháp, để người học thấy vì sao mục này khớp.
function snippet(text, q) {
  const i = fold(text).indexOf(q);
  if (i < 0) return '';
  const from = Math.max(0, i - 25);
  return (from > 0 ? '…' : '') + text.slice(from, i + q.length + 60).trim() + (i + q.length + 60 < text.length ? '…' : '');
}

// Một chủ đề ngữ pháp khớp khi tiêu đề, tên mục, đoạn giải thích hoặc ví dụ có chứa từ khóa.
export function searchGrammar(topics, query) {
  const q = fold(query);
  if (!q) return [];
  const out = [];
  for (const t of topics) {
    if ([t.title_vi, t.title_fr].some((s) => s && fold(s).includes(q))) { out.push({ topic: t, hint: '' }); continue; }
    const texts = (t.sections || []).flatMap((s) => [s.h, ...(s.p || []), ...(s.examples || []).flatMap((e) => [e.fr, e.vi])]);
    const hit = texts.find((s) => s && fold(s).includes(q));
    if (hit) out.push({ topic: t, hint: snippet(hit, q) });
  }
  return out;
}

// Tìm trong mọi loại nội dung. Từ khóa rỗng thì không trả gì (khác với màn hình danh sách).
export function searchAll(content, query) {
  if (!fold(query)) return { vocab: [], verbs: [], grammar: [], total: 0 };
  const vocab = searchVocab(content.items({ type: 'vocab' }), query);
  const verbs = searchVerbs(content.items({ type: 'verbs' }), query);
  const grammar = searchGrammar(content.items({ type: 'grammar' }), query);
  return { vocab, verbs, grammar, total: vocab.length + verbs.length + grammar.length };
}
