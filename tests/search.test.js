import { test } from 'node:test';
import assert from 'node:assert/strict';
import { searchAll, searchGrammar } from '../app/js/core/search.js';

const vocab = [{ id: 'v1', fr: 'livre', article: 'le', vi: 'quyển sách', example: { fr: 'Le livre est grand.', vi: 'Quyển sách to.' } }];
const verbs = [{ id: 'e', inf: 'être', vi: 'thì, là', tenses: { present: { je: 'suis' }, futur_proche: { je: 'vais être' } } }];
const grammar = [{ id: 'g1', title_vi: 'Mạo từ', title_fr: 'Les articles', sections: [{ h: 'Xác định', p: ['Dùng le, la, les khi đã xác định.'], examples: [{ fr: 'Le chat dort.', vi: 'Con mèo ngủ.' }] }] }];
const content = { items: ({ type }) => ({ vocab, verbs, grammar }[type] || []) };

test('tìm chung: từ khóa rỗng không trả gì', () => {
  assert.equal(searchAll(content, '  ').total, 0);
});

test('tìm chung: gom kết quả từ vựng, động từ, ngữ pháp, không cần dấu', () => {
  const r = searchAll(content, 'etre');
  assert.deepEqual(r.verbs.map((v) => v.id), ['e']);
  assert.equal(r.vocab.length, 0);
  assert.equal(searchAll(content, 'sach').vocab.length, 1);
  assert.equal(searchAll(content, 'mao tu').grammar.length, 1);
});

test('tìm chung: động từ khớp ở mọi thì, không chỉ hiện tại', () => {
  assert.equal(searchAll(content, 'vais').verbs.length, 1);
});

test('ngữ pháp: khớp trong đoạn giải thích thì có câu trích, khớp tiêu đề thì không', () => {
  const [byBody] = searchGrammar(grammar, 'đã xác định');
  assert.ok(byBody.hint.includes('xác định'));
  assert.equal(searchGrammar(grammar, 'articles')[0].hint, '');
  assert.deepEqual(searchGrammar(grammar, 'zzz'), []);
});

test('gợi ý: mục trùng tên đứng đầu, mỗi mục có đích đến; từ vựng kèm focus', async () => {
  const { suggest } = await import('../app/js/core/search.js');
  const vocab2 = [
    { id: 'v2', fr: 'livre', article: 'le', vi: 'quyển sách', level: 'A1' },
    { id: 'v3', fr: 'livrer', vi: 'giao hàng', level: 'A2' },
    { id: 'v4', fr: 'délivrer', vi: 'cấp phát', level: 'B1' },
  ];
  const c = { items: ({ type }) => ({ vocab: vocab2, verbs: [], grammar: [] }[type] || []) };
  const rows = suggest(c, 'livre');
  assert.deepEqual(rows.map((r) => r.id), ['v2', 'v3', 'v4'], 'trùng tên, rồi bắt đầu bằng, rồi chỉ chứa');
  assert.deepEqual([rows[0].href, rows[0].focus.id, rows[0].focus.query, rows[0].focus.level], ['#/flashcards', 'v2', 'livre', 'A1']);
  assert.equal(rows[0].title, 'le livre');
});

test('gợi ý: động từ và ngữ pháp có href riêng; từ khóa rỗng hoặc không có kết quả thì rỗng; giới hạn số gợi ý', async () => {
  const { suggest } = await import('../app/js/core/search.js');
  const r = suggest(content, 'etre');
  assert.equal(r[0].href, '#/verbs/e'); assert.equal(r[0].focus.kind, 'verb'); assert.equal(r[0].focus.id, 'e'); assert.equal(r[0].focus.query, r[0].title);
  assert.equal(suggest(content, 'mao tu')[0].href, '#/grammar/g1'); assert.deepEqual(suggest(content, 'mao tu')[0].focus, { kind: 'grammar', id: 'g1' });
  assert.deepEqual(suggest(content, ''), []);
  assert.deepEqual(suggest(content, 'zzzz'), []);
  const many = { items: ({ type }) => (type === 'vocab' ? Array.from({ length: 40 }, (_, i) => ({ id: 'x' + i, fr: 'chat' + i, vi: 'mèo' })) : []) };
  assert.equal(suggest(many, 'chat').length, 10);
  assert.equal(suggest(many, 'chat', 3).length, 3);
});

