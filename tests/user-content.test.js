import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildUserVocab, buildUserVerb, validateUserItem, cleanUserItem, suggestCompound, itemToForm, makeUserId, USER_LEVEL } from '../app/js/core/user-content.js';
import { buildBackupText, parseBackup, mergeProgress } from '../app/js/core/backup-format.js';
import { loadContent } from '../app/js/core/content.js';
import { buildExercises } from '../app/js/core/exercises.js';
import { grade } from '../app/js/core/grader.js';

const NOW = 1_800_000_000_000;
const noun = (o = {}) => buildUserVocab({ fr: 'bonbon', vi: 'kẹo', pos: 'n', article: 'le', ...o }, { now: NOW });
const row = (v) => Object.fromEntries(['je', 'tu', 'il', 'nous', 'vous', 'ils'].map((p, i) => [p, v[i]]));
const verbForm = (o = {}) => ({ inf: 'rêver', vi: 'mơ', aux: 'avoir', pp: 'rêvé', tenses: { present: row(['rêve', 'rêves', 'rêve', 'rêvons', 'rêvez', 'rêvent']) }, ...o });

test('thêm danh từ: mạo từ và giống khớp, elision theo chữ đầu, thuộc nhóm JSON', () => {
  const r = noun();
  assert.ok(r.ok);
  assert.deepEqual([r.item.id, r.item.article, r.item.gender, r.item.level, r.item.user, r.item.elision], ['user.vocab.bonbon', 'le', 'm', USER_LEVEL, true, undefined]);
  assert.equal(USER_LEVEL, 'JSON');
  const e = buildUserVocab({ fr: 'école', vi: 'trường', pos: 'n', article: 'la' }, { now: NOW });
  assert.deepEqual([e.item.id, e.item.gender, e.item.elision], ['user.vocab.ecole', 'f', true]);
  assert.equal(buildUserVocab({ fr: 'hôtel', vi: 'khách sạn', pos: 'n', article: 'le', hMute: true }, { now: NOW }).item.elision, true);
  assert.equal(buildUserVocab({ fr: 'héros', vi: 'anh hùng', pos: 'n', article: 'le' }, { now: NOW }).item.elision, undefined, 'h aspiré không elision');
});

test('thêm từ vựng: loại khác không cần mạo từ; thiếu thông tin thì báo lỗi tiếng Việt', () => {
  const r = buildUserVocab({ fr: 'beau', vi: 'đẹp', pos: 'adj' }, { now: NOW });
  assert.ok(r.ok && r.item.article === undefined && r.item.pos === 'adj');
  assert.match(buildUserVocab({ fr: '', vi: 'x', pos: 'n', article: 'le' }).errors.join(' '), /từ tiếng Pháp/);
  assert.match(buildUserVocab({ fr: 'a', vi: '', pos: 'adj' }).errors.join(' '), /nghĩa/);
  assert.match(buildUserVocab({ fr: 'chat', vi: 'mèo', pos: 'n', article: '' }).errors.join(' '), /mạo từ/);
  assert.match(buildUserVocab({ fr: 'chat', vi: 'mèo', pos: 'n', article: 'le', exampleFr: 'Le chat.' }).errors.join(' '), /ví dụ/i);
  assert.match(buildUserVocab({ fr: 'x', vi: 'y', pos: 'verb' }).errors.join(' '), /loại từ/);
});

test('mã: trùng thì thêm số, sửa mục thì giữ nguyên mã', () => {
  assert.equal(makeUserId('vocab', 'bonbon', ['user.vocab.bonbon']), 'user.vocab.bonbon2');
  assert.equal(makeUserId('vocab', 'bonbon', ['user.vocab.bonbon', 'user.vocab.bonbon2']), 'user.vocab.bonbon3');
  assert.equal(makeUserId('vocab', 'Bonbon!', ['user.vocab.bonbon'], 'user.vocab.bonbon'), 'user.vocab.bonbon');
  assert.equal(buildUserVocab({ fr: 'bonbon', vi: 'kẹo', pos: 'n', article: 'le' }, { takenIds: ['user.vocab.bonbon'], now: NOW }).item.id, 'user.vocab.bonbon2');
});

