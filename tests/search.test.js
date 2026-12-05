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
