import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { articleExercises, verbExercises, sentenceExercises } from '../app/js/core/exercises.js';
import { grade } from '../app/js/core/grader.js';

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

test('mạo từ: số câu bằng 2 lần số danh từ', () => {
  const nouns = vocab.filter((v) => v.pos === 'n').length;
  assert.equal(articleExercises(vocab).length, nouns * 2);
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
