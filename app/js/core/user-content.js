// Từ vựng và động từ do người học tự thêm (lưu trên máy, trong IndexedDB; không đụng vào content/).
// Hàm thuần, không đụng DOM hay IndexedDB. Mục tự thêm có cùng dạng với mục trong content/, kèm:
//   level: 'JSON' (nhóm riêng), user: true, updatedAt (để gộp khi nhập sao lưu).
export const USER_LEVEL = 'JSON';

export const TENSE_IDS = ['present', 'futur_proche', 'passe_compose', 'imparfait', 'futur_simple'];
export const PERSONS = ['je', 'tu', 'il', 'nous', 'vous', 'ils'];

// Loại từ để chọn khi thêm. 'verb' đi vào tab động từ, các loại còn lại đi vào tab từ vựng (pos của từ vựng).
export const POS_OPTIONS = [
  ['n', 'Danh từ'], ['verb', 'Động từ'], ['adj', 'Tính từ'], ['adv', 'Trạng từ'],
  ['num', 'Số từ'], ['expr', 'Cụm từ'], ['interj', 'Thán từ'],
];

const MAX_TEXT = 200;
const VOWEL = /^[aeiouyàâäéèêëîïôöùûüœæ]/i;

export function userSlug(text) {
  return String(text ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/œ/g, 'oe').replace(/æ/g, 'ae')
    .toLowerCase().replace(/[^a-z0-9]+/g, '');
}

const clean = (s) => String(s ?? '').normalize('NFC').replace(/\s+/g, ' ').trim();
const isText = (s, max = MAX_TEXT) => typeof s === 'string' && s.trim().length > 0 && s.length <= max;

// Mã duy nhất: user.vocab.<từ> hoặc user.verbs.<động từ>, thêm số nếu trùng với mục khác.
export function makeUserId(kind, base, takenIds, ownId) {
  const stem = `user.${kind}.${userSlug(base) || 'muc'}`;
  const taken = new Set(takenIds);
  if (ownId) taken.delete(ownId);
  if (ownId && ownId.startsWith(stem) && /^\d*$/.test(ownId.slice(stem.length))) return ownId; // sửa mục: giữ nguyên mã
  let id = stem; let n = 2;
  while (taken.has(id)) id = stem + n++;
  return id;
}

const ID_RE = /^user\.(vocab|verbs)\.[a-z0-9]{1,80}$/;

// Kiểm tra một mục tự thêm đã dựng xong (dùng khi lưu và khi nhập sao lưu). Trả về chuỗi lỗi hoặc null.
export function validateUserItem(it) {
  if (!it || typeof it !== 'object' || Array.isArray(it)) return 'không phải đối tượng';
  if (typeof it.id !== 'string' || !ID_RE.test(it.id)) return 'mã không hợp lệ';
  const kind = it.id.split('.')[1];
  if (it.level !== USER_LEVEL) return 'level phải là ' + USER_LEVEL;
  if (!Number.isFinite(it.updatedAt) || it.updatedAt <= 0) return 'updatedAt không hợp lệ';
  if (!isText(it.vi)) return 'thiếu nghĩa tiếng Việt';
  if (it.example !== undefined && !(it.example && isText(it.example.fr) && isText(it.example.vi))) return 'ví dụ cần cả câu tiếng Pháp và bản dịch';
  if (kind === 'vocab') {
    if (!isText(it.fr, 80)) return 'thiếu từ tiếng Pháp';
    if (!POS_OPTIONS.some(([p]) => p === it.pos && p !== 'verb')) return 'loại từ không hợp lệ';
    if (it.pos === 'n') {
      if (!['le', 'la'].includes(it.article) || !['m', 'f'].includes(it.gender)) return 'danh từ cần mạo từ le/la và giống';
      if ((it.article === 'le') !== (it.gender === 'm')) return 'mạo từ và giống không khớp';
    }
    return null;
  }
  if (!isText(it.inf, 80)) return 'thiếu động từ nguyên mẫu';
  if (!['avoir', 'etre'].includes(it.aux)) return 'trợ động từ phải là avoir hoặc etre';
  if (!isText(it.pp, 80)) return 'thiếu participe passé';
  if (!it.tenses || typeof it.tenses !== 'object') return 'thiếu bảng chia';
  const names = Object.keys(it.tenses);
  if (!names.length) return 'cần ít nhất một thì';
  for (const t of names) {
    if (!TENSE_IDS.includes(t)) return 'thì không hợp lệ: ' + t;
    for (const p of PERSONS) if (!isText(it.tenses[t] && it.tenses[t][p], 80)) return `thì ${t}: thiếu dạng chia của ${p}`;
  }
  if (it.examples !== undefined) {
    for (const [t, ex] of Object.entries(it.examples)) {
      if (!TENSE_IDS.includes(t) || !(ex && isText(ex.fr) && isText(ex.vi))) return 'ví dụ của thì ' + t + ' cần cả câu tiếng Pháp và bản dịch';
    }
  }
  return null;
}

