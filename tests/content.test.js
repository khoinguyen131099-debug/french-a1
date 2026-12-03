import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildExercises, articleExercises, verbExercises, sentenceExercises, RETIRED_ARTICLE_VOCAB, isRetiredArticleId, exerciseFromMistake } from '../app/js/core/exercises.js';
import { grade } from '../app/js/core/grader.js';
import { reviewStatus, todayStats } from '../app/js/core/review.js';
import { validateMistake } from '../app/js/core/mistakes.js';

const read = (p) => JSON.parse(readFileSync(new URL('../app/content/' + p, import.meta.url), 'utf8'));
const manifest = read('manifest.json');
const packs = manifest.packs.map((p) => ({ ...p, items: read(p.file).items.map((it) => ({ ...it, level: p.level })) }));
const byType = (t) => packs.filter((p) => p.type === t).flatMap((p) => p.items);
const vocab = byType('vocab');

test('manifest: mỗi gói có file, cấp độ và loại hợp lệ', () => {
  for (const p of manifest.packs) {
    assert.ok(['A1', 'A2', 'B1', 'B2'].includes(p.level), p.id);
    assert.ok(['vocab', 'grammar', 'verbs', 'exercises'].includes(p.type), p.id);
  }
});

test('mã nội dung là duy nhất trên toàn bộ gói', () => {
  const ids = packs.flatMap((p) => p.items.map((i) => i.id));
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ids) assert.match(id, /^[a-z0-9.]+$/, id);
});

test('từ vựng: có nghĩa và ví dụ; danh từ có giống và mạo từ khớp', () => {
  for (const v of vocab) {
    assert.ok(v.fr && v.vi && v.example && v.example.fr && v.example.vi, v.id);
    if (v.pos === 'n') {
      assert.ok(['m', 'f'].includes(v.gender), v.id);
      assert.equal(v.article, v.gender === 'm' ? 'le' : 'la', v.id);
    }
    if (v.elision) assert.match(v.fr, /^[aeiouhéèêàâ]/i, v.id + ' elision phải bắt đầu bằng nguyên âm/h');
  }
});

test('động từ: đủ 6 ngôi cho mỗi thì', () => {
  for (const v of byType('verbs')) {
    for (const [tense, forms] of Object.entries(v.tenses)) {
      assert.deepEqual(Object.keys(forms), ['je', 'tu', 'il', 'nous', 'vous', 'ils'], v.id + ' ' + tense);
    }
  }
});

test('ngữ pháp: mỗi chủ đề có tiêu đề và nội dung', () => {
  for (const g of byType('grammar')) {
    assert.ok(g.title_vi && g.sections.length > 0, g.id);
    for (const s of g.sections) assert.ok(s.h, g.id);
  }
});

test('mọi bài tập tự soạn có đáp án và giải thích', () => {
  for (const e of byType('exercises')) {
    assert.ok(e.prompt_vi && e.answers.length > 0 && e.explain, e.id);
  }
});

test('bài tập sinh tự động: mã duy nhất và đáp án đầu tiên luôn được chấm đúng', () => {
  const all = [...articleExercises(vocab), ...verbExercises(byType('verbs')), ...sentenceExercises(byType('exercises'))];
  assert.ok(all.length > 0);
  assert.equal(new Set(all.map((e) => e.id)).size, all.length);
  for (const e of all) {
    for (const a of e.answers) assert.equal(grade(e, a).status, 'correct', e.id + ' / ' + a);
  }
});

test('mạo từ: số câu bằng 2 lần số danh từ còn được sinh bài (không tính 9 từ đã loại)', () => {
  const nouns = vocab.filter((v) => v.pos === 'n' && !RETIRED_ARTICLE_VOCAB.has(v.id)).length;
  assert.equal(articleExercises(vocab).length, nouns * 2);
});

test('mạo từ: 9 từ đã loại không sinh bài mới, ID các bài còn lại không đổi, bài cũ vẫn dựng lại được', () => {
  assert.equal(RETIRED_ARTICLE_VOCAB.size, 9);
  const ids = new Set(articleExercises(vocab).map((e) => e.id));
  const old = articleExercises(vocab, true);
  assert.equal(old.length, 18);
  for (const e of old) {
    assert.ok(!ids.has(e.id), e.id);
    assert.ok(isRetiredArticleId(e.id), e.id);
    assert.ok(Object.keys(e.wrong).length > 0 && e.speak, e.id);
  }
  for (const v of vocab.filter((x) => x.pos === 'n' && !RETIRED_ARTICLE_VOCAB.has(x.id))) {
    assert.ok(ids.has(v.id + '.def') && ids.has(v.id + '.indef'), v.id);
  }
  assert.ok(ids.has('a1.vocab.livre.def') && ids.has('a1.vocab.ami.def') && ids.has('a1.vocab.maison.indef'));
});