test('thêm động từ: mỗi thì đủ 6 ngôi hoặc trống cả thì, cần ít nhất một thì', () => {
  const ok = buildUserVerb(verbForm(), { now: NOW });
  assert.ok(ok.ok);
  assert.deepEqual([ok.item.id, ok.item.level, ok.item.pp, Object.keys(ok.item.tenses)], ['user.verbs.rever', 'JSON', 'rêvé', ['present']]);
  const partial = verbForm({ tenses: { present: row(['rêve', 'rêves', '', '', '', '']) } });
  assert.match(buildUserVerb(partial).errors.join(' '), /đủ 6 ngôi/);
  assert.match(buildUserVerb(verbForm({ tenses: {} })).errors.join(' '), /ít nhất một thì/);
  assert.match(buildUserVerb(verbForm({ aux: '' })).errors.join(' '), /trợ động từ/);
  assert.match(buildUserVerb(verbForm({ pp: '' })).errors.join(' '), /participe passé/);
  assert.match(buildUserVerb(verbForm({ examples: { present: { fr: 'Je rêve.', vi: '' } } })).errors.join(' '), /ví dụ/i);
});

test('động từ phản thân: nhận ra se / s\', có sort theo phần sau', () => {
  const r = buildUserVerb(verbForm({ inf: "s'ennuyer", vi: 'buồn chán', aux: 'etre', pp: 'ennuyé' }), { now: NOW });
  assert.deepEqual([r.item.reflexive, r.item.sort, r.item.id], [true, 'ennuyer', 'user.verbs.ennuyer']);
  assert.equal(buildUserVerb(verbForm({ inf: 'se lever' }), { now: NOW }).item.sort, 'lever');
});

test('gợi ý futur proche và passé composé, kể cả động từ phản thân', () => {
  const a = suggestCompound('manger', 'avoir', 'mangé');
  assert.deepEqual([a.futur_proche.nous, a.passe_compose.il], ['allons manger', 'a mangé']);
  const b = suggestCompound('aller', 'etre', 'allé');
  assert.equal(b.passe_compose.je, 'suis allé');
  const c = suggestCompound("s'appeler", 'etre', 'appelé');
  assert.deepEqual([c.futur_proche.je, c.futur_proche.nous, c.passe_compose.tu, c.passe_compose.il], ["vais m'appeler", 'allons nous appeler', "t'es appelé", "s'est appelé"]);
  const d = suggestCompound('se lever', 'etre', 'levé');
  assert.deepEqual([d.futur_proche.vous, d.passe_compose.je], ['allez vous lever', 'me suis levé']);
});

test('kiểm tra mục tự thêm: từ chối level, mã và dữ liệu sai', () => {
  const good = noun().item;
  assert.equal(validateUserItem(good), null);
  assert.match(validateUserItem({ ...good, level: 'A1' }), /level/);
  assert.match(validateUserItem({ ...good, id: 'a1.vocab.bonbon' }), /mã/);
  assert.match(validateUserItem({ ...good, id: 'user.vocab.Bon-Bon' }), /mã/);
  assert.match(validateUserItem({ ...good, article: 'la' }), /không khớp/);
  assert.match(validateUserItem({ ...good, updatedAt: 0 }), /updatedAt/);
  assert.ok(validateUserItem(null));
  const verb = buildUserVerb(verbForm(), { now: NOW }).item;
  assert.match(validateUserItem({ ...verb, tenses: { present: { je: 'a' } } }), /thiếu dạng chia/);
  assert.match(validateUserItem({ ...verb, tenses: { conditionnel: verb.tenses.present } }), /thì không hợp lệ/);
});

test('sửa mục: đưa về form rồi dựng lại giữ nguyên mã', () => {
  const item = noun({ exampleFr: 'Le bonbon est bon.', exampleVi: 'Kẹo ngon.' }).item;
  const f = itemToForm(item);
  assert.deepEqual([f.kind, f.fr, f.article, f.exampleVi], ['vocab', 'bonbon', 'le', 'Kẹo ngon.']);
  const again = buildUserVocab({ ...f, vi: 'kẹo ngọt' }, { takenIds: [item.id], ownId: item.id, now: NOW + 1, createdAt: item.createdAt });
  assert.deepEqual([again.item.id, again.item.vi], [item.id, 'kẹo ngọt']);
});

