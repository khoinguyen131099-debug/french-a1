import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TENSE_CATALOG, tensesAvailable, searchVerbs } from '../app/js/core/verb-filter.js';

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

test('phân loại thì: présent, futur proche và passé composé có dữ liệu, danh mục có thứ tự và id duy nhất', () => {
  assert.deepEqual([...tensesAvailable(verbs)].sort(), ['futur_proche', 'passe_compose', 'present']);
  assert.equal(new Set(TENSE_CATALOG.map((t) => t.id)).size, TENSE_CATALOG.length);
  assert.equal(TENSE_CATALOG[0].id, 'present');
});
