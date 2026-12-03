import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildMistake, applyMistake, validateMistake } from '../app/js/core/mistakes.js';
import { grade } from '../app/js/core/grader.js';
import { buildBackupText, parseBackup, mergeProgress } from '../app/js/core/backup-format.js';

const NOW = 1_800_000_000_000;
const ex = {
  id: 'a1.verb.etre.present.je', kind: 'fill', topic: 'verbs', prompt_vi: 'Chia être với "je"', text: 'je ___',
  answers: ['suis'], explain: 'je suis',
  wrong: { es: { kind: 'conjugation', why: '"es" là dạng của tu.' } },
};
const mk = (given, session = 's1', now = NOW) => buildMistake(ex, grade(ex, given), given, session, now);

test('câu đúng hoàn toàn không tạo lỗi; câu bỏ trống cũng không', () => {
  assert.equal(mk('suis'), null);
  assert.equal(mk(''), null);
});

test('câu sai tạo bản ghi đủ thông tin, có loại lỗi và thời điểm', () => {
  const m = mk('es');
  assert.equal(m.severity, 'wrong');
  assert.equal(m.id, 'a1.verb.etre.present.je|wrong');
  assert.equal(m.category, 'conjugation');
  assert.equal(m.given, 'es');
  assert.deepEqual(m.expected, ['suis']);
  assert.equal(m.explain, 'je suis');
  assert.match(m.message, /tu/);
  assert.equal(m.lastAt, NOW);
  assert.equal(validateMistake(m, NOW), null);
});

test('lỗi chính tả được phân loại spelling', () => {
  assert.equal(mk('suiss').category, 'spelling');
});

test('câu nửa điểm (sai dấu) lưu riêng với câu sai hoàn toàn', () => {
  const e2 = { ...ex, id: 'a1.sent.1', answers: ['Il est français'], wrong: {} };
  const half = buildMistake(e2, grade(e2, 'Il est francais'), 'Il est francais', 's1', NOW);
  const bad = buildMistake(e2, grade(e2, 'xyz'), 'xyz', 's1', NOW);
  assert.equal(half.severity, 'half');
  assert.equal(half.category, 'accent');
  assert.equal(bad.severity, 'wrong');
  assert.notEqual(half.id, bad.id);
  assert.equal(validateMistake(half, NOW), null);
});

test('trả lời sai lại cùng câu trong cùng phiên: không trùng, không tăng count', () => {
  const a = mk('es', 's1', NOW);
  const b = applyMistake(a, mk('tu', 's1', NOW + 5000));
  assert.equal(b.count, 1);
  assert.equal(b.given, 'tu');
  assert.equal(b.firstAt, NOW);
  assert.ok(b.updatedAt > a.updatedAt);
});

test('sai lại ở phiên khác: tăng count, giữ firstAt', () => {
  const b = applyMistake(mk('es', 's1', NOW), mk('es', 's2', NOW + 86400000));
  assert.equal(b.count, 2);
  assert.equal(b.firstAt, NOW);
});

test('sao lưu: xuất rồi nhập giữ nguyên sổ lỗi', async () => {
  const m = mk('es');
  const r = await parseBackup(await buildBackupText({ progress: [], mistakes: [m], deviceId: 'd', now: NOW }), NOW);
  assert.equal(r.ok, true);
  assert.deepEqual(r.backup.data.mistakes, [m]);
});

test('sao lưu cũ không có sổ lỗi vẫn nhập được', async () => {
  const text = await buildBackupText({ progress: [], deviceId: 'd', now: NOW });
  const o = JSON.parse(text); delete o.data.mistakes; delete o.checksum;
  const r = await parseBackup(JSON.stringify(o), NOW);
  assert.equal(r.ok, true);
  assert.deepEqual(r.backup.data.mistakes, []);
});

test('sao lưu: bản ghi lỗi sai kiểu bị từ chối cả file; file bị sửa bị từ chối', async () => {
  const m = mk('es');
  const good = JSON.parse(await buildBackupText({ progress: [], mistakes: [m], deviceId: 'd', now: NOW }));
  const bad = structuredClone(good); bad.data.mistakes[0].severity = 'khac';
  assert.equal((await parseBackup(JSON.stringify(bad), NOW)).ok, false);
  const tampered = structuredClone(good); tampered.data.mistakes[0].count = 9;
  assert.equal((await parseBackup(JSON.stringify(tampered), NOW)).ok, false);
});

