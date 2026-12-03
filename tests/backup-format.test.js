import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildBackupText, parseBackup, mergeProgress, FORMAT } from '../app/js/core/backup-format.js';

const NOW = 1_800_000_000_000;
const rec = (itemId, over = {}) => ({ itemId, box: 2, correct: 3, wrong: 1, lastSeen: NOW - 1000, updatedAt: NOW - 1000, ...over });

async function makeText(progress) {
  return buildBackupText({ progress, deviceId: 'dev-1', now: NOW });
}

test('xuất rồi nhập lại giữ nguyên dữ liệu', async () => {
  const list = [rec('a1.vocab.bonjour'), rec('a1.vocab.livre', { box: 4 })];
  const r = await parseBackup(await makeText(list), NOW);
  assert.equal(r.ok, true);
  assert.deepEqual(r.backup.data.progress.map((x) => x.itemId), ['a1.vocab.bonjour', 'a1.vocab.livre']);
  assert.equal(r.backup.data.progress[1].box, 4);
});

test('từ chối: rỗng, không phải JSON, file cắt dở', async () => {
  assert.equal((await parseBackup('', NOW)).ok, false);
  assert.equal((await parseBackup('xin chao', NOW)).ok, false);
  const text = await makeText([rec('x')]);
  assert.equal((await parseBackup(text.slice(0, text.length - 20), NOW)).ok, false);
});

test('từ chối: sai app, format mới hơn, thiếu dữ liệu', async () => {
  const good = JSON.parse(await makeText([rec('x')]));
  assert.equal((await parseBackup(JSON.stringify({ ...good, app: 'khac' }), NOW)).ok, false);
  assert.equal((await parseBackup(JSON.stringify({ ...good, format: FORMAT + 1 }), NOW)).ok, false);
  assert.equal((await parseBackup(JSON.stringify({ ...good, data: {} }), NOW)).ok, false);
});

test('từ chối: bản ghi sai kiểu, trùng itemId, thời gian ở tương lai', async () => {
  const base = JSON.parse(await makeText([rec('x')]));
  const withList = (progress) => JSON.stringify({ ...base, checksum: undefined, data: { progress } });
  assert.equal((await parseBackup(withList([rec('x', { box: 9 })]), NOW)).ok, false);
  assert.equal((await parseBackup(withList([rec('x', { correct: -1 })]), NOW)).ok, false);
  assert.equal((await parseBackup(withList([rec('x'), rec('x')]), NOW)).ok, false);
  assert.equal((await parseBackup(withList([rec('x', { updatedAt: NOW + 30 * 86400000 })]), NOW)).ok, false);
  assert.equal((await parseBackup(withList([rec('co dau cach')]), NOW)).ok, false);
});

test('từ chối khi mã kiểm tra không khớp (file bị sửa)', async () => {
  const obj = JSON.parse(await makeText([rec('x')]));
  obj.data.progress[0].correct = 99;
  const r = await parseBackup(JSON.stringify(obj), NOW);
  assert.equal(r.ok, false);
});

test('thiếu mã kiểm tra vẫn nhập được nếu dữ liệu hợp lệ', async () => {
  const obj = JSON.parse(await makeText([rec('x')]));
  delete obj.checksum;
  assert.equal((await parseBackup(JSON.stringify(obj), NOW)).ok, true);
});

test('gộp: thêm mới, bản mới hơn thắng, bản cũ hơn bị bỏ, không xóa', () => {
  const current = [rec('a', { box: 1, updatedAt: 100 }), rec('b', { box: 5, updatedAt: 500 }), rec('only-here')];
  const incoming = [rec('a', { box: 3, updatedAt: 200 }), rec('b', { box: 0, updatedAt: 100 }), rec('c')];
  const { result, stats } = mergeProgress(current, incoming);
  const by = Object.fromEntries(result.map((r) => [r.itemId, r]));
  assert.equal(by.a.box, 3);
  assert.equal(by.b.box, 5);
  assert.ok(by.c && by['only-here']);
  assert.deepEqual(stats, { added: 1, updated: 1, kept: 1 });
  assert.equal(result.length, 4);
});

test('gộp: bằng thời gian thì giữ bản hiện tại', () => {
  const { result } = mergeProgress([rec('a', { box: 1, updatedAt: 100 })], [rec('a', { box: 4, updatedAt: 100 })]);
  assert.equal(result[0].box, 1);
});
