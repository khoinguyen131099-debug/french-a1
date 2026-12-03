import { test } from 'node:test';
import assert from 'node:assert/strict';
import { searchVocab } from '../app/js/core/vocab-filter.js';

const items = [
  { id: 'a', fr: 'livre', article: 'le', vi: 'quyển sách', example: { fr: 'Le livre est grand.', vi: 'Quyển sách to.' } },
  { id: 'b', fr: 'école', article: 'la', elision: true, vi: 'trường học', example: { fr: "Voici l'école.", vi: 'Đây là trường học.' } },
  { id: 'c', fr: 'eau', article: 'le', elision: true, vi: 'nước', example: { fr: "J'ai de l'eau.", vi: 'Tôi có nước.' } },
];
const ids = (q) => searchVocab(items, q).map((x) => x.id);

test('tìm từ vựng: rỗng thì trả lại tất cả', () => {
  assert.deepEqual(ids(''), ['a', 'b', 'c']);
  assert.deepEqual(ids('   '), ['a', 'b', 'c']);
});

test('tìm từ vựng: theo từ Pháp, không phân biệt hoa thường và dấu', () => {
  assert.deepEqual(ids('LIVRE'), ['a']);
  assert.deepEqual(ids('ecole'), ['b']);
  assert.deepEqual(ids('école'), ['b']);
});

test('tìm từ vựng: theo mạo từ + từ, l\' + từ, nghĩa tiếng Việt (có hoặc không dấu) và câu ví dụ', () => {
  assert.deepEqual(ids('le livre'), ['a']);
  assert.deepEqual(ids("l'ecole"), ['b']);
  assert.deepEqual(ids('sách'), ['a']);
  assert.deepEqual(ids('sach'), ['a']);
  assert.deepEqual(ids('nuoc'), ['c']);
  assert.deepEqual(ids('est grand'), ['a']);
});

test('tìm từ vựng: không có kết quả thì trả mảng rỗng', () => {
  assert.deepEqual(ids('zzzz'), []);
});

test('lọc theo loại từ: tất cả giữ nguyên, một loại chỉ lấy loại đó', async () => {
  const { filterPos, posGroups, usablePos } = await import('../app/js/core/vocab-filter.js');
  const items = [{ pos: 'n' }, { pos: 'n' }, { pos: 'adj' }, { pos: 'num' }, { pos: 'zzz' }];
  assert.equal(filterPos(items, 'all'), items);
  assert.equal(filterPos(items, 'n').length, 2);
  assert.equal(filterPos(items, 'adv').length, 0);
  const g = posGroups(items);
  assert.deepEqual(g.map((x) => [x.pos, x.count]), [['all', 5], ['n', 2], ['adj', 1], ['adv', 0], ['num', 1], ['expr', 0], ['interj', 0], ['zzz', 1]]);
  assert.equal(g[0].label, 'Tất cả');
  assert.equal(g[1].label, 'Danh từ');
});

test('loại từ đã lưu mà không còn từ trong phạm vi đang xem thì về "Tất cả"', async () => {
  const { usablePos } = await import('../app/js/core/vocab-filter.js');
  assert.equal(usablePos([{ pos: 'n' }], 'adj'), 'all');
  assert.equal(usablePos([{ pos: 'adj' }], 'adj'), 'adj');
  assert.equal(usablePos([{ pos: 'n' }], null), 'all');
});
