import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdtempSync, cpSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { compareFr, sortAlpha } from '../app/js/core/alpha.js';
import { ALPHA_KEY } from '../app/js/core/content.js';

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
  for (const [file, key] of [['vocab.json', ALPHA_KEY.vocab], ['verbs.json', ALPHA_KEY.verbs]]) {
    const items = read(file);
    const sorted = sortAlpha(items, key).map((x) => x.id);
    assert.deepEqual(items.map((x) => x.id), sorted, `${file} chưa xếp A–Z: chạy: npm run sort-content`);
  }
});

test('npm run sort-content: mục thêm sai chỗ được xếp lại, nội dung giữ nguyên, chạy lại không đổi', () => {
  const dir = mkdtempSync(join(tmpdir(), 'fr-content-'));
  try {
    cpSync(new URL('../app/content/', import.meta.url), dir, { recursive: true });
    const vocabFile = join(dir, 'a1', 'vocab.json');
    const lines = readFileSync(vocabFile, 'utf8').split('\n');
    const at = lines.findIndex((l) => l.trim().startsWith('{ "id"'));
    const last = lines.map((l, i) => (l.trim().startsWith('{ "id"') ? i : -1)).filter((i) => i >= 0).pop();
    const extra = '    { "id": "a1.vocab.zzz-test", "fr": "abeille", "article": "la", "gender": "f", "pos": "n", "vi": "con ong", "example": { "fr": "Une abeille.", "vi": "Một con ong." }, "level": "A1" }';
    lines[last] += ',';
    lines.splice(last + 1, 0, extra); // thêm ở cuối, sai chỗ
    writeFileSync(vocabFile, lines.join('\n'));
    const before = JSON.parse(readFileSync(vocabFile, 'utf8')).items;
    assert.notDeepEqual(before.map((x) => x.id), sortAlpha(before, 'fr').map((x) => x.id));
    const run = () => execFileSync(process.execPath, [new URL('../scripts/sort-content.mjs', import.meta.url).pathname, dir], { encoding: 'utf8' });
    assert.match(run(), /Đã xếp lại a1\/vocab\.json/);
    const after = JSON.parse(readFileSync(vocabFile, 'utf8')).items;
    assert.deepEqual(after.map((x) => x.id), sortAlpha(before, 'fr').map((x) => x.id));
    assert.equal(after.length, before.length);
    assert.deepEqual(Object.fromEntries(after.map((x) => [x.id, x])), Object.fromEntries(before.map((x) => [x.id, x])));
    const text = readFileSync(vocabFile, 'utf8');
    assert.match(run(), /không đổi gì/);
    assert.equal(readFileSync(vocabFile, 'utf8'), text);
    assert.ok(at >= 0);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
