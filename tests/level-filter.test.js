import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, levelGroups, filterLevels, toggleLevel, loadLevels, saveLevels } from '../app/js/core/level-filter.js';

const items = [{ id: 1, level: 'A2' }, { id: 2, level: 'A1' }, { id: 3, level: 'A1' }, { id: 4 }];
const mem = () => { const m = {}; return { getItem: (k) => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = v; } }; };

test('nhóm trình độ: luôn có sẵn A1 A2 B1 B2 và JSON, đếm số mục, bỏ mục không có level', () => {
  assert.deepEqual(levelGroups(items), [{ level: 'A1', count: 2 }, { level: 'A2', count: 1 }, { level: 'B1', count: 0 }, { level: 'B2', count: 0 }, { level: 'JSON', count: 0 }]);
  assert.deepEqual(LEVELS, ['A1', 'A2', 'B1', 'B2']);
});

test('mục mới khai báo level B1 tự được xếp vào nhóm B1; JSON đứng sau B2, level lạ xếp cuối', () => {
  const g = levelGroups([...items, { id: 5, level: 'B1' }, { id: 6, level: 'C1' }]);
  assert.deepEqual(g.map((x) => `${x.level}:${x.count}`), ['A1:2', 'A2:1', 'B1:1', 'B2:0', 'JSON:0', 'C1:1']);
});

test('lọc theo nhóm: rỗng hoặc null = không lọc', () => {
  assert.deepEqual(filterLevels(items, ['A1']).map((x) => x.id), [2, 3]);
  assert.deepEqual(filterLevels(items, new Set(['A1', 'A2'])).map((x) => x.id), [1, 2, 3]);
  assert.equal(filterLevels(items, null).length, 4);
  assert.equal(filterLevels(items, []).length, 4);
});

test('bật/tắt nhóm: luôn giữ ít nhất một nhóm', () => {
  let s = new Set(['A1', 'A2']);
  s = toggleLevel(s, 'A2'); assert.deepEqual([...s], ['A1']);
  s = toggleLevel(s, 'A1'); assert.deepEqual([...s], ['A1'], 'không bỏ được nhóm cuối cùng');
  s = toggleLevel(s, 'A2'); assert.deepEqual([...s].sort(), ['A1', 'A2']);
});

test('nhớ nhóm đã chọn riêng từng loại, bỏ nhóm không còn tồn tại', () => {
  const st = mem();
  assert.equal(loadLevels(st, 'vocab', ['A1', 'A2']), null);
  saveLevels(st, 'vocab', new Set(['A2', 'B1']), ['A1', 'A2', 'B1']);
  assert.deepEqual(loadLevels(st, 'vocab', ['A1', 'A2']), ['A2']);
  assert.equal(loadLevels(st, 'verbs', ['A1', 'A2']), null, 'loại khác không bị ảnh hưởng');
  saveLevels(st, 'vocab', ['B1'], ['A1', 'A2', 'B1']);
  assert.equal(loadLevels(st, 'vocab', ['A1', 'A2']), null, 'không còn nhóm hợp lệ thì dùng mặc định');
});

test('nhóm mới xuất hiện sau khi đã lưu (JSON khi vừa thêm từ đầu tiên) được chọn sẵn', () => {
  const st = mem();
  saveLevels(st, 'vocab', new Set(['A1']), ['A1', 'A2']); // bỏ A2 lúc chưa có JSON
  assert.deepEqual(loadLevels(st, 'vocab', ['A1', 'A2', 'JSON']).sort(), ['A1', 'JSON']);
  assert.deepEqual(loadLevels(st, 'vocab', ['A1', 'A2']), ['A1'], 'nhóm đã biết mà bị bỏ vẫn giữ nguyên bỏ');
});

test('bản lưu cũ (chỉ là mảng nhóm đã chọn) vẫn đọc được, nhóm JSON mới được chọn sẵn', () => {
  const st = mem();
  st.setItem('french-a1-level-vocab', JSON.stringify(['A1']));
  assert.deepEqual(loadLevels(st, 'vocab', ['A1', 'A2', 'JSON']).sort(), ['A1', 'JSON']);
});
