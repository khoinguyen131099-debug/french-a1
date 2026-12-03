import { test } from 'node:test';
import assert from 'node:assert/strict';
import { grade, normalize, stripAccents, distance } from '../app/js/core/grader.js';

const ex = (answers, wrong = {}) => ({ answers, wrong });

test('chuẩn hóa: hoa thường, dấu nháy cong, khoảng trắng, dấu câu cuối', () => {
  assert.equal(normalize('  Je   SUIS étudiant. '), 'je suis étudiant');
  assert.equal(normalize('C’est un livre'), "c'est un livre");
  assert.equal(normalize('Où est la gare ?'), 'où est la gare');
});

test('chuẩn hóa: dấu tổ hợp (NFD) được coi như dấu dựng sẵn', () => {
  assert.equal(normalize('étudiant'), 'étudiant');
});

test('đúng: khớp đáp án, bỏ qua hoa thường và dấu câu cuối', () => {
  const r = grade(ex(['Il est français']), 'il est français.');
  assert.equal(r.status, 'correct');
  assert.equal(r.score, 1);
});

test('đúng: chấp nhận nhiều đáp án tương đương', () => {
  const e = ex(['Elle est professeur', 'Elle est professeure']);
  assert.equal(grade(e, 'elle est professeure').status, 'correct');
  assert.equal(grade(e, 'Elle est professeur').status, 'correct');
});

test('lỗi dấu: tính 0,5 điểm và chỉ ra cách viết đúng', () => {
  const r = grade(ex(['Il est français']), 'Il est francais');
  assert.equal(r.status, 'accent');
  assert.equal(r.score, 0.5);
  assert.equal(r.category, 'accent');
  assert.match(r.message, /Il est français/);
});

test('lỗi dấu: sœur gõ thành soeur cũng chỉ là lỗi dấu', () => {
  assert.equal(grade(ex(['la sœur']), 'la soeur').status, 'accent');
});

test('lỗi dấu không bị tính thêm thành lỗi chính tả', () => {
  const r = grade(ex(['êtes']), 'etes');
  assert.equal(r.category, 'accent');
});

test('lỗi chia động từ: lấy giải thích từ dữ liệu', () => {
  const e = ex(['sommes'], { sont: { kind: 'conjugation', why: 'sont là dạng của ils.' } });
  const r = grade(e, 'sont');
  assert.equal(r.status, 'wrong');
  assert.equal(r.category, 'conjugation');
  assert.equal(r.message, 'sont là dạng của ils.');
});

test('lỗi ngữ pháp: giải thích theo từng đáp án sai', () => {
  const e = ex(['le'], { la: { kind: 'grammar', why: 'livre là giống đực.' } });
  assert.equal(grade(e, 'La').category, 'grammar');
});

test('lỗi đã biết ưu tiên hơn lỗi chính tả gần đúng', () => {
  const e = ex(['sommes'], { sommes2: { kind: 'conjugation', why: 'x' } });
  assert.equal(grade(e, 'sommes2').category, 'conjugation');
});

test('chính tả: sai một chữ cái ở từ đủ dài', () => {
  const r = grade(ex(['sommes']), 'somes');
  assert.equal(r.category, 'spelling');
  assert.equal(r.score, 0);
});

test('từ ngắn sai một chữ cái không bị coi là chính tả gần đúng', () => {
  assert.equal(grade(ex(['un']), 'on').category, 'wrong');
});

test('câu dài: sai tối đa 2 ký tự vẫn là chính tả, sai nhiều hơn là sai', () => {
  const e = ex(['Nous sommes à la gare']);
  assert.equal(grade(e, 'Nous somes a la gare').category, 'spelling');
  assert.equal(grade(e, 'Je suis chez moi').category, 'wrong');
});

test('để trống', () => {
  assert.equal(grade(ex(['le']), '   ').status, 'empty');
});

test('hàm phụ trợ', () => {
  assert.equal(stripAccents('français'), 'francais');
  assert.equal(distance('abc', 'abd'), 1);
  assert.equal(distance('', 'ab'), 2);
});

test('tô đỏ vị trí sai: chỉ ký tự sai hoặc thiếu bị đánh dấu', async () => {
  const { markDiff } = await import('../app/js/core/grader.js');
  const flat = (s) => s.map((x) => (x.bad ? `[${x.t}]` : x.t)).join('');
  assert.equal(flat(markDiff('est', ['es'])), 'es[t]');
  assert.equal(flat(markDiff('je suis etudiant', ['Je suis étudiant'])), 'je suis [e]tudiant');
  assert.equal(flat(markDiff('Elle est allé', ['Elle est allée'])), 'Elle est allé[_]');
  assert.equal(flat(markDiff('Tu ES', ['tu es'])), 'Tu ES', 'không phân biệt hoa thường');
  assert.equal(flat(markDiff("J’ai mangé.", ["J'ai mangé"])), "J’ai mangé", 'dấu nháy cong và dấu chấm cuối không bị tính là sai');
  assert.equal(flat(markDiff('es', ['est', 'es'])), 'es', 'chọn đáp án chấp nhận gần nhất');
  assert.deepEqual(markDiff('', ['a']), []);
});
