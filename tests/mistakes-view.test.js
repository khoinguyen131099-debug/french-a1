import { test } from 'node:test';
import assert from 'node:assert/strict';
import { summarize, filterMistakes } from '../app/js/views/mistakes.js';
import { CATEGORIES } from '../app/js/core/mistakes.js';

const m = (category, severity, updatedAt, n) => ({ id: `x${n}|${severity}`, itemId: `x${n}`, category, severity, updatedAt });
const list = [
  m('accent', 'half', 1, 1), m('spelling', 'wrong', 2, 2), m('conjugation', 'wrong', 3, 3),
  m('grammar', 'wrong', 4, 4), m('wrong', 'wrong', 5, 5), m('grammar', 'wrong', 6, 6),
];

test('tổng hợp: đủ 5 nhóm, kể cả "wrong" chưa phân loại', () => {
  const s = summarize(list);
  assert.equal(s.total, 6);
  assert.deepEqual(s.byCategory, { accent: 1, spelling: 1, conjugation: 1, grammar: 2, wrong: 1 });
  assert.deepEqual(s.bySeverity, { wrong: 5, half: 1 });
  assert.equal(Object.values(s.byCategory).reduce((a, b) => a + b, 0), s.total);
  assert.deepEqual(Object.keys(s.byCategory), CATEGORIES);
});

test('tổng hợp: danh sách rỗng', () => {
  assert.equal(summarize([]).total, 0);
});

test('lọc theo nhóm lỗi, gồm nhóm chưa phân loại', () => {
  assert.equal(filterMistakes(list, { category: 'grammar' }).length, 2);
  const w = filterMistakes(list, { category: 'wrong' });
  assert.equal(w.length, 1);
  assert.equal(w[0].itemId, 'x5');
});

test('lọc theo wrong/half và kết hợp hai bộ lọc', () => {
  assert.equal(filterMistakes(list, { severity: 'half' }).length, 1);
  assert.equal(filterMistakes(list, { severity: 'wrong' }).length, 5);
  assert.equal(filterMistakes(list, { category: 'accent', severity: 'wrong' }).length, 0);
  assert.equal(filterMistakes(list).length, 6);
});

test('sắp xếp mới cập nhật nhất lên trước và không đổi mảng gốc', () => {
  const copy = [...list];
  assert.deepEqual(filterMistakes(list).map((x) => x.updatedAt), [6, 5, 4, 3, 2, 1]);
  assert.deepEqual(list, copy);
});
