import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseRich, plainRich } from '../app/js/core/rich.js';

test('rich: đậm, nghiêng, gạch chân, tô nền', () => {
  assert.deepEqual(parseRich('a **b** c'), [{ text: 'a ' }, { tag: 'b', kids: [{ text: 'b' }] }, { text: ' c' }]);
  assert.deepEqual(parseRich('*x* __y__ ==z=='), [{ tag: 'i', kids: [{ text: 'x' }] }, { text: ' ' }, { tag: 'u', kids: [{ text: 'y' }] }, { text: ' ' }, { tag: 'mark', kids: [{ text: 'z' }] }]);
});
test('rich: màu, lồng nhau, ký hiệu', () => {
  assert.deepEqual(parseRich('{đỏ:sai} {xanh:**đúng**}'), [{ tag: 'c', color: 'red', kids: [{ text: 'sai' }] }, { text: ' ' }, { tag: 'c', color: 'blue', kids: [{ tag: 'b', kids: [{ text: 'đúng' }] }] }]);
  assert.equal(plainRich(':ok: tốt :no: sai :arrow: tiếp'), '✓ tốt ✗ sai → tiếp');
});
test('rich: dấu mở không đóng giữ nguyên chữ; } lẻ giữ nguyên; không tạo HTML', () => {
  assert.equal(plainRich('2 * 3 và **dở'), '2 * 3 và **dở');
  assert.equal(plainRich('a } b'), 'a } b');
  assert.equal(plainRich('{đỏ:chưa đóng'), '{đỏ:chưa đóng');
  assert.equal(plainRich('<b>x</b> **y**'), '<b>x</b> y');
});
test('rich: mọi nội dung thật không còn dấu ** thừa sau khi phân tích', async () => {
  const { readFileSync } = await import('node:fs');
  for (const f of ['lessons', 'grammar', 'exercises']) {
    const txt = readFileSync(new URL('../app/content/a1/' + f + '.json', import.meta.url), 'utf8');
    const strs = []; JSON.parse(txt, (k, v) => { if (typeof v === 'string') strs.push(v); return v; });
    for (const t of strs) assert.ok(!plainRich(t).includes('**'), f + ': ' + t.slice(0, 60));
  }
});