test('gợi ý động từ: khớp dạng chia thì chỉ rõ thì, ngôi và mở đúng chỗ; khớp tên thì mở đầu trang', async () => {
  const { suggest, verbLocation } = await import('../app/js/core/search.js');
  const etre = { id: 'e', inf: 'être', vi: 'thì, là', level: 'A1', tenses: { present: { je: 'suis', il: 'est' }, futur_simple: { je: 'serai', il: 'sera' } } };
  const c = { items: ({ type }) => ({ vocab: [], verbs: [etre], grammar: [] }[type] || []) };
  const [row] = suggest(c, 'sera');
  assert.equal(row.href, '#/verbs/e');
  assert.deepEqual([row.focus.tense, row.focus.person], ['futur_simple', 'il']);
  assert.ok(row.where.includes('Tương lai đơn') && row.line.text === 'il sera' && row.line.text.slice(row.line.start, row.line.end) === 'sera');
  assert.equal(verbLocation(etre, 'ser').person, 'je', 'chỉ chứa từ khóa thì lấy chỗ đầu tiên');
  const [byName] = suggest(c, 'etre');
  assert.equal(byName.focus.tense, undefined);
  assert.equal(byName.sub, 'thì, là');
});

test('gợi ý ngữ pháp: khớp trong nội dung thì kèm số mục và tên mục', async () => {
  const { suggest } = await import('../app/js/core/search.js');
  const c = { items: ({ type }) => ({ vocab: [], verbs: [], grammar }[type] || []) };
  const [row] = suggest(c, 'con meo');
  assert.equal(row.focus.section, 0);
  assert.equal(row.where, 'Mục "Xác định"');
  assert.ok(row.line.text.slice(row.line.start, row.line.end).toLowerCase().includes('mèo'.slice(0, 1)) || row.line.end > row.line.start);
});

test('dòng trích: tìm không dấu vẫn tô đúng chữ gốc có dấu, bỏ ký hiệu định dạng', async () => {
  const { findMatch, excerpt } = await import('../app/js/core/search.js');
  assert.deepEqual(findMatch('Voici l\'école.', 'ecole'), [8, 13]);
  const ex = excerpt('Sau **si** dùng {xanh:présent}, rồi ça fera un grand salon dài dòng dài dòng dài dòng dài dòng.', 'fera');
  assert.ok(!ex.text.includes('**') && !ex.text.includes('{'));
  assert.equal(ex.text.slice(ex.start, ex.end), 'fera');
  assert.equal(excerpt('không có', 'zzz'), null);
});

test('ngữ pháp: tìm thấy cả trong ô bảng, dòng trích chứa chữ đã gõ', async () => {
  const { searchGrammar } = await import('../app/js/core/search.js');
  const g = [{ id: 'g', title_vi: 'T', title_fr: 'T', sections: [{ h: 'Bất quy tắc', table: { head: ['Động từ', 'Gốc'], rows: [['faire', 'je ferai / il fera']] } }] }];
  const [r] = searchGrammar(g, 'fera');
  assert.equal(r.section, 0);
  assert.equal(r.excerpt.text.slice(r.excerpt.start, r.excerpt.end), 'fera');
});

test('chữ tô đen để tra: gộp khoảng trắng, bỏ dấu câu hai đầu, bỏ qua rỗng hoặc quá dài', async () => {
  const { selectionQuery } = await import('../app/js/core/search.js');
  assert.equal(selectionQuery('  ça   fera, '), 'ça fera');
  assert.equal(selectionQuery('« être »'), 'être');
  assert.equal(selectionQuery('123 ?'), '', 'chỉ có số thì không tra');
  assert.equal(selectionQuery('...'), '');
  assert.equal(selectionQuery('a'.repeat(61)), '');
  assert.equal(selectionQuery(null), '');
});

test('động từ: tìm được cả cụm kèm đại từ ("tu seras", "j\'achète", "elle sera")', async () => {
  const { suggest } = await import('../app/js/core/search.js');
  const vs = [
    { id: 'e', inf: 'être', vi: 'thì, là', level: 'A1', tenses: { present: { je: 'suis' }, futur_simple: { tu: 'seras', il: 'sera' } } },
    { id: 'a', inf: 'acheter', vi: 'mua', level: 'A1', tenses: { present: { je: 'achète' } } },
  ];
  const c = { items: ({ type }) => ({ vocab: [], verbs: vs, grammar: [] }[type] || []) };
  const t = suggest(c, 'tu seras')[0];
  assert.equal(t.id, 'e'); assert.deepEqual([t.focus.tense, t.focus.person], ['futur_simple', 'tu']);
  assert.equal(t.line.text.slice(t.line.start, t.line.end), 'tu seras');
  const el = suggest(c, 'elle sera')[0];
  assert.equal(el.focus.person, 'il'); assert.equal(el.line.text, 'elle sera');
  assert.equal(suggest(c, "j'achète")[0].id, 'a');
  assert.equal(suggest(c, 'tu achète').length, 0, 'sai ngôi thì không khớp');
});
