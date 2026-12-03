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