test('mạo từ: elision hiện có không bị ảnh hưởng', () => {
  const ex = Object.fromEntries(articleExercises(vocab).map((e) => [e.id, e]));
  assert.deepEqual(ex['a1.vocab.eau.def'].answers, ["l'"]);
  assert.deepEqual(ex['a1.vocab.universite.def'].answers, ["l'"]);
  assert.deepEqual(ex['a1.vocab.livre.def'].answers, ['le']);
  for (const v of vocab.filter((x) => x.pos === 'n' && /^[aeiouhéèêàâ]/i.test(x.fr))) assert.ok(v.elision, v.id);
});

test('bài từ bản ghi lỗi: dựng tối thiểu, không crash khi bản ghi thiếu dữ liệu', () => {
  const e = exerciseFromMistake({ itemId: 'a1.vocab.lundi.def', type: 'articles', prompt_vi: 'P', text: '___ lundi', expected: ['le'], explain: 'X' });
  assert.equal(e.id, 'a1.vocab.lundi.def');
  assert.equal(grade(e, 'le').status, 'correct');
  assert.equal(grade(e, 'la').status, 'wrong');
  assert.equal(exerciseFromMistake({ itemId: 'x' }), null);
  assert.equal(exerciseFromMistake(null), null);
});

test('mạo từ: nhầm giống và nhầm l\' đều có giải thích riêng', () => {
  const ex = Object.fromEntries(articleExercises(vocab).map((e) => [e.id, e]));
  assert.match(grade(ex['a1.vocab.livre.def'], 'la').message, /giống đực/);
  assert.match(grade(ex['a1.vocab.livre.def'], "l'").message, /phụ âm/);
  assert.match(grade(ex['a1.vocab.ami.def'], 'le').message, /nguyên âm/);
  assert.equal(grade(ex['a1.vocab.ami.def'], "l'").status, 'correct');
  assert.match(grade(ex['a1.vocab.maison.indef'], 'un').message, /giống cái/);
  assert.equal(grade(ex['a1.vocab.maison.indef'], 'une').status, 'correct');
});

test('chia động từ: nhận dạng và dạng kèm đại từ, nhầm ngôi được giải thích', () => {
  const ex = Object.fromEntries(verbExercises(byType('verbs')).map((e) => [e.id, e]));
  const je = ex['a1.verb.etre.present.je'];
  assert.equal(grade(je, 'suis').status, 'correct');
  assert.equal(grade(je, 'Je suis').status, 'correct');
  const r = grade(je, 'es');
  assert.equal(r.category, 'conjugation');
  assert.match(r.message, /tu/);
  assert.equal(grade(ex['a1.verb.etre.present.vous'], 'etes').status, 'accent');
  assert.equal(grade(ex['a1.verb.etre.present.il'], 'elle est').status, 'correct');
});

test('bài đã loại: không vào lịch ôn, vẫn tính là câu luyện tập trong Học hôm nay, dữ liệu lỗi cũ vẫn hợp lệ', () => {
  const content = { items: ({ type }) => byType(type) };
  const ex = buildExercises(content);
  const all = [...ex.article, ...ex.verb, ...ex.sentence];
  assert.equal(ex.retired.length, 18);
  assert.ok(!all.some((e) => isRetiredArticleId(e.id)));
  const now = Date.now();
  const progress = [{ itemId: 'a1.vocab.lundi.def', box: 1, lastSeen: now, updatedAt: now }, { itemId: 'a1.vocab.livre.def', box: 1, lastSeen: now, updatedAt: now }];
  const rs = reviewStatus(all, progress, now);
  assert.equal(rs.due.length + rs.later.length, 1);
  assert.deepEqual(todayStats(progress, new Set([...all, ...ex.retired].map((e) => e.id)), now), { exercises: 2, cards: 0, total: 2 });
  assert.equal(todayStats(progress, new Set(all.map((e) => e.id)), now).cards, 1); // trước khi sửa: bị đếm nhầm là thẻ từ
  const m = { id: 'a1.vocab.lundi.def|wrong', itemId: 'a1.vocab.lundi.def', severity: 'wrong', category: 'grammar', type: 'articles', prompt_vi: 'P', text: '___ lundi', given: 'la', expected: ['le'], count: 1, explain: '', message: '', sessionId: '', firstAt: now, lastAt: now, updatedAt: now };
  assert.equal(validateMistake(m, now), null);
});