const sampleItems = () => [noun().item, buildUserVerb(verbForm({ examples: { present: { fr: 'Je rêve de Paris.', vi: 'Tôi mơ về Paris.' } } }), { now: NOW }).item];

test('sao lưu: có từ của tôi, nhập lại đủ; file không có từ riêng giữ nguyên như trước', async () => {
  const text = await buildBackupText({ progress: [], mistakes: [], userItems: sampleItems(), now: NOW });
  const parsed = await parseBackup(text, NOW);
  assert.ok(parsed.ok, JSON.stringify(parsed.errors));
  assert.deepEqual(parsed.backup.data.userItems.map((x) => x.id), ['user.verbs.rever', 'user.vocab.bonbon']);
  assert.deepEqual(JSON.parse(text).counts.userItems, 2);
  const none = await buildBackupText({ progress: [], mistakes: [], now: NOW });
  assert.ok(!('userItems' in JSON.parse(none).data) && !('userItems' in JSON.parse(none).counts));
  assert.deepEqual((await parseBackup(none, NOW)).backup.data.userItems, []);
});

test('sao lưu: từ của tôi hỏng hoặc trùng mã thì từ chối cả file, chỉ giữ trường đã biết', async () => {
  const bad = { ...sampleItems()[0], level: 'A1' };
  const t1 = await buildBackupText({ progress: [], userItems: [bad], now: NOW });
  const r1 = await parseBackup(t1, NOW);
  assert.ok(!r1.ok && /Từ của tôi #1/.test(r1.errors[0]));
  const dup = sampleItems()[0];
  const t2 = await buildBackupText({ progress: [], userItems: [dup, dup], now: NOW });
  assert.ok(!(await parseBackup(t2, NOW)).ok);
  const extra = { ...sampleItems()[0], hack: '<script>' };
  const ok = await parseBackup(await buildBackupText({ progress: [], userItems: [extra], now: NOW }), NOW);
  assert.ok(ok.ok && !('hack' in ok.backup.data.userItems[0]));
  assert.ok(!(cleanUserItem(extra).hack));
});

test('gộp từ của tôi theo mã: bản mới hơn thắng, không xóa', () => {
  const a = { ...noun().item, updatedAt: 100, vi: 'cũ' }, b = { ...noun().item, updatedAt: 200, vi: 'mới' };
  const { result, stats } = mergeProgress([a], [b, buildUserVocab({ fr: 'zèbre', vi: 'ngựa vằn', pos: 'n', article: 'le' }, { now: 5 }).item], 'id');
  assert.deepEqual([result.length, stats.added, stats.updated], [2, 1, 1]);
  assert.equal(result.find((x) => x.id === a.id).vi, 'mới');
});

const read = (p) => JSON.parse(readFileSync(new URL('../app/content/' + p, import.meta.url), 'utf8'));
async function realContent() {
  const files = {};
  const manifest = read('manifest.json');
  files['content/manifest.json'] = manifest;
  for (const p of manifest.packs) files['content/' + p.file] = read(p.file);
  const orig = globalThis.fetch;
  globalThis.fetch = async (u) => ({ ok: true, status: 200, json: async () => files[u] });
  try { return await loadContent(); } finally { globalThis.fetch = orig; }
}

test('nội dung: từ của tôi gộp vào cùng loại, xếp A–Z, bỏ đi thì mất; bài luyện sinh ra và chấm đúng', async () => {
  const c = await realContent();
  const vocabBefore = c.items({ type: 'vocab' }).length, verbsBefore = c.items({ type: 'verbs' }).length;
  c.setUserItems(sampleItems());
  assert.equal(c.items({ type: 'vocab' }).length, vocabBefore + 1);
  assert.equal(c.items({ type: 'verbs' }).length, verbsBefore + 1);
  const names = c.items({ type: 'verbs' }).map((v) => v.sort || v.inf);
  assert.deepEqual(names, [...names].sort((x, y) => x.localeCompare(y, 'fr')), 'động từ vẫn xếp A–Z');
  assert.ok(c.items({ type: 'vocab' }).every((v) => v.level));
  const ex = buildExercises(c);
  const art = ex.article.filter((e) => e.id.startsWith('user.vocab.bonbon'));
  assert.equal(art.length, 2);
  const verbEx = ex.verb.filter((e) => e.verbId === 'user.verbs.rever');
  assert.equal(verbEx.length, 6, 'một thì × 6 ngôi');
  for (const e of verbEx) assert.equal(grade(e, e.answers[0]).status, 'correct', e.id);
  c.setUserItems([]);
  assert.equal(c.items({ type: 'vocab' }).length, vocabBefore);
  assert.equal(c.items({ type: 'verbs' }).length, verbsBefore);
});

test('sao lưu chỉ từ của tôi: không có tiến độ và sổ lỗi, vẫn nhập lại được', async () => {
  const text = await buildBackupText({ progress: [], mistakes: [], userItems: sampleItems(), now: NOW, scope: 'words' });
  const obj = JSON.parse(text);
  assert.equal(obj.scope, 'words');
  assert.deepEqual([obj.data.progress.length, obj.data.mistakes.length, obj.data.userItems.length], [0, 0, 2]);
  const parsed = await parseBackup(text, NOW);
  assert.ok(parsed.ok);
  assert.deepEqual(parsed.backup.data.progress, []);
  assert.equal(parsed.backup.data.userItems.length, 2);
  const full = JSON.parse(await buildBackupText({ progress: [], now: NOW }));
  assert.ok(!('scope' in full), 'sao lưu đầy đủ không có scope');
});

test('ô riêng theo loại từ: tính từ cần đủ 4 dạng, số từ chỉ nhận chữ số, giá trị lạ bị từ chối', async () => {
  const { vocabDetails, cleanUserItem } = await import('../app/js/core/user-content.js');
  const forms = { ms: 'beau', fs: 'belle', mp: 'beaux', fp: 'belles' };
  const adj = buildUserVocab({ fr: 'beau', vi: 'đẹp', pos: 'adj', forms, position: 'before', note: 'bel + nguyên âm' }, { now: NOW });
  assert.ok(adj.ok);
  assert.deepEqual([adj.item.forms, adj.item.position, adj.item.note], [forms, 'before', 'bel + nguyên âm']);
  assert.deepEqual(cleanUserItem(adj.item).forms, forms, 'nhập sao lưu giữ lại các dạng');
  assert.equal(vocabDetails(adj.item).length, 3);
  assert.match(buildUserVocab({ fr: 'beau', vi: 'đẹp', pos: 'adj', forms: { ms: 'beau' } }).errors.join(' '), /đủ 4 dạng/);
  assert.ok(buildUserVocab({ fr: 'beau', vi: 'đẹp', pos: 'adj', forms: {} }, { now: NOW }).ok, 'để trống cả 4 là được');
  const num = buildUserVocab({ fr: 'cinq', vi: 'năm', pos: 'num', digit: '5', numKind: 'cardinal' }, { now: NOW });
  assert.deepEqual([num.item.digit, num.item.numKind], ['5', 'cardinal']);
  assert.match(buildUserVocab({ fr: 'cinq', vi: 'năm', pos: 'num', digit: '5x' }).errors.join(' '), /Chữ số/);
  assert.match(buildUserVocab({ fr: 'x', vi: 'y', pos: 'expr', register: 'rude' }).errors.join(' '), /trang trọng/);
  const n = buildUserVocab({ fr: 'cheval', vi: 'ngựa', pos: 'n', article: 'le', plural: 'chevaux' }, { now: NOW });
  assert.equal(n.item.plural, 'chevaux');
  assert.equal(buildUserVocab({ fr: 'beau', vi: 'đẹp', pos: 'adj', plural: 'x' }, { now: NOW }).item.plural, undefined, 'trường không thuộc loại từ bị bỏ');
  assert.match(validateUserItem({ ...adj.item, plural: 'x' }) || '', /plural/);
});
