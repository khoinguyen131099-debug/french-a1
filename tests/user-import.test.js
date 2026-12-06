import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseWordFile, WORD_FILE_TEMPLATE, MAX_ITEMS_PER_FILE } from '../app/js/core/user-import.js';
import { validateUserItem } from '../app/js/core/user-content.js';

const NOW = 1_800_000_000_000;
const parse = (obj, existing = []) => parseWordFile(typeof obj === 'string' ? obj : JSON.stringify(obj), existing, { now: NOW });

test('file mẫu hợp lệ: 4 từ + 1 động từ, đều qua kiểm tra và vào nhóm JSON', () => {
  const r = parse(WORD_FILE_TEMPLATE);
  assert.deepEqual([r.fatal, r.added, r.updated, r.errors.length], [null, 5, 0, 0]);
  for (const it of r.items) { assert.equal(validateUserItem(it), null); assert.equal(it.level, 'JSON'); assert.equal(it.user, true); }
  const bonbon = r.items.find((x) => x.fr === 'bonbon');
  assert.equal(bonbon.article, 'le');
  assert.equal(bonbon.example.fr, 'Le bonbon est bon.');
});

test('dạng mảng: mục có "inf" là động từ', () => {
  const r = parse([{ fr: 'chat', vi: 'mèo', article: 'le' }, WORD_FILE_TEMPLATE.verbs[0]]);
  assert.deepEqual(r.items.map((x) => x.id).sort(), ['user.verbs.rever', 'user.vocab.chat']);
});

test('nhập từng phần: mục lỗi bị bỏ qua và báo lại, mục đúng vẫn thêm', () => {
  const r = parse({ words: [{ fr: 'a' }, { fr: 'chat', vi: 'mèo', article: 'le' }, 'xyz', { fr: 'x', vi: 'y', pos: 'nope' }] });
  assert.equal(r.added, 1);
  assert.equal(r.errors.length, 3);
  assert.match(r.errors[0].message, /nghĩa/);
});

test('nhập lại cùng file: cập nhật tại chỗ, giữ id và ngày tạo, không nhân đôi', () => {
  const first = parse(WORD_FILE_TEMPLATE);
  const stored = first.items.map((x) => ({ ...x, createdAt: 123 }));
  const again = parseWordFile(JSON.stringify(WORD_FILE_TEMPLATE), stored, { now: NOW + 5 });
  assert.deepEqual([again.added, again.updated], [0, 5]);
  assert.deepEqual(again.items.map((x) => x.id).sort(), stored.map((x) => x.id).sort());
  assert.ok(again.items.every((x) => x.createdAt === 123 && x.updatedAt === NOW + 5));
});

test('nhiều file: từ trùng ở file sau cập nhật bản của file trước; từ khác thì thêm', () => {
  const f1 = parse({ words: [{ fr: 'chat', vi: 'mèo', article: 'le' }] });
  const f2 = parse({ words: [{ fr: 'chat', vi: 'con mèo', article: 'le' }, { fr: 'chien', vi: 'chó', article: 'le' }] }, f1.items);
  assert.deepEqual([f2.added, f2.updated], [1, 1]);
  assert.equal(f2.items.find((x) => x.fr === 'chat').vi, 'con mèo');
});

test('trùng trong cùng file: bản sau thắng, đếm một lần', () => {
  const r = parse({ words: [{ fr: 'chat', vi: 'mèo', article: 'le' }, { fr: 'Chat', vi: 'con mèo', article: 'le' }] });
  assert.equal(r.items.length, 1);
  assert.equal(r.added, 1);
  assert.equal(r.items[0].vi, 'con mèo');
});

test('hai từ khác nhau cùng slug (sur / sûr) không đè nhau', () => {
  const r = parse({ words: [{ fr: 'sur', vi: 'trên', pos: 'adv' }, { fr: 'sûr', vi: 'chắc chắn', pos: 'adj' }] });
  assert.equal(r.added, 2);
  assert.equal(new Set(r.items.map((x) => x.id)).size, 2);
});

