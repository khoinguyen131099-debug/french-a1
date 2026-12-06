import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lessonTag, grammarLessons, lessonFilters, filterByLesson } from '../app/js/core/grammar-lessons.js';

const lessons = [
  { id: 'l.mau', title_vi: 'Leçon mẫu: Căn hộ mới', steps: [{ grammar: 'g1' }, { practice: { grammar: 'g1' } }] },
  { id: 'l.35', title_vi: 'Leçon 35: Muốn thay đổi', steps: [{ grammar: 'g1' }, { practice: { lesson: 'l.35' } }, { practice: { grammar: 'g2' } }] },
  { id: 'l.x', title_vi: 'Không có dấu hai chấm', tag: 'L-X', steps: [] },
];
const topics = [{ id: 'g1' }, { id: 'g2' }, { id: 'g3' }];

test('thẻ Leçon: lấy trường tag, hoặc phần tiêu đề trước dấu ":"', () => {
  assert.equal(lessonTag(lessons[1]), 'Leçon 35');
  assert.equal(lessonTag(lessons[2]), 'L-X');
  assert.equal(lessonTag({ id: 'a', title_vi: 'Chỉ tiêu đề' }), 'Chỉ tiêu đề');
});

test('ngữ pháp thuộc Leçon: suy ra từ bước grammar và practice.grammar, không trùng', () => {
  const m = grammarLessons(lessons);
  assert.deepEqual(m.get('g1').map((l) => l.id), ['l.mau', 'l.35']);
  assert.deepEqual(m.get('g2').map((l) => l.tag), ['Leçon 35']);
  assert.equal(m.get('g3'), undefined);
});

test('lọc Leçon: có nút Tất cả, từng Leçon kèm số chủ đề, và Chưa thuộc Leçon', () => {
  const m = grammarLessons(lessons);
  const f = lessonFilters(topics, m);
  assert.deepEqual(f.map((x) => [x.id, x.count]), [['all', 3], ['l.mau', 1], ['l.35', 2], ['none', 1]]);
  assert.deepEqual(filterByLesson(topics, m, 'l.35').map((t) => t.id), ['g1', 'g2']);
  assert.deepEqual(filterByLesson(topics, m, 'none').map((t) => t.id), ['g3']);
  assert.equal(filterByLesson(topics, m, 'all').length, 3);
});
