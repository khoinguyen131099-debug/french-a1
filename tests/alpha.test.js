import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { compareFr, sortAlpha } from '../app/js/core/alpha.js';

const read = (f) => JSON.parse(readFileSync(new URL('../app/content/a1/' + f, import.meta.url), 'utf8')).items;

test('xếp theo bảng chữ cái tiếng Pháp: dấu và chữ hoa không làm lệch vị trí', () => {
  const sorted = ['zèbre', 'être', 'étudier', 'école', 'Eau', 'aller', 'à bientôt', 'avoir', 'œuf', 'sœur', 'soleil'].sort(compareFr);
  assert.deepEqual(sorted, ['à bientôt', 'aller', 'avoir', 'Eau', 'école', 'être', 'étudier', 'œuf', 'sœur', 'soleil', 'zèbre']);
  assert.ok(compareFr('être', 'étudier') < 0);
  assert.ok(compareFr('étudier', 'faire') < 0);
});

test('sortAlpha: không đổi mảng gốc, trùng khóa thì theo id', () => {
  const src = [{ id: 'b', fr: 'cote' }, { id: 'a', fr: 'cote' }, { id: 'c', fr: 'ami' }];
  const out = sortAlpha(src, 'fr');
  assert.deepEqual(out.map((x) => x.id), ['c', 'a', 'b']);
  assert.deepEqual(src.map((x) => x.id), ['b', 'a', 'c']);
});

test('file dữ liệu từ vựng và động từ đã xếp A–Z (từ thêm mới phải đúng chỗ)', () => {
  for (const [file, key] of [['vocab.json', 'fr'], ['verbs.json', 'inf']]) {
    const items = read(file);
    const sorted = sortAlpha(items, key).map((x) => x.id);
    assert.deepEqual(items.map((x) => x.id), sorted, `${file} chưa xếp A–Z: hãy đặt từ mới đúng vị trí theo "${key}"`);
  }
});