test('lỗi nghiêm trọng: JSON hỏng, rỗng, sai dạng, quá nhiều mục', () => {
  assert.match(parse('{oops').fatal, /JSON/);
  assert.match(parse('   ').fatal, /trống/);
  assert.match(parse({}).fatal, /không có từ/);
  assert.match(parse({ words: 'x' }).fatal, /danh sách/);
  assert.match(parse('5').fatal, /đối tượng/);
  assert.match(parse(Array.from({ length: MAX_ITEMS_PER_FILE + 1 }, () => ({ fr: 'a', vi: 'b' }))).fatal, /Quá nhiều/);
});

test('file JSON nhận các trường riêng theo loại từ; trường sai bị báo lỗi', () => {
  const r = parse(WORD_FILE_TEMPLATE);
  const beau = r.items.find((x) => x.fr === 'beau');
  assert.deepEqual([beau.forms.fp, beau.position], ['belles', 'before']);
  assert.equal(r.items.find((x) => x.fr === 'cinq').digit, '5');
  assert.equal(r.items.find((x) => x.fr === 'à bientôt').register, 'neutral');
  const bad = parse({ words: [{ fr: 'beau', vi: 'đẹp', pos: 'adj', forms: { ms: 'beau' } }, { fr: 'cinq', vi: 'năm', pos: 'num', digit: 5 }] });
  assert.equal(bad.errors.length, 1);
  assert.equal(bad.items[0].digit, '5', 'số viết dạng số trong JSON vẫn được chấp nhận');
});

