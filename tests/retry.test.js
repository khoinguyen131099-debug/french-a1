import { test } from 'node:test';
import assert from 'node:assert/strict';
import { retryQueue } from '../app/js/views/retry.js';

const ex = (id) => ({ id, answers: ['x'] });
const exercises = ['a', 'b', 'c', 'd'].map(ex);
const m = (itemId, category, severity, updatedAt) => ({ id: `${itemId}|${severity}`, itemId, category, severity, updatedAt });
const list = [m('a', 'grammar', 'wrong', 1), m('b', 'accent', 'half', 2), m('c', 'conjugation', 'wrong', 3), m('b', 'spelling', 'wrong', 4), m('gone', 'wrong', 'wrong', 5)];
const ids = (q) => q.map((e) => e.id);

test('luyện lại một câu: đúng câu được chọn', () => {
  assert.deepEqual(ids(retryQueue(list, exercises, ['item', 'c'])), ['c']);
});

test('luyện lại theo bộ lọc: nhóm, mức độ và không lọc', () => {
  assert.deepEqual(ids(retryQueue(list, exercises, ['grammar', 'all'])), ['a']);
  assert.deepEqual(ids(retryQueue(list, exercises, ['all', 'half'])), ['b']);
  assert.deepEqual(ids(retryQueue(list, exercises, ['wrong', 'wrong'])), []); // câu không còn trong nội dung bị bỏ qua
});

test('không trùng câu khi cùng itemId có cả lỗi sai và nửa điểm; mới nhất trước', () => {
  assert.deepEqual(ids(retryQueue(list, exercises, ['all', 'all'])), ['b', 'c', 'a']);
});

test('không tạo câu mới: itemId lạ cho hàng đợi rỗng', () => {
  assert.deepEqual(retryQueue(list, exercises, ['item', 'zzz']), []);
  assert.deepEqual(retryQueue([], exercises, ['all', 'all']), []);
});

test('hàng đợi đến hạn dùng đúng danh sách của lịch ôn', async () => {
  const { dueQueue } = await import('../app/js/views/retry.js');
  const now = new Date(2026, 2, 20, 12).getTime();
  const prog = [{ itemId: 'a', box: 1, correct: 1, wrong: 0, lastSeen: new Date(2026, 2, 10).getTime(), updatedAt: 1 },
    { itemId: 'b', box: 5, correct: 1, wrong: 0, lastSeen: now, updatedAt: 1 }];
  assert.deepEqual(dueQueue(exercises, prog, now).map((e) => e.id), ['a']);
});

test('luyện lại lỗi cũ của bài đã loại: từ vocab gốc, hoặc dựng từ bản ghi khi thiếu vocab', () => {
  const retired = [{ id: 'a1.vocab.lundi.def', answers: ['le'], wrong: { la: { kind: 'grammar', why: 'w' } } }];
  const mk = (itemId) => ({ ...m(itemId, 'grammar', 'wrong', 9), type: 'articles', prompt_vi: 'P', text: '___ x', expected: ['le'], explain: 'E' });
  const l = [mk('a1.vocab.lundi.def'), mk('a1.vocab.madame.indef'), mk('a1.vocab.zzz.def')];
  const q = retryQueue(l, exercises, ['all', 'all'], retired);
  assert.deepEqual(ids(q), ['a1.vocab.lundi.def', 'a1.vocab.madame.indef']);
  assert.ok(q[0].wrong.la);                 // từ vocab gốc
  assert.deepEqual(q[1].answers, ['le']);   // dựng tối thiểu từ bản ghi
  assert.deepEqual(ids(retryQueue(l, exercises, ['item', 'a1.vocab.madame.indef'])), ['a1.vocab.madame.indef']);
  assert.deepEqual(ids(retryQueue([{ ...mk('a1.vocab.lundi.def'), expected: [] }], exercises, ['all', 'all'])), []);
});
