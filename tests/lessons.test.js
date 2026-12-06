import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadProgress, doneCount, isDone, nextStep, markDone, resetLesson, stepExercises, lessonPrompt } from '../app/js/core/lessons.js';

const read = (p) => JSON.parse(readFileSync(new URL('../app/content/' + p, import.meta.url), 'utf8'));
const lessons = read('a1/lessons.json').items;
const grammarIds = new Set(read('a1/grammar.json').items.map((g) => g.id));
const exercises = read('a1/exercises.json').items;
const mem = () => { const m = {}; return { getItem: (k) => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: (k) => { delete m[k]; } }; };
const L = { id: 'l1', steps: [{ id: 'a' }, { id: 'b' }, { id: 'c' }] };

test('nội dung Leçon: mỗi bài có tiêu đề, bước có mã duy nhất, tiêu đề và lời thầy; tham chiếu tồn tại', () => {
  assert.ok(lessons.length >= 1);
  const ids = new Set();
  for (const l of lessons) {
    assert.ok(l.id && !ids.has(l.id) && l.title_vi && l.title_fr && l.steps.length >= 3, l.id); ids.add(l.id);
    const sids = new Set();
    for (const s of l.steps) {
      assert.ok(s.id && !sids.has(s.id) && s.title, l.id + ' ' + s.id); sids.add(s.id);
      assert.ok((s.say && s.say.length) || s.words || s.lines || s.examples || s.table || s.checklist, `${l.id}/${s.id} không có nội dung`);
      if (s.grammar) assert.ok(grammarIds.has(s.grammar), `${l.id}/${s.id}: chủ đề ngữ pháp không tồn tại`);
      if (s.practice) assert.ok(stepExercises(exercises, s.practice).filter((e) => !e.demo).length >= 1, `${l.id}/${s.id}: bước luyện tập không có bài tập`);
      for (const w of s.words || []) assert.ok(w.fr && w.vi, `${l.id}/${s.id}: từ thiếu nghĩa`);
      for (const x of s.lines || []) assert.ok(x.who && x.fr && x.vi, `${l.id}/${s.id}: câu hội thoại thiếu`);
    }
  }
  for (const e of exercises.filter((x) => x.lesson)) assert.ok(lessons.some((l) => l.id === e.lesson), e.id + ' gắn với Leçon không tồn tại');
});

test('tiến độ Leçon: đánh dấu bước, đếm, bước tiếp theo, xóa; bước đã bị xóa khỏi bài không tính', () => {
  const st = mem();
  assert.deepEqual(loadProgress(st), {});
  assert.equal(nextStep(loadProgress(st), L), 0);
  assert.ok(markDone(st, L, 'a')); markDone(st, L, 'a'); markDone(st, L, 'b');
  const p = loadProgress(st);
  assert.equal(doneCount(p, L), 2); assert.ok(isDone(p, L, 'a')); assert.ok(!isDone(p, L, 'c'));
  assert.equal(nextStep(p, L), 2);
  markDone(st, L, 'c'); assert.equal(nextStep(loadProgress(st), L), 0); // xong hết thì quay về 0
  assert.equal(doneCount(loadProgress(st), { ...L, steps: [{ id: 'a' }] }), 1);
  resetLesson(st, L); assert.equal(doneCount(loadProgress(st), L), 0);
  st.setItem('french-a1-lessons', '{lỗi'); assert.deepEqual(loadProgress(st), {});
  assert.equal(markDone({ getItem: () => null, setItem: () => { throw new Error('đầy'); } }, L, 'a'), false);
});

test('bước luyện tập: lấy bài theo chủ đề hoặc theo Leçon', () => {
  const ex = [{ id: '1', grammar: 'g' }, { id: '2', lesson: 'l1' }, { id: '3' }];
  assert.deepEqual(stepExercises(ex, { grammar: 'g' }).map((e) => e.id), ['1']);
  assert.deepEqual(stepExercises(ex, { lesson: 'l1' }).map((e) => e.id), ['2']);
  assert.deepEqual(stepExercises(ex, null), []);
});

test('lời nhắn "Hỏi thầy": đóng vai thầy, nêu bước đang học và kèm nội dung bước', () => {
  const l = { title_vi: 'Bài 1', title_fr: 'Leçon 1', steps: [{ title: 'Từ mới', say: ['Đọc to nhé'], words: [{ fr: 'un mur', vi: 'bức tường' }] }] };
  const t = lessonPrompt(l, 0);
  assert.match(t, /đóng vai người thầy/); assert.match(t, /bước 1\/1: Từ mới/); assert.match(t, /un mur: bức tường/); assert.match(t, /Đọc to nhé/);
});

test('lời thầy: dấu ** thành cặp trong mọi Leçon; Leçon 35 có từ in đậm', () => {
  for (const l of lessons) for (const st of l.steps) for (const t of st.say || []) assert.equal(t.split('**').length % 2, 1, l.id + ' ' + st.id + ': ** không thành cặp');
  const l35 = lessons.find((x) => x.id === 'a1.lesson.35');
  assert.ok(l35.steps.some((st) => (st.say || []).some((t) => t.includes('**'))), 'Leçon 35 có từ in đậm');
});
