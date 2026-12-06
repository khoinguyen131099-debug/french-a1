import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildExercises, articleExercises, verbExercises, sentenceExercises, RETIRED_ARTICLE_VOCAB, isRetiredArticleId, exerciseFromMistake } from '../app/js/core/exercises.js';
import { grade } from '../app/js/core/grader.js';
import { loadContent } from '../app/js/core/content.js';
import { LEVELS as LEVEL_CATALOG, levelGroups } from '../app/js/core/level-filter.js';
import { reviewStatus, todayStats } from '../app/js/core/review.js';
import { validateMistake } from '../app/js/core/mistakes.js';

const read = (p) => JSON.parse(readFileSync(new URL('../app/content/' + p, import.meta.url), 'utf8'));
const manifest = read('manifest.json');
const packs = manifest.packs.map((p) => ({ ...p, items: read(p.file).items.map((it) => ({ ...it, level: it.level || p.level })) }));
const byType = (t) => packs.filter((p) => p.type === t).flatMap((p) => p.items);
const vocab = byType('vocab');

test('manifest: mỗi gói có file, cấp độ và loại hợp lệ', () => {
  for (const p of manifest.packs) {
    assert.ok(['A1', 'A2', 'B1', 'B2'].includes(p.level), p.id);
    assert.ok(['vocab', 'grammar', 'verbs', 'exercises', 'lessons'].includes(p.type), p.id);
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
    if (v.elision) assert.match(v.fr, /^[aeiouhéèêàâîôûïëüœ]/i, v.id + ' elision phải bắt đầu bằng nguyên âm/h');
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
  for (const v of vocab.filter((x) => x.pos === 'n' && /^[aeiouhéèêàâîôûïëüœ]/i.test(x.fr))) assert.ok(v.elision || v.h_aspire, v.id);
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

// ===== Schema từ vựng mới (viết trước, Phase 5.5.1) =====
const rawVocab = read('a1/vocab.json').items;
const LEVELS = ['A1', 'A2'];
const PRIORITIES = ['active', 'recognition', 'extension'];
const MODULES = [...Array.from({ length: 10 }, (_, i) => `A1.${i + 1}`), ...Array.from({ length: 9 }, (_, i) => `A2.${i + 1}`)];
// Số từ hiện có theo module, theo docs/a1-a2-curriculum.md §3.3–3.4 (150 từ gốc + 26 từ A2 + 9 từ chủ đề "avoir envie de" và sửa nhà + 22 từ của Leçon 35 = 207).
const EXPECTED_PER_MODULE = { 'A1.1': 25, 'A1.2': 8, 'A1.3': 28, 'A1.4': 14, 'A1.5': 22, 'A1.6': 25, 'A1.7': 7, 'A1.8': 6, 'A1.9': 8, 'A1.10': 0, 'A2.1': 6, 'A2.4': 11, 'A2.5': 33, 'A2.7': 10, 'A2.8': 2, 'A2.9': 2 };
// Từ của các Leçon 10–15 (module A2.6) tăng theo từng bài, nên đếm riêng; 207 là số từ trước các Leçon này.
const LECON_N = rawVocab.filter((v) => v.module === 'A2.6').length;
const RECOGNITION = ['universite', 'pont', 'eglise', 'mairie'].map((w) => 'a1.vocab.' + w);
const A2_WORDS = { 'a1.vocab.hopital': 'A2.4', ...Object.fromEntries(['arbre', 'ciel', 'soleil', 'lune', 'mer', 'riviere'].map((w) => ['a1.vocab.' + w, 'A2.7'])) };
// 26 từ A2 thêm sau (chưa duyệt phân loại: priority null), xếp theo module trong lộ trình.
const A2_ADDED = {
  'A2.1': ['matin', 'soir', 'douche', 'petitdejeuner', 'dejeuner', 'diner'],
  'A2.4': ['tete', 'main', 'bras', 'jambe', 'pied', 'dos', 'dent', 'coeur', 'medecin', 'fievre'],
  'A2.5': ['etage', 'escalier', 'ascenseur', 'balcon', 'changement', 'depense', 'facilement', 'fairebeaucoupdedepenses', 'fairedestravaux', 'meuble', 'cheminee', 'piece', 'mur', 'couleur', 'peinture', 'argent', 'salleamanger', 'salledebains', 'coin', 'probleme', 'copain', 'fete', 'moto', 'reparation', 'projet', 'emploi', 'condition', 'calme', 'clair', 'daccord', 'plustard', 'toutdesuite', 'peutetre'],
  'A2.7': ['nuage', 'pluie', 'neige', 'vent'],
  'A2.8': ['avoirenviede', 'envie'],
  'A2.9': ['passeport', 'carte'],
};
for (const [mod, words] of Object.entries(A2_ADDED)) for (const w of words) A2_WORDS['a1.vocab.' + w] = mod;

test('ID từ vựng: không trùng và 150 ID gốc không bị xóa hay đổi (cho phép thêm ID mới)', () => {
  const baseline = [
  'livre stylo cahier sac cafe pain fromage garcon frere pere ami appartement maison table chaise',
  'porte fenetre famille mere soeur fille amie ecole ville voiture pomme gare bonjour merci svp',
  'homme femme rue lait the jus vin fruit restaurant hotel magasin musee bureau telephone',
  'ordinateur chat chien fleur valise billet train avion velo bus cle aurevoir oui non pardon',
  'bonsoir grandpere grandmere monsieur madame pays travail village pharmacie banque poste',
  'boulangerie supermarche marche cinema bibliotheque parc plage montagne jardin chambre cuisine',
  'journal lettre photo cava excusezmoi bonnenuit abientot bonnejournee bienvenue rouge bleu vert',
  'jaune noir blanc grand petit deux trois quatre cinq six sept huit neuf dix lundi mardi mercredi',
  'jeudi vendredi samedi dimanche eau riz viande poisson salade soupe gateau sucre beurre orange',
  'banane tomate arbre pont eglise mairie hopital aeroport universite bateau lampe lit salon',
  'television radio montre chapeau chemise chaussure pantalon manteau ciel soleil mer riviere lune',
  ].join(' ').split(' ').map((w) => 'a1.vocab.' + w);
  assert.equal(baseline.length, 150);
  const ids = rawVocab.map((v) => v.id);
  assert.equal(new Set(ids).size, ids.length);
  const missing = baseline.filter((id) => !ids.includes(id));
  assert.deepEqual(missing, [], 'ID gốc bị xóa hoặc đổi: ' + missing.join(', '));
});

test('schema: mỗi từ có level, module, priority hợp lệ', () => {
  for (const v of rawVocab) {
    assert.ok(LEVELS.includes(v.level), v.id + ' level');
    assert.ok(MODULES.includes(v.module), v.id + ' module');
    // priority: null chỉ cho từ A2 chưa được duyệt phân loại; từ A1 phải có giá trị hợp lệ.
    if (v.level === 'A2') assert.ok(v.priority === null || PRIORITIES.includes(v.priority), v.id + ' priority');
    else assert.ok(PRIORITIES.includes(v.priority), v.id + ' priority');
  }
});

test('schema: module khớp với level (A1.x thuộc A1, A2.x thuộc A2)', () => {
  for (const v of rawVocab) assert.ok(typeof v.module === 'string' && v.module.startsWith(v.level + '.'), v.id);
});

test('trình độ: mọi từ vựng và động từ thuộc A1, A2, B1 hoặc B2; module (nếu có) khớp trình độ', () => {
  for (const p of manifest.packs) assert.ok(LEVEL_CATALOG.includes(p.level), `gói ${p.id}: level "${p.level}" ngoài ${LEVEL_CATALOG.join(', ')}`);
  for (const type of ['vocab', 'verbs']) {
    for (const it of manifest.packs.filter((p) => p.type === type).flatMap((p) => read(p.file).items)) {
      if (it.level !== undefined) assert.ok(LEVEL_CATALOG.includes(it.level), `${it.id}: level "${it.level}" ngoài ${LEVEL_CATALOG.join(', ')}`);
    }
    const items = byType(type); // level đã gộp: mục không ghi level lấy theo gói
    for (const it of items) {
      assert.ok(LEVEL_CATALOG.includes(it.level), `${it.id}: thiếu level hợp lệ`);
      if (it.module !== undefined) assert.ok(String(it.module).startsWith(it.level + '.'), `${it.id}: module "${it.module}" không khớp level ${it.level}`);
    }
    const total = levelGroups(items).reduce((n, g) => n + g.count, 0);
    assert.equal(total, items.length, `${type}: có mục không rơi vào nhóm trình độ nào`);
  }
});

test('động từ: các thì khớp nhau (imparfait theo gốc nous, passé composé theo pp, futur proche theo nguyên mẫu)', () => {
  const last = (f) => f.split(/[ ']/).pop();
  for (const v of byType('verbs')) {
    const t = v.tenses;
    if (v.inf !== 'être') {
      const stem = last(t.present.nous).replace(/ons$/, '');
      assert.equal(last(t.imparfait.je), stem + 'ais', `${v.inf}: imparfait không khớp gốc nous (${stem})`);
      // Trước i, ç viết thành c (commencions) và ge viết thành g (mangions).
      assert.equal(last(t.imparfait.nous), stem.replace(/ç$/, 'c').replace(/ge$/, 'g') + 'ions', `${v.inf}: imparfait nous`);
    }
    for (const f of Object.values(t.passe_compose)) assert.equal(last(f), v.pp, `${v.inf}: passé composé không dùng pp "${v.pp}"`);
    for (const f of Object.values(t.futur_proche)) assert.equal(last(f), last(v.inf), `${v.inf}: futur proche`);
    if (v.inf.endsWith('er') && v.inf !== 'aller') assert.equal(v.pp, v.inf.replace(/^(se |s')/, '').replace(/er$/, 'é'), `${v.inf}: pp của động từ -er`);
  }
});

test('động từ: mỗi động từ có câu ví dụ cho cả 5 thì kèm dịch, câu có dùng đúng dạng chia', () => {
  for (const v of byType('verbs')) {
    for (const tense of ['present', 'futur_proche', 'passe_compose', 'imparfait', 'futur_simple']) {
      const ex = v.examples && v.examples[tense];
      assert.ok(ex && ex.fr && ex.vi, `${v.inf}: thiếu ví dụ ${tense}`);
      const sentence = ex.fr.toLowerCase().replace(/’/g, "'");
      assert.ok(Object.values(v.tenses[tense]).some((f) => sentence.includes(f.toLowerCase())), `${v.inf}: ví dụ ${tense} không chứa dạng chia nào: ${ex.fr}`);
    }
  }
});

test('schema: số từ theo module khớp curriculum (tổng 207)', () => {
  const count = Object.fromEntries(MODULES.map((m) => [m, 0]));
  for (const v of rawVocab) if (v.module in count) count[v.module]++;
  for (const m of MODULES) assert.equal(count[m], m === 'A2.6' ? LECON_N : (EXPECTED_PER_MODULE[m] || 0), m);
  assert.equal(Object.values(count).reduce((a, b) => a + b, 0), rawVocab.length);
});

test('schema: 4 từ recognition ở A1.6 và 7 từ A2 đúng level/module theo curriculum', () => {
  const byId = Object.fromEntries(rawVocab.map((v) => [v.id, v]));
  for (const id of RECOGNITION) assert.deepEqual([byId[id].priority, byId[id].module], ['recognition', 'A1.6'], id);
  for (const [id, mod] of Object.entries(A2_WORDS)) assert.deepEqual([byId[id].level, byId[id].module], ['A2', mod], id);
  // Giả định (căn cứ curriculum: từ không đánh dấu ○/◆ là ★): mọi từ A1 còn lại là active.
  for (const v of rawVocab.filter((x) => x.level === 'A1' && !RECOGNITION.includes(x.id))) assert.equal(v.priority, 'active', v.id);
  // Các từ A2 chưa được duyệt phân loại: priority phải là null (không tự coi là active/recognition/extension).
  for (const id of Object.keys(A2_WORDS)) assert.strictEqual(byId[id].priority, null, id);
});

test('article_drill: đúng 9 từ có article_drill:false, các từ còn lại mặc định tham gia', () => {
  const off = rawVocab.filter((v) => v.article_drill === false).map((v) => v.id).sort();
  assert.deepEqual(off, [...RETIRED_ARTICLE_VOCAB].sort());
  for (const v of rawVocab) assert.ok(v.article_drill === undefined || typeof v.article_drill === 'boolean', v.id);
  for (const v of rawVocab.filter((x) => x.pos === 'n' && !RETIRED_ARTICLE_VOCAB.has(x.id))) assert.notEqual(v.article_drill, false, v.id);
});

test('article_drill: logic sinh bài đọc cờ từ dữ liệu (false = không sinh bài mới; thiếu cờ = sinh)', () => {
  const mk = (id, extra) => ({ id, fr: 'xyz', pos: 'n', gender: 'm', article: 'le', vi: 'x', example: { fr: 'a', vi: 'b' }, level: 'A1', ...extra });
  const ids = articleExercises([mk('a1.vocab.t1', { article_drill: false }), mk('a1.vocab.t2', {}), mk('a1.vocab.t3', { article_drill: true })]).map((e) => e.id);
  assert.deepEqual(ids, ['a1.vocab.t2.def', 'a1.vocab.t2.indef', 'a1.vocab.t3.def', 'a1.vocab.t3.indef']);
});

async function loadWithFiles(files) {
  const orig = globalThis.fetch;
  globalThis.fetch = async (p) => ({ ok: p in files, status: p in files ? 200 : 404, json: async () => files[p] });
  try { return await loadContent(); } finally { globalThis.fetch = orig; }
}
const packFiles = (items) => ({
  'content/manifest.json': { contentVersion: 't', packs: [{ id: 'p', level: 'A1', type: 'vocab', file: 't/v.json' }] },
  'content/t/v.json': { items },
});

test('content.js: mục không có level nhận level của gói', async () => {
  const c = await loadWithFiles(packFiles([{ id: 't.b' }]));
  assert.equal(c.items()[0].level, 'A1');
});

test('content.js: giữ level riêng của từng mục thay vì ghi đè bằng level của gói', async () => {
  const c = await loadWithFiles(packFiles([{ id: 't.a', level: 'A2' }, { id: 't.b' }]));
  assert.deepEqual(Object.fromEntries(c.items().map((i) => [i.id, i.level])), { 't.a': 'A2', 't.b': 'A1' });
});

test('elision hai chiều: nguyên âm và h muet cần elision; h aspiré phải khai báo ngoại lệ rõ ràng', () => {
  const vowelStart = (fr) => /^[aeiouœ]/.test(fr.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()) || /^œ/i.test(fr);
  for (const v of rawVocab.filter((x) => x.pos === 'n')) {
    const startsH = /^h/i.test(v.fr);
    if (v.h_aspire !== undefined) assert.ok(startsH && v.h_aspire === true, v.id + ': h_aspire chỉ dùng cho từ bắt đầu bằng h và có giá trị true');
    if (vowelStart(v.fr)) assert.equal(v.elision, true, v.id + ' bắt đầu bằng nguyên âm nên cần elision');
    else if (startsH) {
      // Không suy luận từ chữ h: phải khai báo h muet (elision: true) HOẶC h aspiré (h_aspire: true), không được cả hai.
      assert.ok(v.elision === true || v.h_aspire === true, v.id + ': từ bắt đầu bằng h phải khai báo h muet hoặc h aspiré');
      assert.ok(!(v.elision === true && v.h_aspire === true), v.id + ': không thể vừa h muet vừa h aspiré');
    } else assert.ok(!v.elision, v.id + ' bắt đầu bằng phụ âm nên không có elision');
  }
});

test('elision hai chiều: bài mạo từ của từ h aspiré dùng le/la, không dùng l\'', () => {
  const heros = { id: 'a1.vocab.t', fr: 'héros', pos: 'n', gender: 'm', article: 'le', h_aspire: true, vi: 'x', example: { fr: 'a', vi: 'b' }, level: 'A1' };
  assert.deepEqual(articleExercises([heros])[0].answers, ['le']);
});

test('content.js với dữ liệu thật: 64 từ A2 giữ level A2, từ A1 giữ A1, tổng 207 mục', async () => {
  const files = { 'content/manifest.json': manifest };
  for (const p of manifest.packs) files['content/' + p.file] = read(p.file);
  const c = await loadWithFiles(files);
  const lv = Object.fromEntries(c.items({ type: 'vocab' }).map((v) => [v.id, v.level]));
  assert.equal(Object.keys(lv).length, 207 + LECON_N);
  for (const id of Object.keys(A2_WORDS)) assert.equal(lv[id], 'A2', id);
  assert.equal(Object.values(lv).filter((l) => l === 'A2').length, 64 + LECON_N);
  assert.equal(lv['a1.vocab.livre'], 'A1');
});

test('động từ présent: id duy nhất, bài chia sinh đủ 6 ngôi', () => {
  const verbs = byType('verbs');
  assert.ok(verbs.length >= 24);
  assert.equal(new Set(verbs.map((v) => v.id)).size, verbs.length);
  for (const v of verbs) assert.ok(v.inf && v.vi && v.tenses.present, v.id);
  const ex = verbExercises(verbs);
  assert.equal(ex.length, verbs.length * 6);
  const byId = Object.fromEntries(ex.map((e) => [e.id, e]));
  assert.equal(grade(byId['a1.verb.avoir.present.je'], "j'ai").status, 'correct');
  assert.equal(grade(byId['a1.verb.aller.present.nous'], 'allons').status, 'correct');
  assert.equal(grade(byId['a1.verb.faire.present.vous'], 'faisez').status === 'correct', false);
  assert.equal(grade(byId['a1.verb.etudier.present.tu'], 'etudies').status, 'accent');
});

test('futur proche: aller + nguyên mẫu cho mọi động từ, có lỗi thường gặp (dùng hiện tại)', () => {
  const verbs = byType('verbs');
  const ex = verbExercises(verbs, 'futur_proche');
  assert.equal(ex.length, verbs.length * 6);
  const byId = Object.fromEntries(ex.map((e) => [e.id, e]));
  assert.equal(grade(byId['a1.verb.parler.futur_proche.je'], 'je vais parler').status, 'correct');
  assert.equal(grade(byId['a1.verb.etudier.futur_proche.nous'], 'allons etudier').status, 'accent');
  const r = grade(byId['a1.verb.finir.futur_proche.tu'], 'finis');
  assert.equal(r.status, 'wrong');
  assert.equal(r.category, 'grammar');
  assert.ok(buildExercises({ items: ({ type }) => (type === 'verbs' ? verbs : []) }).verb.length === verbs.length * 30);
});

test('passé composé: avoir/être + participe passé, hợp giống số với être', () => {
  const verbs = byType('verbs');
  const ex = verbExercises(verbs, 'passe_compose');
  assert.equal(ex.length, verbs.length * 6);
  const by = Object.fromEntries(ex.map((e) => [e.id, e]));
  const ok = (id, s) => grade(by['a1.verb.' + id], s).status;
  assert.equal(ok('parler.passe_compose.je', "j'ai parlé"), 'correct');
  assert.equal(ok('parler.passe_compose.je', 'ai parlé'), 'correct');
  assert.equal(ok('etre.passe_compose.il', 'a été'), 'correct');
  assert.equal(ok('aller.passe_compose.je', 'suis allé'), 'correct');
  assert.equal(ok('aller.passe_compose.je', 'je suis allée'), 'correct');
  assert.equal(ok('aller.passe_compose.il', 'elle est allée'), 'correct');
  assert.equal(ok('aller.passe_compose.nous', 'nous sommes allés'), 'correct');
  assert.equal(ok('aller.passe_compose.nous', 'sommes allées'), 'correct');
  assert.equal(ok('aller.passe_compose.ils', 'elles sont allées'), 'correct');
  assert.equal(ok('venir.passe_compose.vous', 'vous êtes venue'), 'correct');
  assert.equal(ok('aller.passe_compose.tu', 'es alle'), 'accent');
  const bad = grade(by['a1.verb.aller.passe_compose.je'], "j'ai allé");
  assert.equal(bad.status, 'wrong'); assert.equal(bad.category, 'grammar');
  assert.equal(grade(by['a1.verb.finir.passe_compose.tu'], 'fini').category, 'grammar');
  assert.equal(grade(by['a1.verb.finir.passe_compose.tu'], 'finis').category, 'grammar');
  assert.equal(grade(by['a1.verb.finir.passe_compose.tu'], 'as fini').status, 'correct');
});

test('imparfait: gốc nous présent + đuôi, ngoại lệ être, manger/étudier', () => {
  const verbs = byType('verbs');
  const ex = verbExercises(verbs, 'imparfait');
  assert.equal(ex.length, verbs.length * 6);
  const by = Object.fromEntries(ex.map((e) => [e.id, e]));
  const ok = (id, s) => grade(by['a1.verb.' + id], s).status;
  assert.equal(ok('etre.imparfait.je', "j'étais"), 'correct');
  assert.equal(ok('etre.imparfait.nous', 'nous étions'), 'correct');
  assert.equal(ok('avoir.imparfait.je', "j'avais"), 'correct');
  assert.equal(ok('faire.imparfait.il', 'elle faisait'), 'correct');
  assert.equal(ok('manger.imparfait.je', 'mangeais'), 'correct');
  assert.equal(ok('manger.imparfait.nous', 'mangions'), 'correct');
  assert.equal(ok('etudier.imparfait.vous', 'étudiiez'), 'correct');
  assert.equal(ok('finir.imparfait.ils', 'finissaient'), 'correct');
  assert.equal(ok('etre.imparfait.tu', 'etais'), 'accent');
  const bad = grade(by['a1.verb.parler.imparfait.nous'], 'parlons');
  assert.equal(bad.status, 'wrong'); assert.equal(bad.category, 'grammar');
  // mỗi dạng bằng gốc của nous (présent) + đuôi, trừ être
  for (const v of verbs.filter((x) => !x.reflexive && !['a1.verb.etre', 'a1.verb.manger', 'a1.verb.commencer'].includes(x.id))) {
    const stem = v.tenses.present.nous.replace(/ons$/, '');
    assert.equal(v.tenses.imparfait.je, stem + 'ais', v.id);
    assert.equal(v.tenses.imparfait.ils, stem + 'aient', v.id);
  }
});

test('futur simple: nguyên mẫu (bỏ -e) + đuôi, gốc bất quy tắc có giải thích', () => {
  const verbs = byType('verbs');
  const ex = verbExercises(verbs, 'futur_simple');
  assert.equal(ex.length, verbs.length * 6);
  const by = Object.fromEntries(ex.map((e) => [e.id, e]));
  const ok = (id, s) => grade(by['a1.verb.' + id], s).status;
  assert.equal(ok('etre.futur_simple.je', 'je serai'), 'correct');
  assert.equal(ok('avoir.futur_simple.nous', 'aurons'), 'correct');
  assert.equal(ok('aller.futur_simple.il', 'elle ira'), 'correct');
  assert.equal(ok('faire.futur_simple.ils', 'ils feront'), 'correct');
  assert.equal(ok('venir.futur_simple.tu', 'viendras'), 'correct');
  assert.equal(ok('pouvoir.futur_simple.vous', 'pourrez'), 'correct');
  assert.equal(ok('prendre.futur_simple.je', 'prendrai'), 'correct');
  assert.equal(ok('boire.futur_simple.je', 'boirai'), 'correct');
  assert.equal(ok('parler.futur_simple.nous', 'parlerons'), 'correct');
  assert.equal(ok('etudier.futur_simple.il', 'etudiera'), 'accent');
  // lỗi thường gặp: dùng gốc thường cho động từ bất quy tắc, nguyên mẫu trơn, thì hiện tại
  const irr = grade(by['a1.verb.aller.futur_simple.je'], 'allerai');
  assert.equal(irr.category, 'grammar'); assert.match(irr.message, /bất quy tắc/);
  assert.equal(grade(by['a1.verb.parler.futur_simple.je'], 'parler').category, 'grammar');
  assert.equal(grade(by['a1.verb.parler.futur_simple.je'], 'parle').category, 'grammar');
  // mọi dạng kết thúc đúng đuôi theo ngôi
  const END = { je: 'ai', tu: 'as', il: 'a', nous: 'ons', vous: 'ez', ils: 'ont' };
  for (const v of verbs) for (const [p, e] of Object.entries(END)) assert.ok(v.tenses.futur_simple[p].endsWith('r' + e), v.id + ' ' + p);
});

test('động từ -er có biến đổi chính tả: acheter, commencer, coûter', () => {
  const by = Object.fromEntries(byType('verbs').map((v) => [v.inf, v.tenses]));
  assert.deepEqual(Object.values(by.acheter.present), ['achète', 'achètes', 'achète', 'achetons', 'achetez', 'achètent']);
  assert.deepEqual(Object.values(by.acheter.futur_simple), ['achèterai', 'achèteras', 'achètera', 'achèterons', 'achèterez', 'achèteront']);
  assert.deepEqual(Object.values(by.commencer.present), ['commence', 'commences', 'commence', 'commençons', 'commencez', 'commencent']);
  assert.deepEqual(Object.values(by.commencer.imparfait), ['commençais', 'commençais', 'commençait', 'commencions', 'commenciez', 'commençaient']);
  assert.deepEqual(Object.values(by['coûter'].passe_compose), ['ai coûté', 'as coûté', 'a coûté', 'avons coûté', 'avez coûté', 'ont coûté']);
  const ex = Object.fromEntries(verbExercises(byType('verbs'), 'futur_simple').map((e) => [e.id, e]));
  assert.equal(grade(ex['a1.verb.acheter.futur_simple.je'], 'acheterai').status, 'accent'); // chỉ thiếu dấu grave: tính là sai dấu
  assert.equal(grade(ex['a1.verb.acheter.futur_simple.je'], "j'achèterai").status, 'correct');
});

test('dạng viết thay thế (alt): essayer và payer chấp nhận cả -ie/-ye', () => {
  const verbs = byType('verbs');
  for (const v of verbs.filter((x) => x.alt)) {
    for (const [tense, persons] of Object.entries(v.alt)) {
      for (const [p, list] of Object.entries(persons)) {
        assert.ok(v.tenses[tense] && v.tenses[tense][p], `${v.id} alt ${tense}.${p} không có dạng chính`);
        for (const a of list) assert.notEqual(a, v.tenses[tense][p], `${v.id} alt trùng dạng chính`);
      }
    }
  }
  const ex = (t) => Object.fromEntries(verbExercises(verbs, t).map((e) => [e.id, e]));
  const pre = ex('present'), fut = ex('futur_simple'), imp = ex('imparfait');
  const ok = (m, id, s) => grade(m['a1.verb.' + id], s).status;
  assert.equal(ok(pre, 'essayer.present.je', "j'essaie"), 'correct');
  assert.equal(ok(pre, 'essayer.present.je', "j'essaye"), 'correct');
  assert.equal(ok(pre, 'essayer.present.ils', 'essayent'), 'correct');
  assert.equal(ok(pre, 'payer.present.tu', 'paies'), 'correct');
  assert.equal(ok(pre, 'payer.present.tu', 'payes'), 'correct');
  assert.equal(ok(pre, 'payer.present.nous', 'payons'), 'correct');
  assert.equal(ok(fut, 'payer.futur_simple.je', 'je paierai'), 'correct');
  assert.equal(ok(fut, 'payer.futur_simple.je', 'je payerai'), 'correct');
  assert.equal(ok(fut, 'essayer.futur_simple.nous', 'essaierons'), 'correct');
  assert.equal(ok(imp, 'payer.imparfait.nous', 'payions'), 'correct');
  assert.equal(ok(imp, 'essayer.imparfait.vous', 'essayiez'), 'correct');
  // dạng sai thật vẫn bị báo sai
  assert.equal(grade(pre['a1.verb.payer.present.nous'], 'paions').status, 'wrong');
});

test('động từ A1 -er theo quy tắc: adorer, chercher, continuer, détester, écouter', () => {
  const by = Object.fromEntries(byType('verbs').map((v) => [v.inf, v]));
  for (const inf of ['adorer', 'chercher', 'continuer', 'détester', 'écouter']) {
    const v = by[inf];
    assert.ok(v, inf);
    const stem = inf.slice(0, -2);
    assert.deepEqual(Object.values(v.tenses.present), ['e', 'es', 'e', 'ons', 'ez', 'ent'].map((e) => stem + e), inf);
    assert.deepEqual(Object.values(v.tenses.imparfait), ['ais', 'ais', 'ait', 'ions', 'iez', 'aient'].map((e) => stem + e), inf);
    assert.deepEqual(Object.values(v.tenses.futur_simple), ['ai', 'as', 'a', 'ons', 'ez', 'ont'].map((e) => inf + e), inf);
    assert.equal(v.pp, stem + 'é');
    assert.equal(v.aux, 'avoir');
  }
  assert.equal(by.continuer.tenses.imparfait.nous, 'continuions');
  assert.equal(by['écouter'].tenses.passe_compose.je, 'ai écouté');
  const ex = Object.fromEntries(verbExercises(byType('verbs'), 'present').map((e) => [e.id, e]));
  assert.equal(grade(ex['a1.verb.ecouter.present.je'], "j'écoute").status, 'correct');
});

test('động từ phản thân: s\'appeler và se promener', () => {
  const verbs = byType('verbs');
  const by = Object.fromEntries(verbs.map((v) => [v.inf, v]));
  assert.ok(by["s'appeler"].reflexive && by["s'appeler"].aux === 'etre');
  assert.deepEqual(Object.values(by["s'appeler"].tenses.present), ["m'appelle", "t'appelles", "s'appelle", 'nous appelons', 'vous appelez', "s'appellent"]);
  assert.equal(by["s'appeler"].tenses.futur_simple.je, "m'appellerai");
  assert.equal(by['se promener'].tenses.present.il, 'se promène');
  assert.equal(by['se promener'].tenses.futur_simple.il, 'se promènera');
  const ex = (t) => Object.fromEntries(verbExercises(verbs, t).map((e) => [e.id, e]));
  const pre = ex('present'), pc = ex('passe_compose'), fp = ex('futur_proche'), fs = ex('futur_simple'), imp = ex('imparfait');
  const ok = (m, id, s) => grade(m['a1.verb.' + id], s).status;
  assert.equal(ok(pre, 'sappeler.present.je', "je m'appelle"), 'correct');
  assert.equal(ok(pre, 'sappeler.present.je', "m'appelle"), 'correct');
  assert.equal(ok(pre, 'sappeler.present.nous', 'nous appelons'), 'correct');
  assert.equal(ok(pre, 'sappeler.present.nous', 'nous nous appelons'), 'correct');
  assert.equal(ok(pre, 'sappeler.present.il', "elle s'appelle"), 'correct');
  assert.equal(ok(imp, 'sappeler.imparfait.vous', 'vous vous appeliez'), 'correct');
  assert.equal(ok(fp, 'sappeler.futur_proche.nous', 'nous allons nous appeler'), 'correct');
  assert.equal(ok(fp, 'sappeler.futur_proche.je', "je vais m'appeler"), 'correct');
  assert.equal(ok(fs, 'sappeler.futur_simple.ils', "ils s'appelleront"), 'correct');
  assert.equal(ok(fs, 'sepromener.futur_simple.je', 'je me promènerai'), 'correct');
  // passé composé: être + hợp giống/số, kể cả đại từ phản thân
  assert.equal(ok(pc, 'sappeler.passe_compose.je', 'je me suis appelé'), 'correct');
  assert.equal(ok(pc, 'sappeler.passe_compose.je', 'je me suis appelée'), 'correct');
  assert.equal(ok(pc, 'sappeler.passe_compose.il', "elle s'est appelée"), 'correct');
  assert.equal(ok(pc, 'sappeler.passe_compose.nous', 'nous nous sommes appelés'), 'correct');
  assert.equal(ok(pc, 'sappeler.passe_compose.ils', 'elles se sont appelées'), 'correct');
  assert.equal(ok(pc, 'sappeler.passe_compose.tu', "t'es appelé"), 'correct');
  assert.equal(ok(pc, 'sepromener.passe_compose.vous', 'vous êtes promenées'), 'correct');
  // lỗi: thiếu đại từ phản thân, hoặc dùng avoir
  for (const [m, id, bad] of [[pre, 'sappeler.present.je', 'appelle'], [pre, 'sappeler.present.nous', 'appelons'],
    [pc, 'sappeler.passe_compose.je', 'suis appelé'], [fp, 'sappeler.futur_proche.nous', 'allons appeler'], [fs, 'sappeler.futur_simple.je', 'appellerai']]) {
    const r = grade(m['a1.verb.' + id], bad);
    assert.equal(r.status, 'wrong', id + ' ' + bad); assert.equal(r.category, 'grammar', id + ' ' + bad);
    assert.match(r.message, /phản thân/, id);
  }
  assert.match(pre['a1.verb.sappeler.present.je'].hint_vi, /phản thân/);
  // xếp A–Z theo trường sort: s'appeler đứng cạnh appeler/adorer…, không đứng ở chữ s
  const order = verbs.map((v) => v.inf);
  assert.ok(order.indexOf("s'appeler") < order.indexOf('avoir'));
  assert.ok(order.indexOf('se promener') > order.indexOf('prendre') && order.indexOf('se promener') < order.indexOf('regarder'));
});

test('động từ phản thân A2.1: se réveiller, se lever, se laver, s\'habiller, se coucher, se reposer', () => {
  const verbs = byType('verbs');
  const by = Object.fromEntries(verbs.map((v) => [v.inf, v]));
  const names = ['se réveiller', 'se lever', 'se laver', "s'habiller", 'se coucher', 'se reposer'];
  for (const n of names) {
    const v = by[n];
    assert.ok(v, n);
    assert.ok(v.reflexive && v.aux === 'etre' && v.sort && v.level === 'A2' && v.module === 'A2.1', n);
    assert.equal(v.tenses.passe_compose.je, 'me suis ' + v.pp, n);
    assert.match(v.tenses.futur_proche.nous, /^allons nous /, n);
  }
  assert.deepEqual(Object.values(by['se lever'].tenses.present), ['me lève', 'te lèves', 'se lève', 'nous levons', 'vous levez', 'se lèvent']);
  assert.equal(by['se lever'].tenses.futur_simple.je, 'me lèverai');
  assert.equal(by['se lever'].tenses.imparfait.nous, 'nous levions');
  assert.deepEqual(Object.values(by["s'habiller"].tenses.present), ["m'habille", "t'habilles", "s'habille", 'nous habillons', 'vous habillez', "s'habillent"]);
  assert.equal(by["s'habiller"].tenses.futur_proche.je, "vais m'habiller");
  assert.equal(by["s'habiller"].tenses.imparfait.ils, "s'habillaient");
  assert.equal(by['se réveiller'].tenses.imparfait.vous, 'vous réveilliez');
  assert.equal(by['se coucher'].tenses.futur_simple.ils, 'se coucheront');
  const ex = (t) => Object.fromEntries(verbExercises(verbs, t).map((e) => [e.id, e]));
  const pre = ex('present'), pc = ex('passe_compose');
  assert.equal(grade(pre['a1.verb.shabiller.present.je'], "j'm'habille").status === 'correct', false);
  assert.equal(grade(pre['a1.verb.shabiller.present.je'], "je m'habille").status, 'correct');
  assert.equal(grade(pre['a1.verb.shabiller.present.il'], "elle s'habille").status, 'correct');
  assert.equal(grade(pre['a1.verb.shabiller.present.je'], 'habille').category, 'grammar');
  assert.equal(grade(pc['a1.verb.selever.passe_compose.nous'], 'nous nous sommes levées').status, 'correct');
});

test('mỗi chủ đề ngữ pháp có mục luyện tập: ≥2 ví dụ mẫu và ≥8 bài tập có đáp án và giải thích', () => {
  const topics = byType('grammar');
  const exs = byType('exercises');
  const topicIds = new Set(topics.map((t) => t.id));
  for (const e of exs.filter((x) => x.grammar)) assert.ok(topicIds.has(e.grammar), `${e.id} gắn với chủ đề không tồn tại: ${e.grammar}`);
  for (const t of topics) {
    const own = exs.filter((e) => e.grammar === t.id);
    const demos = own.filter((e) => e.demo);
    const tasks = own.filter((e) => !e.demo);
    assert.ok(demos.length >= 2, `${t.id}: cần ít nhất 2 ví dụ mẫu (demo: true), hiện có ${demos.length}`);
    assert.ok(tasks.length >= 8, `${t.id}: cần ít nhất 8 bài tập, hiện có ${tasks.length}`);
    for (const e of own) {
      assert.ok(e.prompt_vi && e.answers.length > 0 && e.explain, `${e.id} thiếu đề, đáp án hoặc giải thích`);
      // đáp án mẫu phải được chính bộ chấm nhận là đúng
      assert.equal(grade(sentenceExercises([{ ...e, demo: false }])[0], e.answers[0]).status, 'correct', e.id);
      for (const w of Object.keys(e.wrong || {})) assert.notEqual(grade(sentenceExercises([{ ...e, demo: false }])[0], w).status, 'correct', `${e.id}: dạng sai "${w}" lại được chấm đúng`);
    }
  }
});

test('ví dụ mẫu (demo) không vào bài tập chung và lịch ôn', () => {
  const all = sentenceExercises(byType('exercises'));
  assert.ok(all.length > 0 && all.every((e) => !e.demo));
  assert.equal(all.length, byType('exercises').filter((e) => !e.demo).length);
});