test('gộp sổ lỗi theo id: bản mới hơn thắng, không xóa gì', () => {
  const old = mk('es', 's1', NOW), newer = { ...mk('es', 's2', NOW + 1000), count: 2 };
  const ex3 = { ...ex, id: 'a1.verb.etre.present.tu', answers: ['es'], wrong: {} };
  const only = buildMistake(ex3, grade(ex3, 'zzz'), 'zzz', 's1', NOW);
  const { result, stats } = mergeProgress([old, only], [newer], 'id');
  assert.equal(result.length, 2);
  assert.equal(result.find((x) => x.id === old.id).count, 2);
  assert.equal(stats.updated, 1);
});

// --- Đáp án dài: bản ghi lỗi luôn phải qua được validation của chính app (giới hạn 1000 ký tự) ---
const longEx = { id: 'a1.t.long', kind: 'fill', topic: 'verbs', prompt_vi: 'Chia être với "je"', text: 'je ___', answers: ['suis'], wrong: {}, explain: 'je suis' };
const mkLong = (given) => buildMistake(longEx, grade(longEx, given), given, 's1', NOW);

test('đáp án dài: 1000 ký tự giữ nguyên, 1001 và 1500 bị cắt còn 1000, bản ghi hợp lệ', () => {
  const a = mkLong('x'.repeat(1000));
  assert.equal(a.given.length, 1000);
  assert.equal(validateMistake(a, NOW), null);
  for (const n of [1001, 1500]) {
    const m = mkLong('x'.repeat(n));
    assert.equal(m.given.length, 1000, `n=${n}`);
    assert.equal(validateMistake(m, NOW), null, `n=${n}`);
  }
});

test('đáp án dài: tiếng Việt có dấu và emoji không bị cắt giữa ký tự', () => {
  const vi = mkLong('ệ'.repeat(1500));
  assert.equal(vi.given.length, 1000);
  assert.ok(/^ệ+$/.test(vi.given));
  // emoji = 2 đơn vị UTF-16: vị trí cắt rơi giữa cặp thì lùi lại, không để lại nửa cặp
  const emoji = mkLong('a' + '😀'.repeat(600)); // ký tự 1000 là nửa đầu của cặp thứ 500
  assert.ok(emoji.given.length <= 1000);
  assert.equal(emoji.given, emoji.given.toWellFormed());
  assert.equal([...emoji.given].every((c, i) => i === 0 ? c === 'a' : c === '😀'), true);
  assert.equal(validateMistake(emoji, NOW), null);
  const mixed = mkLong('Tôi là sinh viên 😀 '.repeat(100));
  assert.equal(mixed.given, mixed.given.toWellFormed());
  assert.equal(validateMistake(mixed, NOW), null);
});

test('đáp án dài: chỉ cắt câu trả lời, không cắt câu hỏi, đáp án chấp nhận, giải thích; chấm điểm không đổi', () => {
  const ex = { ...longEx, prompt_vi: 'P'.repeat(900), explain: 'E'.repeat(900), answers: ['A'.repeat(900)] };
  const given = 'x'.repeat(1500);
  const res = grade(ex, given);
  assert.equal(res.status, 'wrong');
  const m = buildMistake(ex, res, given, 's1', NOW);
  assert.equal(m.prompt_vi.length, 900);
  assert.equal(m.explain.length, 900);
  assert.equal(m.expected[0].length, 900);
  assert.equal(validateMistake(m, NOW), null);
  assert.equal(given.length, 1500); // chuỗi gốc đưa cho grader không bị đổi
});

test('đáp án dài: sao lưu chứa lỗi đã cắt vẫn xuất rồi nhập thành công', async () => {
  const m = mkLong('ệ'.repeat(1500));
  const text = await buildBackupText({ progress: [], mistakes: [m], deviceId: 'd', now: NOW });
  const r = await parseBackup(text, NOW);
  assert.equal(r.ok, true, JSON.stringify(r.errors));
  assert.equal(r.backup.data.mistakes[0].given.length, 1000);
  assert.deepEqual(r.backup.data.mistakes[0], m);
});