// Chỉ giữ các trường đã biết (dùng khi nhập sao lưu).
export function cleanUserItem(it) {
  const kind = it.id.split('.')[1];
  const base = { id: it.id, level: USER_LEVEL, user: true, vi: clean(it.vi), updatedAt: it.updatedAt };
  if (it.createdAt) base.createdAt = it.createdAt;
  if (it.example) base.example = { fr: clean(it.example.fr), vi: clean(it.example.vi) };
  if (kind === 'vocab') {
    const out = { ...base, fr: clean(it.fr), pos: it.pos };
    if (it.pos === 'n') { out.article = it.article; out.gender = it.gender; if (it.elision) out.elision = true; }
    return out;
  }
  const tenses = {};
  for (const t of Object.keys(it.tenses)) tenses[t] = Object.fromEntries(PERSONS.map((p) => [p, clean(it.tenses[t][p])]));
  const out = { ...base, inf: clean(it.inf), aux: it.aux, pp: clean(it.pp), tenses };
  if (it.reflexive) { out.reflexive = true; if (it.sort) out.sort = clean(it.sort); }
  if (it.examples) out.examples = Object.fromEntries(Object.entries(it.examples).map(([t, e]) => [t, { fr: clean(e.fr), vi: clean(e.vi) }]));
  return out;
}

// form: { fr, vi, pos, article, hMute, exampleFr, exampleVi }. Trả về { ok, item } hoặc { ok: false, errors }.
export function buildUserVocab(form, { takenIds = [], ownId = null, now = Date.now(), createdAt = null } = {}) {
  const errors = [];
  const fr = clean(form.fr), vi = clean(form.vi), pos = form.pos;
  if (!fr) errors.push('Hãy nhập từ tiếng Pháp.');
  else if (fr.length > 80) errors.push('Từ tiếng Pháp quá dài (tối đa 80 ký tự).');
  if (!vi) errors.push('Hãy nhập nghĩa tiếng Việt.');
  if (!POS_OPTIONS.some(([p]) => p === pos && p !== 'verb')) errors.push('Hãy chọn loại từ.');
  if (pos === 'n' && !['le', 'la'].includes(form.article)) errors.push('Danh từ cần chọn mạo từ le hoặc la.');
  const efr = clean(form.exampleFr), evi = clean(form.exampleVi);
  if (Boolean(efr) !== Boolean(evi)) errors.push('Ví dụ cần cả câu tiếng Pháp và bản dịch (hoặc để trống cả hai).');
  if (errors.length) return { ok: false, errors };
  const item = { id: makeUserId('vocab', fr, takenIds, ownId), fr, pos, vi, level: USER_LEVEL, user: true, updatedAt: now };
  if (createdAt) item.createdAt = createdAt;
  if (pos === 'n') {
    item.article = form.article; item.gender = form.article === 'le' ? 'm' : 'f';
    if (VOWEL.test(fr) || (/^h/i.test(fr) && form.hMute)) item.elision = true;
  }
  if (efr) item.example = { fr: efr, vi: evi };
  const bad = validateUserItem(item);
  return bad ? { ok: false, errors: [bad] } : { ok: true, item };
}

const PRONOUN_REFLEXIVE = { je: 'me', tu: 'te', il: 'se', nous: 'nous', vous: 'vous', ils: 'se' };
const elide = (pr, next) => (['me', 'te', 'se'].includes(pr) && VOWEL.test(next || '') || (['me', 'te', 'se'].includes(pr) && /^h/i.test(next || '')) ? pr[0] + "'" : pr + ' ');

