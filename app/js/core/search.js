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

// ---- Gợi ý khi gõ (ô tìm kiếm thả xuống) ----
const SUGGEST_MAX = 10;
const withArt = (v) => (v.article ? `${v.elision ? "l'" : v.article + ' '}${v.fr}` : v.fr);

// Độ khớp: 0 = trùng hoàn toàn với tên, 1 = bắt đầu bằng từ khóa, 2 = chỉ chứa từ khóa.
function rank(names, q) {
  const f = names.filter(Boolean).map(fold);
  if (f.some((n) => n === q)) return 0;
  if (f.some((n) => n.startsWith(q))) return 1;
  return 2;
}

// Danh sách phẳng, đã xếp thứ tự: mục đứng đầu là nơi nhấn Enter sẽ đến. Mỗi mục có href để chuyển tới;
// từ vựng chưa có trang riêng nên kèm focus (mở danh sách từ vựng và nhấn mạnh từ đó).
export function suggest(content, query, max = SUGGEST_MAX) {
  const q = fold(query);
  if (!q) return [];
  const r = searchAll(content, query);
  const rows = [
    ...r.verbs.map((v) => ({ kind: 'verb', id: v.id, title: v.inf, sub: v.vi, href: '#/verbs', focus: { kind: 'verb', id: v.id, query: v.inf, level: v.level }, score: rank([v.inf, v.sort], q) })),
    ...r.vocab.map((v) => ({ kind: 'vocab', id: v.id, title: withArt(v), sub: v.vi, href: '#/flashcards', focus: { kind: 'vocab', id: v.id, query: v.fr, level: v.level }, score: rank([v.fr, withArt(v), v.vi], q) })),
    ...r.grammar.map(({ topic, hint }) => ({ kind: 'grammar', id: topic.id, title: topic.title_vi, sub: hint, href: '#/grammar', focus: { kind: 'grammar', id: topic.id }, score: rank([topic.title_vi, topic.title_fr], q) })),
  ];
  // sort ổn định: cùng độ khớp thì giữ thứ tự động từ, từ vựng, ngữ pháp như đã xếp ở trên
  return rows.map((row, i) => [row, i]).sort((a, b) => a[0].score - b[0].score || a[1] - b[1]).map(([row]) => row).slice(0, max);
}

// Từ vựng được chọn từ gợi ý: nhớ một lần cho màn Thẻ từ vựng đọc (qua sessionStorage), đọc xong thì xóa.
const FOCUS_KEY = 'french-a1-vocab-focus';
export function setVocabFocus(focus) { try { window.sessionStorage.setItem(FOCUS_KEY, JSON.stringify(focus)); } catch { /* bỏ qua */ } }
// Mục chọn từ ô tìm kiếm (từ vựng, động từ, ngữ pháp): màn danh sách tương ứng đọc đúng loại của mình rồi xóa.
export function takeFocus(kind) {
  try {
    const raw = window.sessionStorage.getItem(FOCUS_KEY);
    const f = raw ? JSON.parse(raw) : null;
    if (!f || typeof f.id !== 'string' || (f.kind || 'vocab') !== kind) return null;
    window.sessionStorage.removeItem(FOCUS_KEY);
    return kind === 'grammar' || typeof f.query === 'string' ? f : null;
  } catch { return null; }
}
export const takeVocabFocus = () => takeFocus('vocab');
