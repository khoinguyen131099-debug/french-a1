import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildExercises } from '../app/js/core/exercises.js';
import { TENSE_CATALOG, tensesAvailable, searchVerbs, exercisesForVerbs, exercisesFor, loadFocus, saveFocus, FOCUS_KEY, loadTenseFocus, saveTenseFocus, TENSE_FOCUS_KEY } from '../app/js/core/verb-filter.js';

const verbs = JSON.parse(readFileSync(new URL('../app/content/a1/verbs.json', import.meta.url), 'utf8')).items;

test('tìm động từ: nguyên mẫu, nghĩa, dạng chia, không phân biệt dấu/hoa thường', () => {
  const ids = (q, t = 'present') => searchVerbs(verbs, q, t).map((v) => v.id);
  assert.deepEqual(ids('ETRE'), ['a1.verb.etre']);
  assert.ok(ids('être').includes('a1.verb.etre'));
  assert.ok(ids('etudier').includes('a1.verb.etudier'));
  assert.ok(ids('uống').includes('a1.verb.boire'));
  assert.ok(ids('vais').includes('a1.verb.aller'));
  assert.equal(ids('').length, verbs.length);
  assert.deepEqual(ids('zzzz'), []);
  assert.deepEqual(ids('vais', 'passe_compose'), []);
  assert.ok(ids('vais parler', 'futur_proche').includes('a1.verb.parler'));
  assert.deepEqual(ids('vais parler'), []);
});

test('phân loại thì: cả 5 thì có dữ liệu, danh mục có thứ tự và id duy nhất', () => {
  assert.deepEqual([...tensesAvailable(verbs)].sort(), ['futur_proche', 'futur_simple', 'imparfait', 'passe_compose', 'present']);
  assert.equal(new Set(TENSE_CATALOG.map((t) => t.id)).size, TENSE_CATALOG.length);
  assert.equal(TENSE_CATALOG[0].id, 'present');
});

test('chọn động từ cần luyện: lọc bài theo verbId, null = tất cả', () => {
  const content = { items: ({ type }) => (type === 'verbs' ? verbs : []) };
  const pool = buildExercises(content).verb;
  assert.ok(pool.every((e) => e.verbId && e.id.startsWith(e.verbId + '.')));
  assert.equal(exercisesForVerbs(pool, null).length, pool.length);
  const some = exercisesForVerbs(pool, ['a1.verb.aller', 'a1.verb.finir']);
  assert.equal(some.length, 2 * 30);
  assert.ok(some.every((e) => ['a1.verb.aller', 'a1.verb.finir'].includes(e.verbId)));
  assert.deepEqual(exercisesForVerbs(pool, []), []);
});

test('nhớ lựa chọn: bỏ id không còn tồn tại, dữ liệu hỏng trả null', () => {
  const m = {}; const st = { getItem: (k) => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = v; } };
  assert.equal(loadFocus(st, verbs), null);
  assert.equal(saveFocus(st, ['a1.verb.aller', 'a1.verb.da-xoa']), true);
  assert.deepEqual(loadFocus(st, verbs), ['a1.verb.aller']);
  m[FOCUS_KEY] = '{hỏng';
  assert.equal(loadFocus(st, verbs), null);
  assert.equal(loadFocus(null, verbs), null);
  assert.equal(saveFocus({ setItem() { throw new Error('đầy'); } }, []), false);
});

test('chọn thì cần luyện: lọc theo cả động từ và thì', () => {
  const content = { items: ({ type }) => (type === 'verbs' ? verbs : []) };
  const pool = buildExercises(content).verb;
  assert.ok(pool.every((e) => e.tense && e.id.includes('.' + e.tense + '.')));
  assert.equal(exercisesFor(pool, null, null).length, pool.length);
  assert.equal(exercisesFor(pool, null, ['present']).length, verbs.length * 6);
  const one = exercisesFor(pool, ['a1.verb.aller'], ['futur_proche', 'passe_compose']);
  assert.equal(one.length, 12);
  assert.ok(one.every((e) => e.verbId === 'a1.verb.aller' && e.tense !== 'present'));
  assert.deepEqual(exercisesFor(pool, ['a1.verb.aller'], []), []);
});

test('nhớ thì đã chọn: bỏ thì không còn, dữ liệu hỏng trả null', () => {
  const m = {}; const st = { getItem: (k) => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = v; } };
  assert.equal(loadTenseFocus(st, ['present']), null);
  saveTenseFocus(st, ['present', 'khong-co']);
  assert.deepEqual(loadTenseFocus(st, ['present', 'futur_proche']), ['present']);
  m[TENSE_FOCUS_KEY] = 'hỏng';
  assert.equal(loadTenseFocus(st, ['present']), null);
});

test('tìm khi không chỉ định thì: khớp dạng chia ở mọi thì', () => {
  const ids = (q) => searchVerbs(verbs, q).map((v) => v.id);
  assert.ok(ids('étions').includes('a1.verb.etre'));      // imparfait
  assert.ok(ids('vais parler').includes('a1.verb.parler')); // futur proche
  assert.ok(ids('ai parle').includes('a1.verb.parler'));   // passé composé
  assert.ok(ids('uống').includes('a1.verb.boire'));
  assert.equal(ids('').length, verbs.length);
  assert.deepEqual(ids('zzzz'), []);
});

test('tìm động từ cả theo dạng viết thay thế (alt)', () => {
  assert.ok(searchVerbs(verbs, 'essayes', 'present').some((v) => v.id === 'a1.verb.essayer'));
  assert.ok(searchVerbs(verbs, 'payerai').some((v) => v.id === 'a1.verb.payer'));
});