export function reflexiveBase(inf) {
  const t = clean(inf);
  if (/^s'/i.test(t)) return t.slice(2);
  if (/^se\s+/i.test(t)) return t.replace(/^se\s+/i, '');
  return null;
}

// Gợi ý futur proche và passé composé từ nguyên mẫu, trợ động từ và participe passé (cả động từ phản thân).
export function suggestCompound(inf, aux, pp) {
  const base = reflexiveBase(inf);
  const verb = base || clean(inf);
  const aller = { je: 'vais', tu: 'vas', il: 'va', nous: 'allons', vous: 'allez', ils: 'vont' };
  const avoir = { je: 'ai', tu: 'as', il: 'a', nous: 'avons', vous: 'avez', ils: 'ont' };
  const etre = { je: 'suis', tu: 'es', il: 'est', nous: 'sommes', vous: 'êtes', ils: 'sont' };
  const futur = {}, passe = {};
  for (const p of PERSONS) {
    if (base) {
      const pr = PRONOUN_REFLEXIVE[p];
      futur[p] = `${aller[p]} ${elide(pr, verb)}${verb}`;
      // passé composé phản thân: me suis / t'es / s'est / nous sommes / vous êtes / se sont (luôn với être)
      const pc = { je: 'me suis', tu: "t'es", il: "s'est", nous: 'nous sommes', vous: 'vous êtes', ils: 'se sont' }[p];
      passe[p] = `${pc} ${clean(pp)}`;
    } else {
      futur[p] = `${aller[p]} ${verb}`;
      passe[p] = `${(aux === 'etre' ? etre : avoir)[p]} ${clean(pp)}`;
    }
  }
  return { futur_proche: futur, passe_compose: passe };
}

// form: { inf, vi, aux, pp, tenses: { tense: { je.. ils } }, examples: { tense: { fr, vi } } }.
// Mỗi thì: điền đủ 6 ngôi hoặc để trống cả thì. Cần ít nhất một thì.
export function buildUserVerb(form, { takenIds = [], ownId = null, now = Date.now(), createdAt = null } = {}) {
  const errors = [];
  const inf = clean(form.inf), vi = clean(form.vi), pp = clean(form.pp);
  if (!inf) errors.push('Hãy nhập động từ nguyên mẫu.');
  else if (inf.length > 80) errors.push('Động từ quá dài (tối đa 80 ký tự).');
  if (!vi) errors.push('Hãy nhập nghĩa tiếng Việt.');
  if (!['avoir', 'etre'].includes(form.aux)) errors.push('Hãy chọn trợ động từ avoir hoặc être.');
  if (!pp) errors.push('Hãy nhập participe passé.');
  const tenses = {}, examples = {};
  for (const t of TENSE_IDS) {
    const row = (form.tenses && form.tenses[t]) || {};
    const filled = PERSONS.filter((p) => clean(row[p]));
    if (filled.length && filled.length < PERSONS.length) errors.push(`Thì ${t}: cần điền đủ 6 ngôi hoặc để trống cả thì.`);
    else if (filled.length) tenses[t] = Object.fromEntries(PERSONS.map((p) => [p, clean(row[p])]));
    const ex = (form.examples && form.examples[t]) || {};
    const efr = clean(ex.fr), evi = clean(ex.vi);
    if (Boolean(efr) !== Boolean(evi)) errors.push(`Ví dụ của thì ${t} cần cả câu tiếng Pháp và bản dịch (hoặc để trống cả hai).`);
    else if (efr) examples[t] = { fr: efr, vi: evi };
  }
  if (!Object.keys(tenses).length && !errors.some((e) => e.startsWith('Thì'))) errors.push('Cần điền bảng chia của ít nhất một thì.');
  if (errors.length) return { ok: false, errors };
  const base = reflexiveBase(inf);
  const item = { id: makeUserId('verbs', base || inf, takenIds, ownId), inf, vi, aux: form.aux, pp, tenses, level: USER_LEVEL, user: true, updatedAt: now };
  if (createdAt) item.createdAt = createdAt;
  if (base) { item.reflexive = true; item.sort = base; }
  if (Object.keys(examples).length) item.examples = examples;
  const bad = validateUserItem(item);
  return bad ? { ok: false, errors: [bad] } : { ok: true, item };
}

// Chuyển mục đã lưu về dạng điền form (để sửa).
export function itemToForm(it) {
  if (it.id.split('.')[1] === 'vocab') {
    return { kind: 'vocab', fr: it.fr, vi: it.vi, pos: it.pos, article: it.article || '', hMute: Boolean(it.elision && /^h/i.test(it.fr)), exampleFr: it.example ? it.example.fr : '', exampleVi: it.example ? it.example.vi : '' };
  }
  return { kind: 'verb', inf: it.inf, vi: it.vi, aux: it.aux, pp: it.pp, tenses: it.tenses, examples: it.examples || {} };
}
