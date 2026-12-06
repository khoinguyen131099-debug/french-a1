import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lessonTag, grammarLessons, lessonFilters, filterByLesson, lessonNumber, sortLessons, searchLessons, sortTopicsByLesson } from '../app/js/core/grammar-lessons.js';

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
  assert.deepEqual(f.map((x) => [x.id, x.count]), [['all', 3], ['l.35', 2], ['l.mau', 1], ['none', 1]]);
  assert.deepEqual(filterByLesson(topics, m, 'l.35').map((t) => t.id), ['g1', 'g2']);
  assert.deepEqual(filterByLesson(topics, m, 'none').map((t) => t.id), ['g3']);
  assert.equal(filterByLesson(topics, m, 'all').length, 3);
});

test('Leçon xếp từ bé đến lớn theo số, bài không số xếp sau; tìm theo số hoặc chữ', () => {
  const L = [{ id: 'a', title_vi: 'Leçon 10: C' }, { id: 'm', title_vi: 'Leçon mẫu' }, { id: 'b', title_vi: 'Leçon 2: B', summary: 'Hỏi đường' }, { id: 'c', title_vi: 'Leçon 1: A' }];
  assert.equal(lessonNumber(L[0]), 10);
  assert.deepEqual(sortLessons(L).map((x) => x.id), ['c', 'b', 'a', 'm']);
  assert.deepEqual(searchLessons(L, '10').map((x) => x.id), ['a']);
  assert.deepEqual(searchLessons(L, 'hoi', (x) => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()).map((x) => x.id), ['b']);
  assert.equal(searchLessons(L, '  ').length, 4);
});

test('xếp chủ đề theo thứ tự Leçon: Leçon bé trước, chưa thuộc Leçon cuối, ổn định', () => {
  const ls = [
    { id: 'l.10', title_vi: 'Leçon 10: A', steps: [{ grammar: 'b' }, { grammar: 'c' }] },
    { id: 'l.2', title_vi: 'Leçon 2: B', steps: [{ grammar: 'c' }, { grammar: 'd' }] },
    { id: 'l.mau', title_vi: 'Leçon mẫu: C', steps: [{ grammar: 'e' }] },
  ];
  const m = grammarLessons(ls);
  const ts = ['a', 'b', 'c', 'd', 'e', 'f'].map((id) => ({ id }));
  assert.deepEqual(sortTopicsByLesson(ts, m).map((t) => t.id), ['c', 'd', 'b', 'e', 'a', 'f']);
});

test('lọc nhiều Leçon và xếp giảm dần', () => {
  const ls = [
    { id: 'l.10', title_vi: 'Leçon 10: A', steps: [{ grammar: 'b' }] },
    { id: 'l.2', title_vi: 'Leçon 2: B', steps: [{ grammar: 'c' }] },
  ];
  const m = grammarLessons(ls);
  const ts = ['a', 'b', 'c'].map((id) => ({ id }));
  assert.deepEqual(filterByLesson(ts, m, ['l.10', 'l.2']).map((t) => t.id), ['b', 'c']);
  assert.deepEqual(filterByLesson(ts, m, ['l.10', 'none']).map((t) => t.id), ['a', 'b']);
  assert.deepEqual(filterByLesson(ts, m, []).map((t) => t.id), ['a', 'b', 'c']);
  assert.deepEqual(sortTopicsByLesson(ts, m, true).map((t) => t.id), ['b', 'c', 'a']);
  assert.deepEqual(sortTopicsByLesson(ts, m, false).map((t) => t.id), ['c', 'b', 'a']);
});