test('xuất toàn bộ từ vựng + động từ có sẵn rồi nhập lại: không lỗi, đủ số lượng', async () => {
  const { loadContent } = await import('../app/js/core/content.js');
  const { buildWordFileText } = await import('../app/js/core/user-import.js');
  const { readFileSync } = await import('node:fs');
  const orig = globalThis.fetch;
  globalThis.fetch = async (p) => ({ ok: true, status: 200, json: async () => JSON.parse(readFileSync(new URL('../app/' + String(p).replace(/^\.?\//, ''), import.meta.url), 'utf8')) });
  let content;
  try { content = await loadContent(); } finally { globalThis.fetch = orig; }
  const vocab = content.items({ type: 'vocab' }), verbs = content.items({ type: 'verbs' });
  const text = buildWordFileText(vocab, verbs);
  const r = parseWordFile(text, [], { now: NOW });
  assert.deepEqual(r.errors, []);
  assert.equal(r.items.filter((x) => x.id.startsWith('user.vocab.')).length, vocab.length);
  assert.equal(r.items.filter((x) => x.id.startsWith('user.verbs.')).length, verbs.length);
  const again = parseWordFile(text, r.items, { now: NOW + 1 });
  assert.deepEqual([again.added, again.updated], [0, vocab.length + verbs.length], 'nhập lại không nhân đôi');
});

test('file mẫu docs/vocab-mau.json nhập được, không lỗi', async () => {
  const { readFileSync } = await import('node:fs');
  const { parseWordFile } = await import('../app/js/core/user-import.js');
  const r = parseWordFile(readFileSync(new URL('../docs/vocab-mau.json', import.meta.url), 'utf8'), []);
  assert.equal(r.fatal, null);
  assert.deepEqual(r.errors, []);
  assert.equal(r.added, 10);
});

test('prompt trong app (word-prompt.js) khớp tài liệu docs và có danh sách từ đã có', async () => {
  const { readFileSync } = await import('node:fs');
  const { PROMPT_TEMPLATE, PLACEHOLDER, DOC_NOTE, buildWordPrompt, existingWordsText } = await import('../app/js/core/word-prompt.js');
  const doc = readFileSync(new URL('../docs/prompt-tao-file-tu-vung.md', import.meta.url), 'utf8');
  assert.ok(doc.includes(PROMPT_TEMPLATE.replace(PLACEHOLDER, DOC_NOTE)), 'docs/prompt-tao-file-tu-vung.md lệch so với word-prompt.js');
  assert.equal(PROMPT_TEMPLATE.split(PLACEHOLDER).length, 2);
  const vocab = [{ fr: 'cuisine', pos: 'n' }, { fr: 'à bientôt', pos: 'expr' }, { fr: 'zut', pos: 'interj' }];
  const verbs = [{ inf: 'aimer' }, { inf: 'se lever' }];
  const list = existingWordsText(vocab, verbs);
  assert.ok(list.includes('à bientôt (expr), cuisine (n), zut (interj)') && list.includes('aimer, se lever') && list.includes('3 từ vựng, 2 động từ'));
  const full = buildWordPrompt(vocab, verbs);
  assert.ok(full.includes('VAI TRÒ') && full.includes(list) && !full.includes(PLACEHOLDER) && full.trimEnd().endsWith('mỗi từ một dòng; có thể ghi kèm nghĩa tiếng Việt hoặc chủ đề)'));
  assert.ok(buildWordPrompt([], []).includes('(chưa có)'));
});

test('prompt tạo file từ vựng: mẫu trong prompt nhập được, không lỗi', async () => {
  const { readFileSync } = await import('node:fs');
  const { parseWordFile } = await import('../app/js/core/user-import.js');
  const doc = readFileSync(new URL('../docs/prompt-tao-file-tu-vung.md', import.meta.url), 'utf8');
  const i = doc.indexOf('MẪU (chỉ để'), a = doc.indexOf('{', doc.indexOf('\n', i)), b = doc.indexOf('(Khi bấm nút "Prompt từ mới"');
  const r = parseWordFile(doc.slice(a, b).trim(), []);
  assert.equal(r.fatal, null);
  assert.deepEqual(r.errors, []);
  assert.equal(r.added, 5);
  // Mẫu động từ trong prompt phải đủ 5 thì và 5 ví dụ, như prompt yêu cầu.
  const v = JSON.parse(doc.slice(a, b).trim()).verbs[0];
  assert.deepEqual(Object.keys(v.tenses), ['present', 'passe_compose', 'imparfait', 'futur_simple', 'futur_proche']);
  assert.deepEqual(Object.keys(v.examples), Object.keys(v.tenses));
});

test('prompt tạo file từ vựng: liệt kê đủ giá trị hợp lệ theo code của app', async () => {
  const { readFileSync } = await import('node:fs');
  const { POS_OPTIONS, TENSE_IDS, POSITIONS, NUM_KINDS, REGISTERS } = await import('../app/js/core/user-content.js');
  const doc = readFileSync(new URL('../docs/prompt-tao-file-tu-vung.md', import.meta.url), 'utf8');
  for (const [p] of POS_OPTIONS.filter(([p]) => p !== 'verb')) assert.ok(doc.includes('"' + p + '"'), 'pos ' + p);
  for (const t of [...TENSE_IDS, ...Object.keys(POSITIONS), ...Object.keys(NUM_KINDS), ...Object.keys(REGISTERS), 'je', 'tu', 'il', 'nous', 'vous', 'ils', 'avoir', 'etre', 'le', 'la']) assert.ok(doc.includes('"' + t + '"'), t);
});

test('thứ tự thì hiển thị: Présent, Passé composé, Imparfait, Futur simple, Futur proche', async () => {
  const { TENSE_CATALOG } = await import('../app/js/core/verb-filter.js');
  const { TENSE_IDS } = await import('../app/js/core/user-content.js');
  const order = ['present', 'passe_compose', 'imparfait', 'futur_simple', 'futur_proche'];
  assert.deepEqual(TENSE_CATALOG.map((t) => t.id), order);
  assert.deepEqual(TENSE_IDS, order);
});
